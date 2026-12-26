{
const C = window.CARD || { friends: [], group: {} };
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const YEAR = 'Giáng sinh 2026';
const S = { me: null, wish: null, photoKey: null, groupKey: null, group: null, urls: new Map(), letters: {} };

/* ---------- mã hoá ---------- */
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const te = new TextEncoder(), td = new TextDecoder();
async function passKey(pw, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(salt), iterations: C.iter || 150000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}
const rawKey = b => crypto.subtle.importKey('raw', bytes(b), 'AES-GCM', false, ['decrypt']);
const open = (key, iv, ct) => crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
async function openJSON(key, o) { return JSON.parse(td.decode(await open(key, bytes(o.iv), bytes(o.ct)))); }
const packs = new Map();
function pack(file) {
  if (!packs.has(file)) {
    const p = fetch(file).then(r => { if (!r.ok) throw new Error(file); return r.text(); }).then(t => t.split('\n'));
    packs.set(file, p); p.catch(() => packs.delete(file));
  }
  return packs.get(file);
}
async function photo(src, key) {
  if (S.urls.has(src)) return S.urls.get(src);
  const p = (async () => {
    const [file, at] = src.split('#');
    const text = at === undefined ? (await (await fetch(file)).text()) : (await pack(file))[+at];
    const buf = bytes(text.trim());
    const pt = await open(key, buf.subarray(0, 12), buf.subarray(12));
    return URL.createObjectURL(new Blob([pt], { type: 'image/jpeg' }));
  })();
  S.urls.set(src, p);
  p.catch(() => S.urls.delete(src));
  return p;
}
function fill(ph, src, key, alt) {
  if (ph.dataset.on) return;
  ph.dataset.on = 1;
  photo(src, key).then(url => {
    const img = new Image();
    img.alt = alt || '';
    img.onload = () => ph.classList.add('ready');
    img.src = url;
    ph.append(img);
  }).catch(() => { ph.dataset.on = ''; });
}

/* ---------- hình vẽ ---------- */
const rnd = ART.rnd;
function garlands() {
  const W = Math.max(320, document.documentElement.clientWidth);
  const svg = ART.garland(W);
  document.querySelectorAll('[data-garland]').forEach(el => { el.innerHTML = svg; });
}
function art() {
  ART.ensureDefs();
  ART.hero($('hero'));
  ART.bokeh($('bokeh'));
  const h = ART.holly(); document.querySelectorAll('[data-holly]').forEach(el => { el.innerHTML = h; });
  garlands();
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { garlands(); if (S.group) rope(); }, 200); });
}

/* ---------- tuyết: ba lớp xa, giữa, gần ---------- */
function snow() {
  if (reduce) return;
  const cv = $('snow'), ctx = cv.getContext('2d');
  let W, H, flakes = [], soft;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(110, Math.round(W * H / 9000));
    flakes = Array.from({ length: n }, (_, i) => {
      const z = i % 10 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      return { x: Math.random() * W, y: Math.random() * H, z, r: [.7 + Math.random() * .9, 1.6 + Math.random() * 1.4, 4 + Math.random() * 3][z], v: [.25, .55, 1.1][z] * (.7 + Math.random() * .6), p: Math.random() * 6.28 };
    });
  };
  size(); addEventListener('resize', size);
  const tick = t => {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v; f.x += Math.sin(t / 1800 + f.p) * (.2 + f.z * .25);
      if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
      if (f.z === 2) {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(214,228,232,.55)'); g.addColorStop(1, 'rgba(214,228,232,0)');
        ctx.fillStyle = g;
      } else ctx.fillStyle = f.z ? 'rgba(196,214,222,.85)' : 'rgba(205,220,226,.6)';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- chuyển màn ---------- */
const views = ['intro', 'who', 'me', 'group', 'tree'];
function show(name) {
  if (!S.me && ['me', 'group', 'tree'].includes(name)) name = 'who';
  views.forEach(v => $('v-' + v).classList.toggle('on', v === name));
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.go === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0);
  if (name === 'group') groupView();
  if (name === 'tree') treeView();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) show(b.dataset.go);
});

