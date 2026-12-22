// Reads the Customizer parameters of a .scad and finds the files it uses.
const Params = (() => {
  const val = s => {
    s = s.trim();
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (/^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return +s;
    if (/^"(?:[^"\\]|\\.)*"$/.test(s)) return JSON.parse(s);
    if (/^\[[-\d., ]+\]$/.test(s))
      try {
        return JSON.parse(s);
      } catch {}
    return undefined;
  };
  function read(src) {
    const out = [];
    let group = 'General',
      desc = '';
    for (const ln of src.split(/\r?\n/)) {
      if (/^\s*(module|function)\b/.test(ln)) break;
      const g = /^\s*\/\*\s*\[\s*(.+?)\s*\]\s*\*\//.exec(ln);
      if (g) {
        group = g[1];
        desc = '';
        continue;
      }
      const c = /^\s*\/\/\s?(.*)$/.exec(ln);
      if (c) {
        desc = c[1];
        continue;
      }
      const m = /^([$\w]+)\s*=\s*((?:"(?:[^"\\]|\\.)*"|[^;"])+);\s*(?:\/\/\s*(.*))?$/.exec(ln);
      if (m && group !== 'Hidden') {
        const v = val(m[2]);
        if (v !== undefined) {
          const p = { k: m[1], v, group, desc };
          const o = /^\[(.*)\]\s*$/.exec(m[3] || '');
          if (o) {
            const b = o[1];
            if (typeof v === 'number' && /^\s*-?[\d.]+\s*(:\s*-?[\d.]+\s*){1,2}$/.test(b) && !b.includes(',')) {
              const n = b.split(':').map(Number);
              p.min = n[0];
              p.max = n[n.length - 1];
              p.step = n.length === 3 ? n[1] : undefined;
            } else
              p.opts = b.split(/(?<!\\),/).map(q => {
                const i = q.search(/(?<!\\):/),
                  a = (i < 0 ? q : q.slice(0, i)).trim(),
                  l = (i < 0 ? q : q.slice(i + 1)).trim().replace(/\\([,:])/g, '$1');
                return [typeof v === 'number' ? +a : a.replace(/^"|"$/g, ''), l];
              });
          }
          out.push(p);
        }
      }
      if (ln.trim()) desc = '';
    }
    return out;
  }
  const norm = p => {
    const o = [];
    for (const s of p.split('/')) {
      if (s === '..') o.pop();
      else if (s !== '.' && s) o.push(s);
    }
    return o.join('/');
  };
  function deps(files, path, seen = new Set()) {
    if (seen.has(path) || files[path] === undefined) return seen;
    seen.add(path);
    const dir = path.split('/').slice(0, -1).join('/');
    for (const m of files[path].matchAll(/^\s*(?:use|include)\s*<([^>]+)>/gm)) {
      const p = norm(dir + '/' + m[1]);
      if (files[p] !== undefined) deps(files, p, seen);
      else (seen.miss = seen.miss || []).push(m[1]);
    }
    return seen;
  }
  // values forced for the view: whole assembly, no dimensions, fast quality
  function view(ps, changed, fine) {
    const has = k => ps.find(p => p.k === k),
      d = { ...changed };
    const part = has('part');
    if (part && d.part === undefined && part.opts?.some(o => o[0] === 'assembly')) d.part = 'assembly';
    if (has('show_dims')) d.show_dims = false;
    const sc = has('section');
    if (sc && changed.section === undefined) {
      if (sc.v === true) d.section = false;
      else if (sc.opts?.some(o => o[0] === 'none')) d.section = 'none';
    }
    if (!fine) {
      for (const [k, m] of [
        ['$fn', 48],
        ['thread_fn', 48],
        ['chamfer_steps', 1],
      ]) {
        const p = has(k);
        if (p) d[k] = Math.min(p.v, m);
      }
    }
    return Object.entries(d);
  }
  return { read, deps, view, norm };
})();
