// inside the worker: takes {t: 'asm' | 'body'} and answers with the same n
const eng = Engine(createOpenSCAD, Core);
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.t === 'asm') {
      self.postMessage({ n: m.n, r: await eng.assembly(m) });
    } else {
      const r = await eng.body(m.text);
      self.postMessage({ n: m.n, r }, r.p ? [r.p.buffer, r.n.buffer, r.i.buffer] : []);
    }
  } catch (x) {
    self.postMessage({ n: m.n, r: { error: String(x?.message || x) } });
  }
};
self.postMessage({ ready: true });