/* ---------- mở quà ---------- */
function openGift() {
  const g = $('gift');
  if (g.classList.contains('open')) return;
  $('burst').innerHTML = Array.from({ length: 14 }, (_, i) => {
    const a = i / 14 * 6.283, d = 90 + (i % 3) * 30;
    return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 40).toFixed(0)}px;animation-delay:${(i % 4) * 40}ms"></i>`;
  }).join('');
  g.classList.add('open');
  setTimeout(() => show('who'), reduce ? 50 : 1100);
}
$('gift').addEventListener('click', openGift);
$('openGift').addEventListener('click', openGift);

/* ---------- chọn tên + mật khẩu ---------- */
let picked = null;
const colorOf = f => /^#[0-9a-f]{6}$/i.test(f.color || '') ? f.color : '#c4414a';
function tags() {
  $('tags').innerHTML = C.friends.map((f, i) =>
    `<li><button class="name" style="--c:${colorOf(f)}"><span class="ava"></span><span class="t"><b></b><small></small></span><svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></li>`).join('');
  $('tags').querySelectorAll('.name').forEach((b, i) => {
    b.querySelector('.ava').textContent = C.friends[i].short.charAt(0);
    b.querySelector('b').textContent = C.friends[i].short;
    b.querySelector('small').textContent = C.friends[i].name;
    b.addEventListener('click', () => sheet(C.friends[i]));
  });
  if (C.demo && C.demoPassword) $('demoNote').textContent = `Bản xem thử, mật khẩu mẫu: ${C.demoPassword}`;
}
function sheet(f) {
  picked = f;
  $('sheetTitle').textContent = f ? `Chào ${f.short}!` : '';
  if (f) { $('sheetAva').textContent = f.short.charAt(0); $('sheetAva').style.setProperty('--c', colorOf(f)); }
  $('pw').value = ''; $('pwErr').textContent = '';
  $('sheet').classList.toggle('on', !!f); $('scrim').classList.toggle('on', !!f);
  if (f) setTimeout(() => $('pw').focus(), 320);
}
$('pwBack').addEventListener('click', () => sheet(null));
$('scrim').addEventListener('click', () => sheet(null));
$('pwForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = picked, pw = $('pw').value.trim();
  if (!f || !pw) { $('pwErr').textContent = 'Bạn nhập mật khẩu trước nha.'; return; }
  if (!window.crypto?.subtle) { $('pwErr').textContent = 'Trình duyệt này chưa mở được thiệp. Bạn thử mở bằng Chrome hoặc Safari nhé.'; return; }
  const btn = $('pwBtn'); btn.disabled = true; btn.textContent = 'Đang mở khoá…';
  try {
    const data = await openJSON(await passKey(pw, f.salt), f);
    S.me = f; S.wish = data.wish;
    [S.photoKey, S.groupKey] = await Promise.all([rawKey(data.photoKey), rawKey(data.groupKey)]);
    sheet(null);
    $('tabs').classList.remove('hide');
    meView();
    show('me');
    S.wish.forEach(b => (b.imgs || []).slice(0, 1).forEach(im => { const f = im.src.split('#'); if (f[1] !== undefined) pack(f[0]).catch(() => {}); }));
    loadGroup().catch(() => {});
  } catch {
    $('pwErr').textContent = 'Mật khẩu chưa đúng rồi, thử lại nha.';
    const fld = $('pwField'); fld.classList.remove('shake'); void fld.offsetWidth; fld.classList.add('shake');
  } finally { btn.disabled = false; btn.textContent = 'Mở thiệp'; }
});

