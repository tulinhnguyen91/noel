// Hình vẽ của thiệp: vòng lá thông, cây thông, quả châu, cảnh tuyết. Tất cả vẽ bằng SVG.
window.ART = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f1 = n => n.toFixed(1);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const PALETTE = ['#c4414a', '#e2a94f', '#3f8a66', '#4a7cc0', '#e07a8f', '#8a6bc4'];
  const LIGHTS = ['#ffd98a', '#fff3d1', '#ffc36b', '#ff8f6b', '#fff3d1', '#ffd98a'];

  /* ---------- defs dùng chung ---------- */
  let defs;
  function ensureDefs() {
    if (defs) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML = `<defs>
      ${LIGHTS.filter((c, i, a) => a.indexOf(c) === i).map(c => `<radialGradient id="halo${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".25" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
      ${['#ff5964', '#7bdff2', '#8ef0a7'].map(c => `<radialGradient id="halo${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".3" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
      <linearGradient id="bowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3304b"/><stop offset=".6" stop-color="#b3122b"/><stop offset="1" stop-color="#7f0b1d"/></linearGradient>
      <linearGradient id="capG" x1="0" x2="1"><stop offset="0" stop-color="#8a6220"/><stop offset=".4" stop-color="#f6dc8f"/><stop offset=".7" stop-color="#c9963d"/><stop offset="1" stop-color="#7d5518"/></linearGradient>
      <linearGradient id="shadeG" x1="0" x2="1"><stop offset="0" stop-color="#03140b" stop-opacity="0"/><stop offset="1" stop-color="#03140b" stop-opacity=".4"/></linearGradient>
      <linearGradient id="tierG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d7d52"/><stop offset=".55" stop-color="#1b5c3b"/><stop offset="1" stop-color="#0f3d27"/></linearGradient>
      <radialGradient id="treeGlow"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".28"/><stop offset=".6" stop-color="#ffcf7a" stop-opacity=".06"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
      <radialGradient id="floorGlow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
      <radialGradient id="starGlow"><stop offset="0" stop-color="#fff0b8" stop-opacity=".9"/><stop offset=".3" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
      <linearGradient id="skirtG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8102e"/><stop offset="1" stop-color="#6e0918"/></linearGradient>
      <linearGradient id="waxG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c41b35"/><stop offset=".6" stop-color="#8e0d21"/><stop offset="1" stop-color="#5c0714"/></linearGradient>
    </defs>`;
    document.body.prepend(svg);
    defs = svg.firstChild;
  }
  function ball(c) {
    ensureDefs();
    const id = 'ball' + c.slice(1);
    if (!document.getElementById(id)) {
      const g = document.createElementNS(NS, 'radialGradient');
      g.id = id; g.setAttribute('cx', '.36'); g.setAttribute('cy', '.32'); g.setAttribute('r', '.75');
      g.innerHTML = `<stop offset="0" stop-color="${mix(c, '#ffffff', .55)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', .55)}"/>`;
      defs.append(g);
    }
    return `url(#${id})`;
  }
  const halo = c => `url(#halo${c.slice(1)})`;
  function bulb(x, y, c, r, d) {
    return `<g class="tw" style="--d:${d}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="${r * 4.4}" fill="${halo(c)}"/></g><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${r}" ry="${r * 1.3}" fill="${mix(c, '#ffffff', .5)}"/>`;
  }

  /* ---------- nhánh thông, lá ô rô ---------- */
  const LEAF = 'M0 0Q3-7 10-10Q11-4 16-5Q18-11 23-12Q24-5 29-6Q32-11 36-10Q36-4 41-4Q46-4 52 0Q46 4 41 4Q36 4 36 10Q32 11 29 6Q24 5 23 12Q18 11 16 5Q11 4 10 10Q3 7 0 0Z';
  function leaf(x, y, rot, s, c = '#1f6b3f') {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${s})"><path d="${LEAF}" fill="${c}"/><path d="M2 0H46" stroke="#4fa36c" stroke-width="1.4" opacity=".8"/><path d="M0 0Q3 7 10 10Q11 4 16 5Q18 11 23 12Q24 5 29 6Q32 11 36 10Q36 4 41 4Q46 4 52 0Z" fill="#000" opacity=".18"/></g>`;
  }
  function berries(x, y, s = 1) {
    return [[0, 0], [7, 3], [2, 7]].map(([dx, dy]) => `<circle cx="${f1(x + dx * s)}" cy="${f1(y + dy * s)}" r="${4.2 * s}" fill="#c8102e"/><circle cx="${f1(x + dx * s - 1.3 * s)}" cy="${f1(y + dy * s - 1.4 * s)}" r="${1.3 * s}" fill="#fff" opacity=".75"/>`).join('');
  }
  function needles(pts, r, seed) {
    const R = rnd(seed); const cols = [['#0d3424', 2.4, ''], ['#1b5a3b', 2, ''], ['#2f8456', 1.6, ''], ['#5fae7c', 1.1, '']];
    for (const [x, y, w] of pts) {
      for (let k = 0; k < 4; k++) {
        const c = cols[k], n = k === 3 ? 1 : 3;
        for (let j = 0; j < n; j++) {
          const a = R() * 6.283, len = (8 + R() * 9) * (w || 1), ox = (R() - .5) * 8, oy = (R() - .5) * 6;
          c[2] += `M${f1(x + ox)} ${f1(y + oy)}l${f1(Math.cos(a) * len)} ${f1(Math.sin(a) * len * .8 + 2)}`;
        }
      }
    }
    return cols.map(([c, w, d]) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`).join('');
  }
  function holly() {
    ensureDefs();
    const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push([12 + t * 110, 22 + Math.sin(t * 2.6) * 22, 1 - t * .3]); }
    return `<svg viewBox="0 0 150 110" aria-hidden="true" style="overflow:visible;width:100%">
      ${needles(pts, 1, 5)}
      ${leaf(58, 52, 30, 1.1)}${leaf(56, 52, 140, .95, '#185a34')}${leaf(66, 56, 75, .8, '#2a7a48')}
      ${berries(52, 44, 1.2)}
      <g><line x1="104" y1="56" x2="104" y2="72" stroke="#d9a531" stroke-width="1.2"/><rect x="99" y="68" width="10" height="6" rx="1" fill="url(#capG)"/><circle cx="104" cy="86" r="13" fill="${ball('#d9a531')}"/><ellipse cx="99" cy="81" rx="4" ry="2.6" fill="#fff" opacity=".6" transform="rotate(-30 99 81)"/></g>
    </svg>`;
  }
  function bow(x, y, s) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">
      <path d="M-3 4 L-14 40 L-7 36 L-3 44 L3 6Z" fill="url(#bowG)"/><path d="M3 4 L14 40 L7 36 L3 44 L-3 6Z" fill="url(#bowG)"/>
      <path d="M0 0C-22-26-44-14-32 4C-24 14-10 6 0 0Z" fill="url(#bowG)"/><path d="M-3-1C-18-16-32-10-26 1C-20 7-11 3-3-1Z" fill="#5c0714" opacity=".45"/>
      <path d="M0 0C22-26 44-14 32 4C24 14 10 6 0 0Z" fill="url(#bowG)"/><path d="M3-1C18-16 32-10 26 1C20 7 11 3 3-1Z" fill="#5c0714" opacity=".45"/>
      <ellipse cx="0" cy="1" rx="8" ry="7" fill="url(#bowG)"/><ellipse cx="-2" cy="-1" rx="3" ry="2" fill="#fff" opacity=".35"/></g>`;
  }

  /* ---------- vòng lá thông trên đầu trang ---------- */
  function garland(W) {
    ensureDefs();
    const R = rnd(Math.round(W) + 3), n = Math.max(1, Math.round(W / 400)), sw = W / n, sag = Math.min(46, 20 + sw * .07);
    const yAt = x => 16 + sag * Math.sin(Math.PI * ((x % sw) / sw));
    const pts = []; for (let x = -10; x <= W + 10; x += 2.3) pts.push([x, yAt(Math.max(0, x)), 1.15]);
    let core = 'M-10 ' + f1(yAt(0)); for (let x = 0; x <= W + 10; x += 6) core += `L${f1(x)} ${f1(yAt(Math.min(x, W)))}`;
    let s = `<path d="${core}" stroke="#082a1b" stroke-width="14" stroke-linecap="round" fill="none"/>` + needles(pts, 1, Math.round(W));
    for (let x = 30 + R() * 30; x < W - 10; x += 55 + R() * 40) s += berries(x, yAt(x) - 2 + R() * 6, .9);
    let lights = '', d = 0;
    for (let x = 14; x < W; x += 30) { const y = yAt(x) + 9; lights += bulb(x, y, LIGHTS[(d) % LIGHTS.length], 2.4, (d++ % 7) * .27); }
    let baubles = '';
    for (let x = 44 + R() * 20, i = 0; x < W - 20; x += 78 + R() * 34, i++) {
      const c = ['#c8102e', '#d9a531', '#fbf1dc', '#c8102e', '#1f7a4d'][i % 5], y = yAt(x) + 6, L = 12 + R() * 22, r = 8 + R() * 4;
      baubles += `<g class="sway" style="--d:${f1(R() * 2)}s"><line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y + L)}" stroke="#d9a531" stroke-width="1"/><rect x="${f1(x - 3.5)}" y="${f1(y + L - 2)}" width="7" height="5" rx="1" fill="url(#capG)"/><circle cx="${f1(x)}" cy="${f1(y + L + 3 + r)}" r="${f1(r)}" fill="${ball(c)}"/><ellipse cx="${f1(x - r * .35)}" cy="${f1(y + L + 3 + r * .6)}" rx="${f1(r * .3)}" ry="${f1(r * .2)}" fill="#fff" opacity=".6"/></g>`;
    }
    let knots = '';
    for (let k = 0; k <= n; k++) { const x = Math.min(W - 6, Math.max(6, k * sw)); knots += leaf(x - 4, 22, 120, .55) + leaf(x + 4, 22, 60, .55) + bow(x, 18, k === 0 || k === n ? .75 : .95); }
    return `<svg viewBox="0 0 ${f1(W)} 120" aria-hidden="true">${s}${baubles}${lights}${knots}</svg>`;
  }

  /* ---------- đèn mờ (bokeh) ---------- */
  function bokeh(el) {
    const R = rnd(42), cols = ['rgba(240,190,110,.8)', 'rgba(236,150,150,.7)', 'rgba(150,190,160,.7)', 'rgba(255,220,170,.8)', 'rgba(236,150,150,.6)'];
    el.innerHTML = Array.from({ length: 12 }, (_, i) => {
      const s = 40 + R() * 150;
      return `<i style="left:${f1(R() * 100)}%;top:${f1(R() * 100)}%;width:${f1(s)}px;height:${f1(s)}px;margin:-${f1(s / 2)}px;--c:${cols[i % 5]};--o:${(.18 + R() * .25).toFixed(2)};--t:${f1(12 + R() * 14)}s;--dx:${f1((R() - .5) * 80)}px;--dy:${f1((R() - .5) * 80)}px"></i>`;
    }).join('');
  }

  /* ---------- cảnh tuyết mở đầu ---------- */
  function pine(x, base, s, col, snow) {
    const H = s * 2.4; let o = `<rect x="${f1(x - s * .07)}" y="${f1(base - H * .1)}" width="${f1(s * .14)}" height="${f1(H * .12)}" fill="#2a1d14"/>`;
    for (let k = 0; k < 4; k++) {
      const ty = base - H + k * H * .2, by = ty + H * .36, hw = s * (.28 + k * .16);
      o += `<path d="M${f1(x)} ${f1(ty)}L${f1(x + hw)} ${f1(by)}Q${f1(x + hw * .5)} ${f1(by - s * .06)} ${f1(x)} ${f1(by + s * .04)}Q${f1(x - hw * .5)} ${f1(by - s * .06)} ${f1(x - hw)} ${f1(by)}Z" fill="${col}"/>`;
      o += `<path d="M${f1(x)} ${f1(ty)}L${f1(x + hw * .5)} ${f1(ty + H * .17)}Q${f1(x)} ${f1(ty + H * .22)} ${f1(x - hw * .45)} ${f1(ty + H * .16)}Z" fill="${snow}"/>`;
    }
    return o;
  }
  function scene(far, mid, near) {
    const R = rnd(9);
    far.innerHTML = Array.from({ length: 30 }, (_, i) => pine(i * 28 + R() * 16, 296 - Math.sin(i * .5) * 10, 12 + R() * 10, '#164532', '#9fb9b8')).join('');
    mid.innerHTML = [40, 95, 150, 205, 600, 655, 715, 770].map(x => pine(x + R() * 14, 326 + R() * 6, 22 + R() * 14, '#0f3324', '#e3ecee')).join('');
    near.innerHTML = [[26, 402, 74], [118, 410, 46], [700, 404, 64], [782, 410, 80]].map(([x, b, s]) => pine(x, b, s, '#0a291c', '#f4f8f9')).join('');
  }

  /* ---------- dây đèn cho tường ảnh ---------- */
  function rope(W) {
    ensureDefs();
    const n = Math.max(1, Math.round(W / 260)), sw = W / n, yAt = x => 8 + 22 * Math.sin(Math.PI * ((x % sw) / sw));
    let d = `M0 ${yAt(0)}`; for (let x = 4; x <= W; x += 4) d += `L${x} ${f1(yAt(x))}`;
    const cols = ['#ff5964', '#ffd98a', '#7bdff2', '#8ef0a7', '#fff3d1'];
    let b = ''; let i = 0;
    for (let x = 16; x < W; x += 32, i++) b += bulb(x, yAt(x) + 7, cols[i % 5], 3, (i % 6) * .3);
    return `<svg viewBox="0 0 ${W} 46" aria-hidden="true"><path d="${d}" fill="none" stroke="#9c7b6a" stroke-width="2" opacity=".7"/>${b}</svg>`;
  }

  /* ---------- con dấu sáp ---------- */
  function seal(ch) {
    ensureDefs();
    const R = rnd(4); let d = '';
    const P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, r = 35 + (R() - .5) * 6; return [40 + Math.cos(a) * r, 40 + Math.sin(a) * r]; });
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; let m = mid(P[13], P[0]); d = `M${f1(m[0])} ${f1(m[1])}`;
    P.forEach((p, i) => { const q = mid(p, P[(i + 1) % 14]); d += `Q${f1(p[0])} ${f1(p[1])} ${f1(q[0])} ${f1(q[1])}`; });
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="${d}Z" fill="url(#waxG)"/><circle cx="40" cy="40" r="25" fill="none" stroke="#5c0714" stroke-width="3" opacity=".6"/><circle cx="40" cy="40" r="25" fill="none" stroke="#f0cf7a" stroke-width="1" opacity=".8"/>
      <text x="40" y="52" text-anchor="middle" font-family="Great Vibes,cursive" font-size="34" fill="#f0cf7a"></text>
      <ellipse cx="29" cy="24" rx="9" ry="4" fill="#fff" opacity=".22" transform="rotate(-30 29 24)"/>
      ${leaf(56, 64, -20, .42)}${leaf(58, 66, 40, .36, '#185a34')}${berries(56, 62, .6)}</svg>`;
  }

  /* ---------- cây thông ---------- */
  const TIERS = [[66, 150, 56, 3], [108, 215, 88, 4], [160, 282, 118, 5], [218, 352, 146, 6], [282, 425, 170, 7], [348, 494, 194, 8]];
  function tierPath(t, b, hw, n, R) {
    let d = `M200 ${t}Q${f1(200 + hw * .42)} ${f1(t + (b - t) * .5)} ${f1(200 + hw)} ${b}`;
    const tips = [];
    for (let k = 0; k <= n; k++) tips.push([200 + hw - k * 2 * hw / n, b + (k % 2 ? 5 : -1) + R() * 3]);
    tips[0][1] = b; tips[n][1] = b;
    for (let k = 0; k < n; k++) { const [x0] = tips[k], [x1, y1] = tips[k + 1], seg = x0 - x1; d += `Q${f1((x0 + x1) / 2)} ${f1(b - seg * .42)} ${f1(x1)} ${f1(y1)}`; }
    d += `Q${f1(200 - hw * .42)} ${f1(t + (b - t) * .5)} 200 ${t}Z`;
    return { d, tips };
  }
  function tree(svg) {
    ensureDefs();
    const R = rnd(21), $ = id => svg.querySelector('#' + id);
    let tiers = '', beads = '', lights = '', deco = '', li = 0;
    [...TIERS].reverse().forEach(([t, b, hw, n], j) => {
      const i = TIERS.length - 1 - j, { d, tips } = tierPath(t, b, hw, n, R);
      let tex = '', layers = '';
      for (let k = 0; k < 90; k++) {
        const f = .15 + R() * .85, x = 200 + (R() * 2 - 1) * hw * f, y = t + (b - t) * f, sgn = Math.sign(x - 200) || 1, L = 6 + R() * 9;
        tex += `M${f1(x)} ${f1(y)}l${f1(sgn * L * .75)} ${f1(L * .6)}`;
      }
      for (const f of [.5, .78]) {
        const y = t + (b - t) * f, w = hw * f, m = Math.max(2, Math.round(n * f));
        let p = `M${f1(200 - w)} ${f1(y)}`;
        for (let k = 1; k <= m; k++) { const x0 = 200 - w + (k - 1) * 2 * w / m, x1 = 200 - w + k * 2 * w / m; p += `Q${f1((x0 + x1) / 2)} ${f1(y - (x1 - x0) * .35)} ${f1(x1)} ${f1(y + 3)}`; }
        layers += `<path d="${p}" fill="none" stroke="#0e3a26" stroke-width="2.4" opacity=".55"/>`;
      }
      const snow = tips.filter((_, k) => k > 0 && k < n && k % 2 === 1).map(([x, y]) => `<path d="M${f1(x - 9)} ${f1(y - 2)}Q${f1(x - 2)} ${f1(y - 9)} ${f1(x + 8)} ${f1(y - 3)}Q${f1(x)} ${f1(y - 4)} ${f1(x - 9)} ${f1(y - 2)}Z" fill="#f4f8f9" opacity=".9"/>`).join('');
      tiers += `<clipPath id="tc${i}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#tierG)"/>
        <g clip-path="url(#tc${i})"><rect x="200" y="${t}" width="${hw + 20}" height="${b - t + 30}" fill="url(#shadeG)"/>${layers}
        <path d="${tex}" stroke="#5fae7c" stroke-width="1.3" stroke-linecap="round" opacity=".5" fill="none"/></g>${snow}`;
      if (i > 0) {
        const y0 = t + (b - t) * .34, y1 = t + (b - t) * .82, x0 = 200 - hw * .34, x1 = 200 + hw * .82;
        const q = `M${f1(x0)} ${f1(y0)}Q200 ${f1(y1 + 22)} ${f1(x1)} ${f1(y1)}`;
        beads += `<path d="${q}" fill="none" stroke="#7d5518" stroke-width="1" opacity=".6"/><path d="${q}" fill="none" stroke="#f2d58a" stroke-width="3.4" stroke-dasharray="0 7" stroke-linecap="round"/>`;
      }
      for (let k = 0; k < n + 3; k++) {
        const f = .25 + R() * .7, x = 200 + (R() * 2 - 1) * hw * f * .9, y = t + (b - t) * f;
        lights += bulb(x, y, LIGHTS[li % LIGHTS.length], 2.3, (li++ % 9) * .21);
      }
      for (let k = 0; k < Math.round(n * .6); k++) {
        const f = .4 + R() * .55, x = 200 + (R() * 2 - 1) * hw * f * .85, y = t + (b - t) * f, c = ['#c8102e', '#d9a531', '#fbf1dc'][k % 3], r = 4.5 + R() * 2.5;
        deco += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${ball(c)}"/>`;
      }
    });
    $('tiers').innerHTML = tiers; $('beads').innerHTML = beads; $('lightsT').innerHTML = lights; $('deco').innerHTML = deco;
    $('skirt').innerHTML = `<ellipse cx="200" cy="500" rx="160" ry="26" fill="url(#skirtG)"/><ellipse cx="200" cy="500" rx="160" ry="26" fill="none" stroke="#f4f1ea" stroke-width="7" opacity=".95"/><ellipse cx="200" cy="500" rx="148" ry="21" fill="none" stroke="#f0cf7a" stroke-width="2" stroke-dasharray="2 6"/>`;
    $('gifts').innerHTML = [[44, 482, 74, 56, '#c4414a', '#f3d595'], [282, 474, 84, 64, '#5b8f72', '#fdf6ec'], [124, 510, 58, 38, '#e2b25f', '#c4414a'], [228, 514, 52, 34, '#fdf6ec', '#c4414a']].map(([x, y, w, h, c, r]) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${x + w / 2}" y="${y}" width="${w / 2}" height="${h}" fill="#000" opacity=".2"/><rect x="${x - 3}" y="${y - 2}" width="${w + 6}" height="${h * .26}" rx="2" fill="${mix(c, '#ffffff', .12)}"/><rect x="${x + w / 2 - 5}" y="${y - 2}" width="10" height="${h + 2}" fill="${r}"/>${bow(x + w / 2, y - 2, .42).replace(/url\(#bowG\)/g, r)}`).join('');
    let star = '';
    const P = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 13 : 31; P.push([200 + Math.cos(a) * r, 54 + Math.sin(a) * r]); }
    for (let k = 0; k < 10; k++) { const [x0, y0] = P[k], [x1, y1] = P[(k + 1) % 10]; star += `<path d="M200 54L${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}Z" fill="${k % 2 ? '#b8862f' : '#f6dc8f'}"/>`; }
    const rays = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * 6.283, L = k % 2 ? 46 : 70; return `M${f1(200 + Math.cos(a) * 36)} ${f1(54 + Math.sin(a) * 36)}L${f1(200 + Math.cos(a) * L)} ${f1(54 + Math.sin(a) * L)}`; }).join('');
    $('topper').innerHTML = `<circle class="tw" style="--d:.4s" cx="200" cy="54" r="90" fill="url(#starGlow)"/><path class="rays" d="${rays}" stroke="#ffe7a8" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>${star}<circle cx="200" cy="54" r="3" fill="#fff8e0"/>`;
  }
  const SLOTS = [[2, .1], [3, -.7], [3, .7], [1, -.6], [4, -.28], [4, .72], [2, -.66], [1, .6], [3, 0], [4, .22], [4, -.76], [5, -.56], [5, .56], [0, 0], [2, .72]].map(([i, u]) => {
    const [t, b, hw] = TIERS[i], f = i === 0 ? .62 : .74; return [200 + u * hw * f * .82, t + (b - t) * f];
  });
  function bauble(c, ch = "") {
    return `<line x1="0" y1="-40" x2="0" y2="-28" stroke="#d9a531" stroke-width="1.4"/><circle cx="0" cy="-31" r="3.4" fill="none" stroke="#d9a531" stroke-width="1.4"/>
      <rect x="-8" y="-29" width="16" height="9" rx="2" fill="url(#capG)"/>
      <circle class="ring" r="22" fill="${ball(c)}" stroke="rgba(255,255,255,.3)" stroke-width="1"/>
      <path d="M-21 3Q0 13 21 3" fill="none" stroke="#f6dc8f" stroke-width="1.8" stroke-dasharray="1 4" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="-8" cy="-9" rx="7" ry="4.2" fill="#fff" opacity=".55" transform="rotate(-35 -8 -9)"/>
      <text class="ini" y="7" text-anchor="middle">${ch}</text>`;
  }
  function hero(svg) {
    ensureDefs();
    const R = rnd(13);
    const stars = Array.from({ length: 34 }, (_, i) => `<circle ${i % 3 ? '' : `class="tw" style="--d:${f1(R() * 2)}s"`} cx="${f1(R() * 360)}" cy="${f1(R() * 230)}" r="${f1(.6 + R() * 1.3)}" fill="#fff8e6"/>`).join('');
    let lights = ''; const yAt = x => 128 + 34 * Math.sin(Math.PI * x / 360);
    let d = 'M-4 128'; for (let x = 0; x <= 364; x += 6) d += `L${x} ${f1(yAt(x))}`;
    ['#ffd98a', '#ffb3a8', '#fff3d1', '#ffd98a', '#b9f0d0'].forEach(() => 0);
    for (let x = 16, i = 0; x < 360; x += 26, i++) lights += bulb(x, yAt(x) + 6, ['#ffd98a', '#ffb3a8', '#fff3d1', '#ffc36b', '#b9f0d0'][i % 5], 2.6, (i % 6) * .3);
    const side = [[24, 330, 34], [70, 350, 26], [336, 332, 36], [292, 352, 24]].map(([x, b, s]) => pine(x, b, s, '#244d3d', '#f4f8f5')).join('');
    const far = Array.from({ length: 14 }, (_, i) => pine(10 + i * 26 + R() * 10, 290 - Math.sin(i * .6) * 6, 8 + R() * 6, '#3b6b57', '#dcebe4')).join('');
    svg.innerHTML = `<defs>
      <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3d33"/><stop offset=".6" stop-color="#2d5c4a"/><stop offset="1" stop-color="#6f9a80"/></linearGradient>
      <radialGradient id="hWarm" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
      <radialGradient id="hMoon"><stop offset="0" stop-color="#fff6dc" stop-opacity=".6"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs>
      <rect width="360" height="400" fill="url(#hSky)"/><rect width="360" height="400" fill="url(#hWarm)"/>
      ${stars}<circle cx="280" cy="78" r="60" fill="url(#hMoon)"/><circle cx="280" cy="78" r="20" fill="#fff6dc"/>
      <path d="${d}" fill="none" stroke="#183229" stroke-width="1.6"/>${lights}
      <path d="M-10 296C70 270 150 282 200 286S300 270 370 290V400H-10Z" fill="#a9c7bb" opacity=".8"/>${far}
      <path d="M-10 322C80 300 170 314 240 312S320 300 370 316V400H-10Z" fill="#dbe9e2"/>
      ${side}
      <path d="M-10 352C90 336 200 346 260 344S340 338 370 346V400H-10Z" fill="#fffdf9"/>
      <path d="M200 346C250 344 320 338 370 346V400H230Z" fill="#eef3ef"/>`;
  }
  return { hero, rnd, mix, PALETTE, garland, bokeh, scene, rope, seal, holly, tree, SLOTS, bauble, ball, ensureDefs };
})();
