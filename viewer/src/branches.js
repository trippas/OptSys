// Branches of the repository that are not in main yet, read from GitHub. Only
// the files that differ from main are downloaded; the rest is already here.
let MAIN = {}, // the files of main, as built into the page
  BR = [], // every branch: {name, sha, pr, title, merged}
  brErr = '', // why the list of branches is missing
  BRANCH = null, // the branch on screen; null: main, or files from the computer
  brJob = 0;
const brGot = new Map(); // sha -> {files, marks}
const isPart = p => /^parts\/.*\.scad$/.test(p);
const gh = async q => {
  const r = await fetch(`https://api.github.com/repos/${REPO.repo}/${q}`);
  if (!r.ok) throw Error(r.status === 403 || r.status === 429 ? tr('ghLimit') : `GitHub: ${r.status}`);
  return r.json();
};

// GitHub allows 60 requests an hour without an account: keep the list for two minutes
async function brList() {
  const key = 'optsys-viewer-branches';
  try {
    const c = JSON.parse(sessionStorage.getItem(key));
    if (c && Date.now() - c.at < 120000) BR = c.list;
  } catch {}
  if (!BR.length)
    try {
      const pulls = await gh('pulls?state=open&per_page=100'),
        all = [];
      for (let n = 1, l; n === 1 || l.length === 100; n++) all.push(...(l = await gh(`branches?per_page=100&page=${n}`)));
      const inMain = new Set(REPO.commits);
      BR = all
        .filter(b => b.name !== 'main')
        .map(b => {
          const p = pulls.find(p => p.head.ref === b.name && p.head.repo?.full_name === REPO.repo);
          return { name: b.name, sha: b.commit.sha, pr: p?.number, title: p?.title, merged: inMain.has(b.commit.sha.slice(0, 10)) };
        });
      try {
        sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list: BR }));
      } catch {}
    } catch (x) {
      brErr = String(x.message || x);
    }
  brMenu();
}
function brMenu() {
  const opt = b => `<option value="${esc(b.name)}" title="${esc(b.title || b.name)}">${esc(b.name)}${b.pr ? ` (PR ${b.pr})` : ''}</option>`,
    group = (t, l) => (l.length ? `<optgroup label="${esc(tr(t))}">${l.map(opt).join('')}</optgroup>` : ''),
    l = BR.filter(b => !b.merged || b.name === BRANCH?.name);
  $('#br').innerHTML =
    (mine ? `<option value="*">${esc(tr('yourFiles'))}</option>` : '') +
    `<option value="">main</option>` +
    group(
      'brPulls',
      l.filter(b => b.pr).sort((a, b) => b.pr - a.pr),
    ) +
    group(
      'brOther',
      l.filter(b => !b.pr),
    ) +
    (brErr ? `<option disabled>${esc(tr('brFail', brErr))}</option>` : '');
  $('#br').value = mine ? '*' : BRANCH?.name || '';
  const a = $('#brA');
  a.hidden = !BRANCH;
  if (BRANCH) {
    a.textContent = BRANCH.pr ? `PR ${BRANCH.pr}: ${BRANCH.title}` : tr('brDiff');
    a.href = `https://github.com/${REPO.repo}/` + (BRANCH.pr ? `pull/${BRANCH.pr}` : `compare/main...${brUrl(BRANCH.name)}`);
  }
  $('#src').textContent = srcText();
  $('#srcD').classList.toggle('on', !!(mine || BRANCH));
}
const brUrl = s => s.split('/').map(encodeURIComponent).join('/');

async function brRead(b) {
  if (brGot.has(b.sha)) return brGot.get(b.sha);
  const [tree, diff] = await Promise.all([gh(`git/trees/${b.sha}?recursive=1`), gh(`compare/main...${b.sha}`)]);
  const files = {};
  await Promise.all(
    tree.tree
      .filter(f => f.type === 'blob' && /^(lib|parts)\/.*\.(scad|json)$/.test(f.path))
      .map(async f => {
        files[f.path] = ''; // keeps the order of the tree
        if (REPO.blobs?.[f.path] === f.sha) return (files[f.path] = MAIN[f.path]);
        const r = await fetch(`https://raw.githubusercontent.com/${REPO.repo}/${b.sha}/${brUrl(f.path)}`);
        if (!r.ok) throw Error(`${f.path}: ${r.status}`);
        files[f.path] = (await r.text()).replace(/\r\n/g, '\n');
      }),
  );
  // what the branch itself changed, not what main changed since; and only if main does not have it already
  const ch = new Map(diff.files.filter(f => files[f.filename] !== MAIN[f.filename]).map(f => [f.filename, f.status])),
    marks = new Map();
  for (const p of Object.keys(files).filter(isPart)) {
    if (ch.has(p)) marks.set(p, MAIN[p] === undefined ? 'new' : 'changed');
    else if (ch.has(p.replace(/\.scad$/, '.json'))) marks.set(p, 'changed');
    else if ([...Params.deps(files, p)].some(k => ch.has(k))) marks.set(p, 'viaLib');
  }
  const got = { files, marks };
  brGot.set(b.sha, got);
  return got;
}
// parts the branch itself changes, the new ones first
const brOwn = () =>
  [...(BRANCH?.marks || [])]
    .filter(m => m[1] !== 'viaLib')
    .sort((a, b) => (b[1] === 'new') - (a[1] === 'new') || a[0].localeCompare(b[0]))
    .map(m => m[0]);

// name: '' for main. id: part to open, by default the first one the branch changes
async function useBranch(name, id) {
  const me = ++brJob,
    b = BR.find(b => b.name === name);
  let got = null;
  if (name) {
    try {
      if (!b) throw Error(brErr || tr('noBranch', name));
      load(tr('brReading', name));
      got = await brRead(b);
    } catch (x) {
      if (me !== brJob) return true;
      load('');
      brMenu();
      toast(tr('brFail', x.message || x));
      return false;
    }
    if (me !== brJob) return true;
  }
  BRANCH = b ? { ...b, marks: got.marks } : null;
  FILES = { ...(got ? got.files : MAIN) };
  LIVE.clear();
  watch = [];
  mine = 0;
  brMenu();
  const own = brOwn(),
    here = cur && FILES[cur.path] !== undefined ? cur.path : null,
    to =
      (id && Object.keys(FILES).find(p => isPart(p) && base(p) === id)) ||
      (here && (!own.length || own.includes(here)) ? here : own[0]) ||
      [...(got?.marks.keys() || [])][0] ||
      Object.keys(FILES).find(isPart);
  $('#q').value = '';
  $('#cards').scrollTop = 0;
  if (b) toast(own.length ? tr('brOpened', name, own.length) : tr(got.marks.size ? 'brLib' : 'brSame', name));
  await open(to);
  return true;
}
$('#br').onchange = e => {
  if (e.target.value !== '*') useBranch(e.target.value);
};

// ---- links: #part, or #part@branch
const tag = path => base(path) + (BRANCH ? '@' + brUrl(BRANCH.name) : '');
const byHash = () => {
  let h = location.hash.slice(1);
  try {
    h = decodeURIComponent(h);
  } catch {}
  const i = h.indexOf('@');
  return i < 0 ? { id: h, br: '' } : { id: h.slice(0, i), br: h.slice(i + 1) };
};