/* ---------- lá thư hiện dần ---------- */
function words(parent, text, start) {
  let i = start;
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) { parent.append(part); continue; }
    const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part; parent.append(s);
  }
  return i;
}
function letter(el, blocks, { to, key, sign, more, all, wrap, count, onEnd }) {
  el.innerHTML = '';
  const sprig = document.createElement('div'); sprig.className = 'sprig'; sprig.innerHTML = ART.holly(); el.append(sprig);
  const head = document.createElement('p'); head.className = 'to';
  head.textContent = YEAR;
  el.append(head);
  const units = [];
  let tilt = 0;
  for (const b of blocks) {
    let n;
    if (b.t === 'h') { n = document.createElement('h3'); words(n, b.text, 0); }
    else if (b.t === 'p') {
      n = document.createElement('p'); let i = 0;
      if (!el.querySelector('p')) n.classList.add('first');
      for (const [txt, m] of b.runs) { const host = m ? document.createElement(m === 'b' ? 'strong' : 'mark') : n; i = words(host, txt, i); if (m) n.append(host); }
    } else if (b.t === 'img') {
      n = document.createElement('figure'); n.className = 'pola';
      const imgs = b.imgs || [b];
      if (imgs.length > 1) n.classList.add('duo');
      const row = document.createElement('div'); row.className = 'pics'; n.append(row);
      for (const im of imgs) { const ph = document.createElement('div'); ph.className = 'ph'; ph.style.aspectRatio = `${im.w}/${im.h}`; ph.style.flex = `${(im.w / im.h).toFixed(3)} 1 0`; ph.dataset.src = im.src; row.append(ph); }
      if (b.cap) { const fc = document.createElement('figcaption'); fc.textContent = b.cap; n.append(fc); }
    } else continue;
    n.classList.add('blk', 'hid'); el.append(n); units.push(n);
  }
  if (sign) {
    const s = document.createElement('p'); s.className = 'sign blk hid';
    s.textContent = sign; const sm = document.createElement('small'); sm.textContent = YEAR; s.append(sm);
    el.append(s); units.push(s);
  }
  let idx = 0, timer = 0, cur = null;
  const finish = () => { clearTimeout(timer); timer = 0; cur?.classList.add('done'); };
  const reveal = (n, quick) => {
    n.classList.remove('hid');
    n.querySelectorAll('.ph').forEach(ph => fill(ph, ph.dataset.src, key));
    if (quick || reduce) { n.classList.add('done'); return; }
    cur = n;
    const count = n.querySelectorAll('.w').length;
    timer = setTimeout(finish, Math.min(count * 24 + 600, 7000));
  };
  const end = () => { wrap.classList.add('hide'); onEnd && onEnd(); };
  const tally = () => { count.textContent = idx < units.length ? `Đã đọc ${idx} / ${units.length}` : ''; };
  const next = () => {
    if (timer) { finish(); return; }
    if (idx >= units.length) return end();
    const n = units[idx++];
    reveal(n);
    if (n.tagName === 'H3' && idx < units.length) { cur.classList.add('done'); reveal(units[idx++]); }
    if (idx > 2) n.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    tally();
    if (idx >= units.length) setTimeout(end, 400);
  };
  const showAll = () => { finish(); while (idx < units.length) reveal(units[idx++], true); end(); };
  wrap.classList.remove('hide');
  more.onclick = next; all.onclick = showAll;
  el.onclick = e => { if (!e.target.closest('figure')) next(); };
  return { next, showAll };
}

/* ---------- thiệp riêng ---------- */
function meView() {
  const f = S.me, env = $('envelope');
  env.classList.remove('open'); $('stage').classList.remove('hide'); $('meHi').textContent = `Chào ${f.short}`;
  $('seal').innerHTML = ART.seal(); $('seal').querySelector('text').textContent = f.short.charAt(0);
  $('letter').classList.add('hide'); $('endMe').classList.add('hide'); $('nextMe').classList.add('hide');
  env.onclick = () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    setTimeout(() => {
      $('stage').classList.add('hide'); $('letter').classList.remove('hide');
      S.letters.me = letter($('letter'), S.wish, { to: f.short, key: S.photoKey, sign: `Thương, ${C.from || ''}`.trim(), more: $('moreMe'), all: $('allMe'), wrap: $('nextMe'), count: $('cntMe'),
        onEnd: () => $('endMe').classList.remove('hide') });
      S.letters.me.next();
    }, reduce ? 0 : 1300);
  };
}

