/* Gráficos SVG de los artículos. Uso: grafico('id', {tipo, ...}). Sin dependencias. */
const grafico = (() => {
  const C = {azul: 'var(--s1)', naranja: 'var(--s2)', verde: 'var(--s3)', gris: 'var(--gr)'};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const num = (v, d = 0) => v == null ? '' : v.toLocaleString('es-ES', {minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always'}).replace('-', '−');
  const cv = document.createElement('canvas').getContext('2d');
  const ancho = (s, b) => { cv.font = (b ? '600 ' : '') + '13px Inter, system-ui, sans-serif'; return cv.measureText(s).width; };
  const marcas = (a, b, n) => {
    const p = (b - a) / n, m = 10 ** Math.floor(Math.log10(p)), k = [1, 2, 2.5, 5, 10].find(q => q * m >= p * .999) * m, r = [];
    for (let v = Math.ceil(a / k - 1e-9) * k; v <= b + k * 1e-6; v += k) r.push(+v.toFixed(8));
    return r;
  };
  const texto = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'start'}" class="${o.c || ''}">${esc(s)}</text>`;
  const lin = (x1, y1, x2, y2, c = 'var(--line)', w = 1, e = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${e}/>`;
  const barraH = (x0, x1, y, h, c) => {
    const w = Math.abs(x1 - x0), r = Math.min(4, w), s = x1 < x0 ? -1 : 1;
    return `<path class="m" fill="${c}" d="M${x0},${y}h${s * (w - r)}q${s * r},0 ${s * r},${Math.min(r, h / 2)}v${h - 2 * Math.min(r, h / 2)}q0,${Math.min(r, h / 2)} ${-s * r},${Math.min(r, h / 2)}h${-s * (w - r)}z"/>`;
  };
  const T = {
    /* Barras horizontales: filas [{n, v:[...], c?}], series [[nombre, color]] */
    barras(g, W) {
      const F = x => num(x, g.dec) + (g.uni || ''), S = g.series, k = S.length;
      const lw = Math.max(...g.filas.map(f => ancho(f.n))) + 14, arriba = lw > W * .38;
      const L = arriba ? 0 : lw, vals = g.filas.flatMap(f => f.v).filter(v => v != null);
      const mn = g.min ?? Math.min(0, ...vals), mx = g.max ?? Math.max(0, ...vals), ew = Math.max(...vals.map(v => ancho(F(v), 1))) + 10;
      const X0 = L + (mn < 0 ? ew : 0), X = v => X0 + (v - mn) / (mx - mn) * (W - X0 - (mx > 0 ? ew : 4));
      const bh = k > 1 ? (g.filas.length > 12 ? 9 : 13) : 18, th = arriba ? 21 : 0, paso = th + k * bh + (k - 1) * 2 + (g.filas.length > 12 ? 10 : 14);
      let o = '', y = 4;
      if (g.ref) o += lin(X(g.ref[0]), 0, X(g.ref[0]), g.filas.length * paso, 'var(--mute)', 1.5, 'stroke-dasharray="6 4"');
      for (const f of g.filas) {
        o += `<g data-t="${esc(f.n + '\n' + S.map((s, i) => (k > 1 ? s[0] + ': ' : '') + F(f.v[i])).join('\n') + (f.t ? '\n' + f.t : ''))}"><rect x="0" y="${y - 4}" width="${W}" height="${paso}" fill="transparent"/>`;
        o += arriba ? texto(0, y + 11, f.n, {c: 'l'}) : texto(L - 12, y + (k * bh + (k - 1) * 2) / 2 + 4.5, f.n, {a: 'end', c: 'l'});
        f.v.forEach((v, i) => {
          if (v == null) return;
          const yy = y + th + i * (bh + 2);
          o += barraH(X(0), X(v), yy, bh, C[f.c || S[i][1]]);
          o += texto(X(v) + (v < 0 ? -6 : 6), yy + bh / 2 + 4.5, F(v), {a: v < 0 ? 'end' : 'start', c: 'v'});
        });
        o += '</g>'; y += paso;
      }
      o += lin(X(0), 0, X(0), y - 6, 'var(--axis)');
      if (g.ref) { o += texto(Math.min(X(g.ref[0]), W - ancho(g.ref[1]) / 2 - 2), y + 12, g.ref[1], {a: 'middle'}); y += 18; }
      return [y, o];
    },
    /* Columnas por año: x[], y[] */
    columnas(g, W) {
      const F = x => num(x, g.dec) + (g.uni || ''), H = 260, mx = Math.max(...g.y), tk = marcas(0, mx, 4), L = Math.max(...tk.map(t => ancho(F(t)))) + 12;
      const top = 22, Y = v => H - v / mx * (H - top), p = (W - L) / g.x.length, w = Math.min(24, Math.max(1, p - (p > 6 ? 2 : 1)));
      let o = tk.map(t => lin(L, Y(t), W, Y(t)) + texto(L - 8, Y(t) + 4, F(t), {a: 'end'})).join('');
      const im = g.y.indexOf(mx), nx = Math.max(1, Math.ceil(46 / p));
      g.x.forEach((x, i) => {
        const cx = L + p * (i + .5), h = H - Y(g.y[i]), r = Math.min(4, w / 2, h);
        o += `<g data-t="${esc(x + '\n' + F(g.y[i]) + ' ' + (g.que || ''))}"><rect x="${cx - p / 2}" y="${top}" width="${p}" height="${H - top}" fill="transparent"/>`;
        if (h > 0) o += `<path class="m" fill="${C[g.color || 'azul']}" d="M${cx - w / 2},${H}v${-(h - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${h - r}z"/>`;
        o += '</g>';
        if (g.cada ? x % g.cada === 0 && (W > 520 || x % (2 * g.cada) === 0) : i % nx === 0) o += texto(Math.min(cx, W - ancho(String(x)) / 2), H + 19, x, {a: 'middle'});
      });
      o += texto(Math.min(L + p * (im + .5), W - ancho(F(mx), 1) / 2), Y(mx) - 7, F(mx), {a: 'middle', c: 'v'}) + lin(L, H, W, H, 'var(--axis)');
      return [H + (g.ejeX ? 42 : 26), o + (g.ejeX ? texto((L + W) / 2, H + 39, g.ejeX, {a: 'middle'}) : '')];
    },
    /* Líneas: x[] etiquetas, series [{n, c, y[], lo?, hi?}], hitos [[índice, texto, ancla]] */
    lineas(g, W) {
      const F = x => num(x, g.dec) + (g.uni || ''), H = g.alto || 280, top = g.hitos ? 24 : 10, all = g.series.flatMap(s => [...s.y, ...(s.lo || []), ...(s.hi || [])]);
      const a = g.min ?? Math.min(...all), b = g.max ?? Math.max(...all), tk = marcas(a, b, 5), L = Math.max(...tk.map(t => ancho(num(t, g.dejes ?? g.dec) + (g.uni || '')))) + 12, n = g.x.length;
      const Y = v => H - (v - a) / (b - a) * (H - top), X = i => L + 8 + i / (n - 1) * (W - L - 16);
      let o = tk.map(t => lin(L, Y(t), W, Y(t), t === 0 && a < 0 ? 'var(--axis)' : 'var(--line)') + texto(L - 8, Y(t) + 4, num(t, g.dejes ?? g.dec) + (g.uni || ''), {a: 'end'})).join('');
      for (const [i, t, an] of g.hitos || []) o += lin(X(i), top - 6, X(i), H, 'var(--mute)', 1.5, 'stroke-dasharray="6 4"') + texto(X(i) + (an === 'end' ? -6 : 6), top + 3, t, {a: an});
      for (const s of g.series) if (s.lo) o += `<path fill="${C[s.c]}" opacity=".16" d="M${s.hi.map((v, i) => X(i) + ',' + Y(v)).join('L')}L${s.lo.map((v, i) => X(i) + ',' + Y(v)).reverse().join('L')}Z"/>`;
      for (const s of g.series) {
        o += `<path fill="none" stroke="${C[s.c]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="M${s.y.map((v, i) => X(i) + ',' + Y(v)).join('L')}"/>`;
        if (n <= 20) o += s.y.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="${C[s.c]}" stroke="var(--bg)" stroke-width="2"/>`).join('');
      }
      const ex = g.ex || (l => l), cad = Math.max(1, Math.ceil(n * 40 / (W - L)));
      let ult = -99;
      g.x.forEach((x, i) => { const e = ex(x, i); if (e === '' || e == null || (!g.ex && i % cad)) return; if (X(i) - ult < ancho(String(e)) + 12) return; ult = X(i); o += texto(Math.min(X(i), W - ancho(String(e)) / 2), H + 19, e, {a: 'middle'}); });
      const pw = (W - L - 16) / (n - 1);
      g.x.forEach((x, i) => o += `<g data-t="${esc((g.nx ? g.nx(x) : x) + '\n' + g.series.map(s => (g.series.length > 1 ? s.n + ': ' : '') + F(s.y[i]) + (s.lo ? ` (${F(s.lo[i])} a ${F(s.hi[i])})` : '')).join('\n'))}" class="cr"><rect x="${X(i) - pw / 2}" y="${top}" width="${pw}" height="${H - top}" fill="transparent"/><line x1="${X(i)}" y1="${top}" x2="${X(i)}" y2="${H}" stroke="var(--mute)" opacity="0"/></g>`);
      return [H + (g.ejeX ? 42 : 26), o + lin(L, H, W, H, 'var(--axis)') + (g.ejeX ? texto((L + W) / 2, H + 39, g.ejeX, {a: 'middle'}) : '')];
    },
    /* Estimación con intervalo: filas [{n, e, lo, hi, c}] */
    intervalos(g, W) {
      const F = x => num(x, g.dec) + (g.uni || ''), lw = Math.max(...g.filas.map(f => ancho(f.n))) + 14, arriba = lw > W * .38, L = arriba ? 4 : lw;
      const a = Math.min(0, ...g.filas.map(f => f.lo)), b = Math.max(0, ...g.filas.map(f => f.hi)), X = v => L + 8 + (v - a) / (b - a) * (W - L - 24), paso = arriba ? 40 : 25, H = g.filas.length * paso + 6;
      let o = marcas(a, b, W > 520 ? 6 : 4).map(t => lin(X(t), 0, X(t), H, t ? 'var(--line)' : 'var(--axis)', t ? 1 : 1.5) + texto(X(t), H + 18, F(t), {a: 'middle'})).join('');
      g.filas.forEach((f, i) => {
        const y = i * paso + (arriba ? 30 : 15), c = C[f.c || 'azul'];
        o += `<g data-t="${esc(`${f.n}\n${F(f.e)} (IC 95 %: ${F(f.lo)} a ${F(f.hi)})`)}"><rect x="0" y="${i * paso}" width="${W}" height="${paso}" fill="transparent"/>` + (arriba ? texto(0, y - 13, f.n, {c: 'l'}) : texto(L - 12, y + 4.5, f.n, {a: 'end', c: 'l'})) +
          lin(X(f.lo), y, X(f.hi), y, c, 2, 'stroke-linecap="round"') + `<circle class="m" cx="${X(f.e)}" cy="${y}" r="5" fill="${c}" stroke="var(--bg)" stroke-width="2"/></g>`;
      });
      return [H + 26, o];
    },
    /* Dispersión: grupos [{n, c, p:[[x, y, nombre]]}], log opcional */
    puntos(g, W) {
      const f = g.log ? Math.log10 : v => v, [xa, xb] = g.rx.map(f), [ya, yb] = g.ry.map(f), H = W > 520 ? 400 : 320, tx = g.tx, ty = g.ty;
      const E = v => num(v, v % 1 ? (v < .1 ? 2 : 1) : 0), L = Math.max(...ty.map(t => ancho(E(t)))) + 30, X = v => L + (f(v) - xa) / (xb - xa) * (W - L - 6), Y = v => H - (f(v) - ya) / (yb - ya) * (H - 8);
      let o = ty.map(t => lin(L, Y(t), W, Y(t)) + texto(L - 8, Y(t) + 4, E(t), {a: 'end'})).join('') + tx.map(t => lin(X(t), 8, X(t), H) + texto(X(t), H + 19, E(t), {a: 'middle'})).join('');
      const many = g.grupos.reduce((s, q) => s + q.p.length, 0) > 200;
      for (const q of g.grupos) for (const [x, y, n] of q.p) {
        if (x < g.rx[0] || x > g.rx[1] || y < g.ry[0] || y > g.ry[1]) continue;
        const r = q.r || (many ? 2.2 : 6), dot = `<circle class="m" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${r}" fill="${C[q.c]}" ${many && !q.r ? 'opacity=".55"' : 'stroke="var(--bg)" stroke-width="2"'}`;
        o += dot + ` data-t="${esc(n + '\n' + g.nx + ': ' + num(x, 2) + '\n' + g.ny + ': ' + num(y, 2))}"/>`;
        if (q.et && (q.et === true || q.et.includes(n))) { const fin = X(x) + ancho(n, 1) + 12 > W; o += texto(X(x) + (fin ? -10 : 10), Y(y) + 4 + ((q.dy || {})[n] || 0), n, {c: 'v', a: fin ? 'end' : 'start'}); }
      }
      return [H + 42, o + lin(L, H, W, H, 'var(--axis)') + texto((L + W) / 2, H + 39, g.ejeX, {a: 'middle'}) + `<text transform="translate(11 ${H / 2}) rotate(-90)" text-anchor="middle">${esc(g.ejeY)}</text>`];
    },
    /* Mapa de coropletas: zonas [{n, d, v, t}] */
    mapa(g, W) {
      const e = Math.min(W, 620) / g.w, paso = v => g.cortes.filter(c => v >= c).length, x0 = (W - g.w * e) / 2;
      let o = `<g transform="translate(${x0} 0) scale(${e})">` + g.zonas.map(z => `<path class="m" data-t="${esc(z.n + '\n' + z.t)}" d="${z.d}" fill="var(--q${paso(z.v)})" stroke="var(--bg)" stroke-width="${1 / e}"/>`).join('') + '</g>';
      return [g.h * e, o];
    }
  };
  const tabla = g => {
    const F = x => num(x, g.dec) + (g.uni || '');
    let h, r;
    if (g.tipo === 'barras') { h = [g.nf || '', ...g.series.map(s => s[0])]; r = g.filas.map(f => [f.n, ...f.v.map(F)]); }
    else if (g.tipo === 'columnas') { h = [g.nf || 'Año', g.que || 'Valor']; r = g.x.map((x, i) => [x, F(g.y[i])]); }
    else if (g.tipo === 'lineas') { h = [g.nf || '', ...g.series.map(s => s.n)]; r = g.x.map((x, i) => [x, ...g.series.map(s => F(s.y[i]))]); }
    else if (g.tipo === 'intervalos') { h = [g.nf || '', 'Estimación', 'IC 95 %']; r = g.filas.map(f => [f.n, F(f.e), `${F(f.lo)} a ${F(f.hi)}`]); }
    else if (g.tipo === 'puntos' && !g.sinTabla) { h = ['', g.nx, g.ny]; r = g.grupos.flatMap(q => q.p.map(p => [p[2], num(p[0], 2), num(p[1], 2)])); }
    else if (g.tipo === 'mapa') { h = [g.nf || '', g.nv]; r = [...g.zonas].sort((a, b) => b.v - a.v).map(z => [z.n, num(z.v, 1) + ' %']); }
    else return '';
    return `<details><summary>Ver los datos</summary><div><table><thead><tr>${h.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${r.map(f => `<tr>${f.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  };
  const tip = document.body.appendChild(Object.assign(document.createElement('div'), {id: 'tip'}));
  const ver = e => {
    document.querySelectorAll('.cr line').forEach(l => l.setAttribute('opacity', 0));
    const t = e.target.closest?.('.plot [data-t]');
    if (!t) { tip.style.opacity = 0; return; }
    t.querySelector(':scope[class="cr"] line')?.setAttribute('opacity', .6);
    tip.textContent = t.dataset.t; tip.style.opacity = 1;
    const b = tip.getBoundingClientRect();
    tip.style.left = Math.max(6, Math.min(innerWidth - b.width - 6, e.clientX + 14)) + 'px';
    tip.style.top = (e.clientY - b.height - 12 < 6 ? e.clientY + 18 : e.clientY - b.height - 12) + 'px';
  };
  addEventListener('pointermove', ver); addEventListener('pointerdown', ver); addEventListener('scroll', () => tip.style.opacity = 0, {passive: true});
  return (id, g) => {
    const f = document.getElementById(id), cap = f.querySelector('figcaption');
    const lg = g.leyenda || (g.series?.length > 1 ? g.series.map(s => Array.isArray(s) ? s : [s.n, s.c]) : g.grupos ? g.grupos.map(q => [q.n, q.c]) : null);
    cap.insertAdjacentHTML('beforebegin', (g.titulo ? `<p class="ft">${esc(g.titulo)}</p>` : '') + (lg ? `<ul class="lg">${lg.map(([n, c]) => `<li><i style="background:${C[c] || c}"></i>${esc(n)}</li>`).join('')}</ul>` : '') + '<div class="plot"></div>');
    cap.insertAdjacentHTML('afterend', tabla(g));
    const el = f.querySelector('.plot'); let w0 = 0;
    const pinta = () => { const w = Math.floor(el.clientWidth); if (!w || w === w0) return; w0 = w; const [h, s] = T[g.tipo](g, w); el.innerHTML = `<svg viewBox="0 0 ${w} ${Math.ceil(h)}" role="img" aria-label="${esc(g.titulo)}">${s}</svg>`; };
    pinta(); new ResizeObserver(pinta).observe(el);
    document.fonts?.ready.then(() => { w0 = 0; pinta(); });
  };
})();
