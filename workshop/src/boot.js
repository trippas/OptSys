// ---- start --------------------------------------------------------------------
function theme() {
  if (CAT.collar) lightInfo();
  draw();
}
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
new ResizeObserver(size).observe(cv.parentElement);
(function loop() {
  requestAnimationFrame(loop);
  if (!dirty) return;
  dirty = false;
  paint();
})();
// what thumbs.mjs and the console use
window.APP = {
  TYPES,
  EX,
  PARTS,
  wait,
  opts,
  renderer,
  get cam() {
    return cam;
  },
  perspective,
  scene2,
  L,
  fmt,
  bvh,
  mk,
  pieces,
  world,
  sockets,
  solids: () => solids,
  autoAdd,
  update,
  snap,
  restore,
  spot,
  mixCol,
  trace,
  light: () => light,
  imaging,
  airy,
  bestFocus,
  bom,
  toDiagram,
  toParts,
  fitView,
  inspect,
  inspEnd,
  inspBuild,
  CAT: () => CAT,
  S: () => S,
  insp: () => insp,
  sel: v => {
    if (v !== undefined) {
      choose(v ? [v] : []);
    }
    return sel;
  },
  picked,
  choose,
  act: k => ACT[k](),
  check: () => {
    check();
    return lastProb;
  },
  // every card of the gallery with every variant: [type, parameters, key of its image]
  variants: () =>
    Object.entries(TYPES).flatMap(([t, y]) => {
      if (y.hidden) return [];
      const k = varKey(t);
      return k ? y.v[k].map(v => [t, { [k]: v[0] }, t + '|' + v[0]]) : [[t, {}, t]];
    }),
};
async function boot() {
  const say = t => {
    $('#loadT').textContent = t;
  };
  try {
    CAT = await fetch('parts/catalog.json').then(r => {
      if (!r.ok) throw Error('catalog ' + r.status);
      return r.json();
    });
    fetch('thumbs.json')
      .then(r => r.json())
      .then(t => {
        THUMB = t;
        gallery();
      })
      .catch(() => {});
    gallery();
    let j = null;
    try {
      j = localStorage.getItem('optsys-workshop');
    } catch {}
    let ok = false;
    if (j)
      try {
        load0(j);
        ok = true;
      } catch {}
    if (!ok) {
      EX[0][1]();
      cur = snap();
    }
    const said = fromDiagram(); // a diagram that comes from ../diagram/
    board();
    btns();
    panel();
    size();
    fitView(v3(...VW.iso).normalize());
    const all = () => Object.values(wait);
    let n = 0;
    const tot = all().length;
    await Promise.allSettled(all().map(p => p.then(() => say(L(`Loading parts: ${++n} of ${tot}`, `Cargando piezas: ${++n} de ${tot}`)))));
    await new Promise(r => setTimeout(r, 60));
    update();
    const v = VW.iso;
    if (!S.items.length) (cam.position.set(-420, 520, 700), ctl.target.set(0, 0, 0), ctl.update());
    else fitView(v3(...v).normalize());
    $('#load').remove();
    if (said) dlg(L('Diagram in 3D', 'Diagrama en 3D'), said);
    window.READY = 1;
  } catch (e) {
    $('#loadT').textContent = L(
      `It could not start: ${e.message}. Reload the page.`,
      `No se pudo arrancar: ${e.message}. Recargá la página.`,
    );
    window.FAIL = String(e.stack);
  }
}
boot();