/* ---------- thiệp chung ---------- */
async function loadGroup() {
  if (!S.group) {
    S.group = await openJSON(S.groupKey, C.group);
    if (S.group.tree) store = SheetStore(S.group.tree);
  }
  return S.group;
}
async function groupView() {
  if (S.letters.g) return;
  $('gLetter').innerHTML = '<div class="wait"><div class="spin"></div>Đang mở thiệp cả nhóm…</div>';
  try { await loadGroup(); }
  catch { $('gLetter').textContent = 'Chưa mở được thiệp chung, bạn tải lại trang thử nhé.'; return; }
  S.letters.g = letter($('gLetter'), S.group.wish, { to: 'cả nhóm', key: S.groupKey, sign: `Thương cả nhà, ${C.from || ''}`.trim(), more: $('moreG'), all: $('allG'), wrap: $('nextG'), count: $('cntG'),
    onEnd: () => { $('gallery').classList.remove('hide'); rope(); } });
  S.letters.g.next();
  gallery();
}
function rope() { const el = $('rope'); el.innerHTML = ART.rope(Math.round(el.clientWidth || innerWidth)); }
let io;
function gallery() {
  const ps = S.group.photos || [];
  $('gCount').textContent = `${ps.length} tấm ảnh, chạm vào để xem lớn`;
  $('wall').innerHTML = ps.map((p, i) => `<button data-i="${i}" aria-label="Ảnh ${i + 1}"><div class="ph" style="aspect-ratio:${+p.w}/${+p.h}"></div><span class="cap"></span></button>`).join('');
  $('wall').querySelectorAll('.cap').forEach((c, i) => { c.textContent = ps[i].cap || ''; if (!ps[i].cap) c.remove(); });
  // hai cột, ảnh lần lượt vào cột đang thấp hơn, để đọc theo thứ tự từ trên xuống
  const cols = [document.createElement('div'), document.createElement('div')], hgt = [0, 0];
  [...$('wall').children].forEach((b, i) => { const c = hgt[0] <= hgt[1] ? 0 : 1; cols[c].append(b); hgt[c] += ps[i].h / ps[i].w + (ps[i].cap ? .22 : .05); });
  cols.forEach(c => { c.className = 'col'; $('wall').append(c); });
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const i = +e.target.dataset.i, p = ps[i];
    fill(e.target.firstChild, p.thumb || p.src, S.groupKey, `Ảnh ${i + 1}`);
    io.unobserve(e.target);
  }), { rootMargin: '400px 0px' });
  $('wall').querySelectorAll('button').forEach(b => { io.observe(b); b.addEventListener('click', () => lb(+b.dataset.i)); });
}

