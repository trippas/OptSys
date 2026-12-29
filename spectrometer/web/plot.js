// The chart: lines over wavelength (or column), with zoom, cursor and marks.
'use strict';

/** Colour that the eye sees at a wavelength, for the strip under the axis. */
function visible(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 380 || nm > 780) return 'rgb(60,60,60)';
  if (nm < 440) { r = (440 - nm) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
  else r = 1;
  const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1;
  return `rgb(${[r, g, b].map(v => Math.round(255 * Math.pow(v * f, 0.8))).join()})`;
}

const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function ticks(lo, hi, n) {
  const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map(k => k * p).find(s => s >= raw);
  const out = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(Math.abs(v) < step / 1e6 ? 0 : v);
  return { out, digits: Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) };
}

class Plot {
  constructor(canvas, tip, onClick) {
    Object.assign(this, { canvas, tip, onClick, data: null, view: null, drag: null, hover: null });
    new ResizeObserver(() => this.draw()).observe(canvas);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.draw());
    const at = e => e.clientX - canvas.getBoundingClientRect().left;
    canvas.addEventListener('pointerdown', e => {
      if (!this.data || e.button) return;
      canvas.setPointerCapture(e.pointerId);
      this.drag = { from: at(e), to: at(e) };
    });
    canvas.addEventListener('pointermove', e => {
      this.hover = at(e);
      if (this.drag) this.drag.to = at(e);
      this.draw();
    });
    canvas.addEventListener('pointerup', () => {
      const d = this.drag; this.drag = null;
      if (!d) return;
      if (Math.abs(d.to - d.from) > 6) this.zoom(this.toX(Math.min(d.from, d.to)), this.toX(Math.max(d.from, d.to)));
      else if (this.onClick) this.onClick(this.toX(d.to), this.perPixel() * 12);
      this.draw();
    });
    canvas.addEventListener('pointercancel', () => { this.drag = null; });
    canvas.addEventListener('pointerleave', () => { this.hover = null; this.draw(); });
    canvas.addEventListener('dblclick', () => { this.view = null; this.draw(); });
    canvas.addEventListener('keydown', e => {
      if (!this.data) return;
      const { l, w } = this.box();
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) { this.hover = Math.min(l + w, Math.max(l, (this.hover ?? l + w / 2) + step * (e.shiftKey ? 20 : 2))); e.preventDefault(); }
      if (e.key === 'Escape') { this.view = null; this.hover = null; }
      this.draw();
    });
  }

  /** data: {series: [{name, color, x, y}], unit, yName, yMin, yMax, marks: [{x, y, text}], saturated, lines, digits} */
  set(data, keepView) {
    if (!keepView || !this.data || this.data.unit !== data?.unit) this.view = null;
    this.data = data; this.draw();
  }

  full() {
    const s = this.data.series;
    return [Math.min(...s.map(q => q.x[0])), Math.max(...s.map(q => q.x[q.x.length - 1]))];
  }

  zoom(a, b) { if (b - a > (this.data.unit === 'nm' ? 0.5 : 10)) this.view = [a, b]; }
  box() { const { clientWidth: W, clientHeight: H } = this.canvas; return { l: 62, t: 30, w: W - 78, h: H - 82, W, H }; }
  range() { return this.view || this.full(); }
  perPixel() { const [a, b] = this.range(); return (b - a) / this.box().w; }
  toX(p) { const [a] = this.range(); return a + (Math.min(Math.max(p, this.box().l), this.box().l + this.box().w) - this.box().l) * this.perPixel(); }

  static at(s, x) {              // index of the sample nearest to x
    let lo = 0, hi = s.x.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s.x[m] < x) lo = m; else hi = m; }
    return x - s.x[lo] < s.x[hi] - x ? lo : hi;
  }

  draw() {
    const c = this.canvas, k = devicePixelRatio || 1, { l, t, w, h, W, H } = this.box();
    if (W < 100 || H < 100) return;
    c.width = W * k; c.height = H * k;
    const g = c.getContext('2d'), D = this.data;
    g.scale(k, k); g.fillStyle = css('--surface'); g.fillRect(0, 0, W, H);
    this.tip.hidden = true;
    if (!D) return;
    const ink = css('--ink'), ink2 = css('--ink2'), [x0, x1] = this.range();
    const X = v => l + (v - x0) / (x1 - x0) * w;

    // vertical range: what is in view
    let hi = D.yMax ?? -Infinity, lo = D.yMin ?? 0;
    const parts = D.series.map(s => [Math.max(0, Plot.at(s, x0) - 1), Math.min(s.x.length - 1, Plot.at(s, x1) + 1)]);
    if (D.yMax == null) D.series.forEach((s, n) => { for (let i = parts[n][0]; i <= parts[n][1]; i++) if (s.y[i] != null && s.y[i] > hi) hi = s.y[i]; });
    if (!(hi > lo)) hi = lo + 1;
    if (D.yMax == null) hi += (hi - lo) * 0.12;
    const Y = v => t + h - (v - lo) / (hi - lo) * h;

    g.font = '12px system-ui, "Segoe UI", sans-serif'; g.lineWidth = 1;
    const ty = ticks(lo, hi, Math.max(3, h / 60)), tx = ticks(x0, x1, Math.max(3, w / 90));
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const v of ty.out) {
      g.strokeStyle = css('--grid'); g.beginPath(); g.moveTo(l, Y(v)); g.lineTo(l + w, Y(v)); g.stroke();
      g.fillStyle = ink2; g.fillText(D.percent ? `${+(v * 100).toFixed(4)} %` : v.toFixed(ty.digits), l - 8, Y(v));
    }
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (const v of tx.out) {
      g.strokeStyle = css('--grid'); g.beginPath(); g.moveTo(X(v), t); g.lineTo(X(v), t + h); g.stroke();
      g.fillStyle = ink2; g.fillText(v.toFixed(tx.digits), X(v), t + h + 14);
    }
    g.fillText(D.unit === 'nm' ? 'Longitud de onda (nm)' : 'Columna del sensor (sin calibrar)', l + w / 2, t + h + 32);
    g.textAlign = 'left'; g.fillText(D.yName, 10, 8);

    if (D.unit === 'nm') for (let p = 0; p < w; p += 2) {
      g.fillStyle = visible(x0 + (p + 1) / w * (x1 - x0)); g.fillRect(l + p, t + h + 2, Math.min(2, w - p), 6);
    }

    g.save(); g.beginPath(); g.rect(l, t - 2, w, h + 3); g.clip();
    g.fillStyle = css('--critical') + '38';
    for (const [a, b] of D.saturated || []) g.fillRect(X(a), t, Math.max(2, X(b) - X(a)), h);
    g.setLineDash([4, 4]); g.strokeStyle = ink2;
    for (const v of D.lines || []) { g.beginPath(); g.moveTo(X(v), t); g.lineTo(X(v), t + h); g.stroke(); }
    g.setLineDash([]);
    D.series.forEach((s, n) => {
      g.strokeStyle = css(s.color); g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
      const [a, b] = parts[n], many = (b - a) / w > 3;
      let pen = false, col = null, mn = 0, mx = 0;
      const flush = () => { if (col !== null) { g[pen ? 'lineTo' : 'moveTo'](l + col, Y(mx)); g.lineTo(l + col, Y(mn)); pen = true; } };
      for (let i = a; i <= b; i++) {
        const v = s.y[i];
        if (v == null) { if (many) flush(); col = null; pen = false; continue; }
        if (!many) { g[pen ? 'lineTo' : 'moveTo'](X(s.x[i]), Y(v)); pen = true; continue; }
        const p = Math.round(X(s.x[i]) - l);          // more samples than pixels: highest and lowest of each
        if (p !== col) { flush(); col = p; mn = mx = v; } else { mn = Math.min(mn, v); mx = Math.max(mx, v); }
      }
      if (many) flush();
      g.stroke();
    });
    g.restore();

    // names of the peaks, the highest first, where there is room
    const used = [];
    g.textBaseline = 'bottom'; g.textAlign = 'center';
    for (const m of [...(D.marks || [])].sort((a, b) => b.y - a.y)) {
      if (m.x < x0 || m.x > x1) continue;
      const half = g.measureText(m.text).width / 2 + 4;
      const px = Math.min(l + w - half, Math.max(l + half, X(m.x))), py = Math.max(t + 12, Y(m.y) - 6);
      if (used.some(u => Math.abs(u.px - px) < u.half + half && Math.abs(u.py - py) < 15)) continue;
      used.push({ px, py, half });
      g.lineWidth = 4; g.strokeStyle = css('--surface'); g.strokeText(m.text, px, py);
      g.fillStyle = ink; g.fillText(m.text, px, py);
    }

    if (this.drag && Math.abs(this.drag.to - this.drag.from) > 6) {
      const a = Math.max(l, Math.min(this.drag.from, this.drag.to)), b = Math.min(l + w, Math.max(this.drag.from, this.drag.to));
      g.fillStyle = css('--s1') + '30'; g.fillRect(a, t, b - a, h);
    } else if (this.hover != null && this.hover >= l && this.hover <= l + w) this.cursor(g, X, Y, lo, hi);
  }

  cursor(g, X, Y, lo, hi) {
    const D = this.data, { t, h, W } = this.box(), x = this.toX(this.hover), first = D.series[0];
    const at = first.x[Plot.at(first, x)];
    g.strokeStyle = css('--ink2'); g.lineWidth = 1; g.beginPath(); g.moveTo(X(at), t); g.lineTo(X(at), t + h); g.stroke();
    const head = document.createElement('div');
    head.textContent = D.unit === 'nm' ? `${at.toFixed(2)} nm` : `columna ${at.toFixed(0)}`;
    const rows = [head];
    for (const s of D.series) {
      const i = Plot.at(s, at), v = s.y[i];
      if (Math.abs(s.x[i] - at) > (D.unit === 'nm' ? 1 : 2)) continue;
      if (v != null && v >= lo && v <= hi) {
        g.fillStyle = css(s.color); g.strokeStyle = css('--surface'); g.lineWidth = 2;
        g.beginPath(); g.arc(X(s.x[i]), Y(v), 5, 0, 7); g.fill(); g.stroke();
      }
      const row = document.createElement('div'), key = document.createElement('i'), val = document.createElement('b');
      key.style.setProperty('--c', `var(${s.color})`);
      val.textContent = v == null ? 'sin dato' : D.percent ? `${(v * 100).toFixed(2)} %` : v.toFixed(D.digits ?? 3);
      row.append(key, val, D.series.length > 1 ? ` ${s.name}` : ''); rows.push(row);
    }
    this.tip.replaceChildren(...rows); this.tip.hidden = false;
    const right = this.hover + 16 + this.tip.offsetWidth < W;
    this.tip.style.left = `${right ? this.hover + 14 : this.hover - 14 - this.tip.offsetWidth}px`;
    this.tip.style.top = `${t + 8}px`;
  }
}