/* ---------- xem ảnh lớn ---------- */
let lbBuilt = false, lbT = 0;
function lbLoad(i) {
  const ps = S.group.photos;
  for (const k of [i, i - 1, i + 1]) {
    const s = $('lbTrack').children[k]; if (!s || s.dataset.on) continue;
    s.dataset.on = 1;
    photo(ps[k].src, S.groupKey).then(u => { const im = new Image(); im.alt = `Ảnh ${k + 1}`; im.src = u; s.prepend(im); });
    if (ps[k].full_cap) { const c = document.createElement('p'); c.className = 'lb-cap'; c.textContent = ps[k].full_cap; s.append(c); }
  }
  $('lbCount').textContent = `${i + 1} / ${ps.length}`;
}
const lbCur = () => Math.round($('lbTrack').scrollLeft / $('lbTrack').clientWidth);
const lbGo = i => { const s = $('lbTrack').children[i]; if (s) s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); };
function lb(i) {
  if (!lbBuilt) { $('lbTrack').innerHTML = S.group.photos.map(() => '<div class="lb-slide"></div>').join(''); lbBuilt = true; }
  $('lb').classList.remove('hide');
  requestAnimationFrame(() => { $('lbTrack').scrollLeft = i * $('lbTrack').clientWidth; lbLoad(i); });
}
$('lbTrack').addEventListener('scroll', () => { clearTimeout(lbT); lbT = setTimeout(() => lbLoad(lbCur()), 120); });
$('lbClose').addEventListener('click', () => $('lb').classList.add('hide'));
$('lbPrev').addEventListener('click', () => lbGo(lbCur() - 1));
$('lbNext').addEventListener('click', () => lbGo(lbCur() + 1));

/* ---------- cây thông ---------- */
// Lời chúc dài tới 5000 chữ; khung đọc hiện trọn lời, dài quá màn hình thì cuộn cả khung.
$('wishText').maxLength = 5000;
document.head.append(Object.assign(document.createElement('style'), { textContent:
  '.modal{display:block;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:56px 20px calc(28px + env(safe-area-inset-bottom))}' +
  '.modal .scrim{z-index:0}.modal .mcard{z-index:1;margin:0 auto}.modal .txt{max-height:none;overflow:visible;overflow-wrap:anywhere}.modal .x{position:sticky;float:right;top:0;right:0;margin:-34px -10px 0 0;z-index:2}' }));
const LocalStore = {
  key: 'xmas-tree-wishes-v1', mem: [], local: true,
  async list() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch { return this.mem; } },
  async save(w) { const id = w.id || Date.now(); let all = await this.list(); const i = all.findIndex(x => x.by === w.by && x.id === w.id); if (i >= 0) all[i] = { ...w, id }; else all = all.concat({ ...w, id }); try { localStorage.setItem(this.key, JSON.stringify(all)); } catch { this.mem = all; } },
};
// Kho online: Google Sheet + Apps Script (tools/tree-sheet.gs). Đường link nằm trong phần thiệp chung đã mã hoá,
// nên chỉ người có mật khẩu mới biết. Bật bằng "treeStoreUrl" trong content/friends.json.
const SheetStore = url => ({
  async list() { const r = await fetch(url); if (!r.ok) throw new Error('list'); const a = await r.json(); return Array.isArray(a) ? a : []; },
  async save(w) { const r = await fetch(url, { method: 'POST', body: JSON.stringify(w) }); const o = await r.json(); if (!o.ok) throw new Error('save'); },
});
let store = LocalStore;
const SAMPLES = [
  { by: 'mau1', name: 'Mẫu', color: '#e2a94f', text: 'Đây là lời chúc mẫu để bạn xem quả châu trông thế nào. Khi các bạn viết thật, quả châu sẽ mang tên người viết.' },
  { by: 'mau2', name: 'Mẫu', color: '#4a7cc0', text: 'Một lời chúc mẫu nữa: chúc Linh Giáng sinh thật ấm áp và năm mới nhiều niềm vui!' },
];
const PALETTE = ART.PALETTE;
let color = null, treeDrawn = false, editing = null, sheetOld = false;
function ornament(w, i, fresh) {
  // Hết 15 chỗ thì vòng lại, lệch sang một chút để không che quả cũ.
  const lap = Math.floor(i / ART.SLOTS.length), [sx, sy] = ART.SLOTS[i % ART.SLOTS.length];
  const x = sx + (lap ? [17, -17, 0, 17, -17][(lap - 1) % 5] : 0), y = sy + (lap ? [17, 17, -19, -17, -17][(lap - 1) % 5] : 0);
  const c = PALETTE.includes(w.color) ? w.color : PALETTE[0];
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'orn' + (fresh ? ' drop' : '')); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
  g.setAttribute('aria-label', `Lời chúc của ${w.name}`); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.25)`);
  const nm = (w.name || '').slice(0, 14), lw = 18 + nm.length * 7.6;
  g.innerHTML = `<g class="ball" style="--d:${(i * .37) % 2}s">${ART.bauble(c)}</g><g class="lab"><rect x="${(-lw / 2).toFixed(1)}" y="27" width="${lw.toFixed(1)}" height="21" rx="10.5"/><text y="42" text-anchor="middle"></text></g>`;
  g.querySelector('.ini').textContent = (w.name || '?').charAt(0);
  g.querySelector('.lab text').textContent = nm;
  const openIt = () => wishModal(w, c);
  g.addEventListener('click', openIt);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIt(); } });
  return g;
}
async function renderOrns(fresh) {
  let list = [];
  try { list = await store.list(); } catch { $('wfNote').textContent = 'Chưa tải được lời chúc, bạn thử lại sau nhé.'; }
  // Apps Script bản cũ (không trả id) chỉ giữ một lời mỗi người, nên khi đó form giữ kiểu sửa lời cũ.
  sheetOld = !store.local && list.some(w => w.id === undefined);
  if (C.demo) list = SAMPLES.concat(list);
  const o = $('orns'); o.innerHTML = '';
  list.forEach((w, i) => o.append(ornament(w, i, !!fresh && w.by === fresh.by && w.text === fresh.text)));
  return list;
}
function swatches() {
  const box = $('swatches');
  box.querySelectorAll('button').forEach(b => b.remove());
  PALETTE.forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.style.setProperty('--c2', ART.mix(c, '#000000', .5));
    b.setAttribute('aria-label', 'Chọn màu'); b.setAttribute('aria-pressed', String(c === color));
    b.onclick = () => { color = c; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
    box.append(b);
  });
}
function newWish(again) {
  editing = null; swatches();
  $('wfTitle').textContent = again ? 'Treo thêm một lời chúc' : `Viết lời chúc cho ${C.from || 'Linh'}`;
  $('wfBtn').textContent = 'Treo lên cây';
}
function startEdit(w) {
  editing = w; color = PALETTE.includes(w.color) ? w.color : PALETTE[0]; swatches();
  $('wishText').value = w.text; $('wfNote').textContent = '';
  $('wfTitle').textContent = 'Sửa lời chúc của bạn'; $('wfBtn').textContent = 'Cập nhật';
}
async function treeView() {
  if (!treeDrawn) { ART.tree($('tree')); treeDrawn = true; }
  try { await loadGroup(); } catch {}
  const list = await renderOrns();
  const old = sheetOld && list.find(w => w.by === S.me.id);
  if (old) { if (!$('wishText').value) startEdit(old); }
  else if (!editing) { color = color || (PALETTE.includes(S.me.color) ? S.me.color : PALETTE[0]); newWish(list.some(w => w.by === S.me.id)); }
  $('wfNote').textContent = store.local ? 'Bản xem thử: lời chúc chỉ lưu trên máy này.' : '';
}
$('wishForm').addEventListener('submit', async e => {
  e.preventDefault();
  const text = $('wishText').value.trim();
  if (text.length < 2) { $('wfNote').textContent = 'Bạn viết vài chữ trước đã nha.'; return; }
  const btn = $('wfBtn'); btn.disabled = true;
  try {
    const w = { by: S.me.id, name: S.me.short, color, text, at: new Date().toString() }, was = editing;
    if (was?.id) w.id = was.id;
    await store.save(w);
    $('wishText').value = ''; editing = null;
    const list = await renderOrns(w);
    const old = sheetOld && list.find(x => x.by === S.me.id);
    if (old) startEdit(old); else newWish(true);
    $('wfNote').textContent = was ? 'Đã cập nhật lời chúc rồi nè!' : 'Đã treo lên cây rồi nè! Bạn viết thêm lời nữa cũng được.';
    $('tree').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  } catch { $('wfNote').textContent = 'Chưa lưu được, bạn thử lại nhé.'; }
  finally { btn.disabled = false; }
});
function wishModal(w, c) {
  const m = $('modal');
  m.querySelector('.card').style.setProperty('--c', ART.mix(c, '#000000', .15));
  $('mBall').innerHTML = `<g transform="translate(32 44)">${ART.bauble(c)}</g>`; $('mBall').querySelector('.ini').textContent = (w.name || '?').charAt(0);
  $('mFrom').textContent = `Từ ${w.name}`; $('mText').textContent = w.text;
  m.querySelector('.edit')?.remove();
  if (w.id && S.me && w.by === S.me.id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn wide edit'; b.style.marginTop = '18px'; b.textContent = 'Sửa lời này';
    b.onclick = () => { m.classList.add('hide'); startEdit(w); $('wishForm').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); };
    m.querySelector('.mcard').append(b);
  }
  m.classList.remove('hide'); m.scrollTop = 0; m.querySelector('.x').focus({ preventScroll: true });
}
$('modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) $('modal').classList.add('hide'); });

/* ---------- phím tắt ---------- */
addEventListener('keydown', e => {
  if (e.key === 'Escape') { $('modal').classList.add('hide'); $('lb').classList.add('hide'); if (picked) sheet(null); }
  if (!$('lb').classList.contains('hide')) {
    if (e.key === 'ArrowRight') lbGo(lbCur() + 1);
    if (e.key === 'ArrowLeft') lbGo(lbCur() - 1);
  }
});

/* ---------- nhạc nền ---------- */
// Giai điệu dân gian "We Wish You a Merry Christmas" (phạm vi công cộng), chơi như hộp nhạc.
const N = { C4: 261.63, D4: 293.66, E4: 329.63, 'F#4': 369.99, G4: 392, A4: 440, B4: 493.88, C5: 523.25 };
const SONG = 'D4 1|G4 1|G4 .5|A4 .5|G4 .5|F#4 .5|E4 1|C4 1|E4 1|A4 1|A4 .5|B4 .5|A4 .5|G4 .5|F#4 1|D4 1|D4 1|B4 1|B4 .5|C5 .5|B4 .5|A4 .5|G4 1|E4 1|D4 .5|D4 .5|E4 1|A4 1|F#4 1|G4 3|- 2'
  .split('|').map(s => s.split(' ')).map(([n, d]) => [N[n] || 0, +d]);
let actx = null, audio = null, playing = false, loopT = 0;
function chime(f, t, dur) {
  for (const [mul, vol] of [[1, .16], [2, .05], [3, .02]]) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = f * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(dur, .6) + .8);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 1.6);
  }
}
function playLoop() {
  if (!playing) return;
  const beat = .42; let t = actx.currentTime + .1;
  for (const [f, d] of SONG) { if (f) chime(f, t, d * beat); t += d * beat; }
  loopT = setTimeout(playLoop, (t - actx.currentTime - .1) * 1000);
}
$('music').addEventListener('click', async () => {
  const b = $('music');
  try {
    if (C.music) {
      audio = audio || Object.assign(new Audio(C.music), { loop: true, volume: .6 });
      playing ? audio.pause() : await audio.play();
    } else {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (!playing) { await actx.resume(); playing = true; playLoop(); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Tắt nhạc nền'); return; }
      clearTimeout(loopT); await actx.close(); actx = null;
    }
    playing = !playing;
    b.setAttribute('aria-pressed', String(playing)); b.setAttribute('aria-label', playing ? 'Tắt nhạc nền' : 'Bật nhạc nền');
  } catch { b.setAttribute('aria-pressed', 'false'); playing = false; }
});

/* ---------- khởi động ---------- */
art(); snow(); tags();
}
