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
    if (S.group.tree) { store = SheetStore(S.group.tree); tetStore = SheetTet(S.group.tree); }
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
  tetView().catch(() => {});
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
  m.querySelectorAll('.edit,.tet-on').forEach(n => n.remove());
  if (w.id && S.me && w.by === S.me.id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn wide edit'; b.style.marginTop = '18px'; b.textContent = 'Sửa lời này';
    b.onclick = () => { m.classList.add('hide'); startEdit(w); $('wishForm').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); };
    m.querySelector('.mcard').append(b);
  }
  m.classList.remove('hide'); m.scrollTop = 0; m.querySelector('.x').focus({ preventScroll: true });
}
$('modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) $('modal').classList.add('hide'); });

/* ---------- góc Tết: cây đào, cây quất, lì xì ---------- */
// Lời chúc Tết nằm ở trang "Lời chúc Tết" của cùng Google Sheet: đọc bằng GET ?tree=tet, gửi bằng POST có tree:"tet".
// Apps Script bản cũ trả về một mảng lời Noel. Khi gặp bản cũ, góc Tết không hiện lì xì và không gửi gì đi,
// để lời Noel không lẫn sang cây đào và lời Tết không rơi vào trang Noel.
const PLANTS = { dao: 'cây đào', quat: 'cây quất' };
const DOI = { r: ['Tân', 'niên', 'hạnh', 'phúc', 'bình', 'an', 'tiến'], l: ['Xuân', 'nhật', 'vinh', 'hoa', 'phú', 'quý', 'lai'] };
const ff = n => n.toFixed(1);
const bz = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
const LocalTet = {
  key: 'tet-wishes-v1', mem: [], local: true, ready: true,
  async list() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch { return this.mem; } },
  async save(w) { const id = w.id || Date.now(); let all = await this.list(); const i = w.id ? all.findIndex(x => x.by === w.by && x.id === w.id) : -1; if (i >= 0) all[i] = { ...w, id }; else all = all.concat({ ...w, id }); try { localStorage.setItem(this.key, JSON.stringify(all)); } catch { this.mem = all; } },
};
const SheetTet = url => ({
  ready: false,
  async list() {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'tree=tet');
    if (!r.ok) throw new Error('list');
    const o = await r.json();
    // Chỉ tin câu trả lời có tree:"tet". Một mảng trơn là Apps Script bản cũ.
    this.ready = !!o && !Array.isArray(o) && o.tree === 'tet' && Array.isArray(o.wishes);
    if (!this.ready) throw new Error('old');
    return o.wishes;
  },
  async save(w) {
    if (!this.ready) throw new Error('old');
    const r = await fetch(url, { method: 'POST', body: JSON.stringify({ ...w, tree: 'tet' }) });
    const o = await r.json();
    if (!o.ok || o.tree !== 'tet') throw new Error('save');
  },
});
let tetStore = LocalTet;
const TET_SAMPLES = [
  { by: 'mau1', name: 'Mẫu', plant: 'dao', text: 'Lời chúc Tết mẫu: năm mới chúc Linh an khang, vui vẻ, đi đâu cũng gặp người thương.' },
  { by: 'mau2', name: 'Mẫu', plant: 'quat', text: 'Một bao lì xì mẫu nữa trên cây quất: chúc cả năm tròn trịa, ngọt ngào như quả quất chín.' },
];

/* hình vẽ góc Tết */
const BLOS = `<g id="tetBlos"><g fill="#f7b6c6" stroke="#ec8fab" stroke-width=".6">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="3.7" ry="4.6" cy="-4.4" transform="rotate(${a})"/>`).join('')}</g><circle r="2" fill="#cf4870"/>${[0, 72, 144, 216, 288].map(a => `<circle r=".7" cy="-2.6" fill="#f5c64f" transform="rotate(${a + 36})"/>`).join('')}</g>` +
  `<g id="tetBlos2"><g fill="#f39ab3" stroke="#e07696" stroke-width=".6">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="3.5" ry="4.3" cy="-4.1" transform="rotate(${a})"/>`).join('')}</g><circle r="1.9" fill="#b8325a"/></g>`;
function banhChung(x, y, s) {
  const d = s * .3, e = s * .24, c = '#efe2b4';
  const lines = [1 / 3, 2 / 3].map(k => `<path d="M${ff(x + s * k)} ${ff(y)}v${ff(s)}M${ff(x)} ${ff(y + s * k)}h${ff(s)}M${ff(x + s * k)} ${ff(y)}l${ff(d)} ${ff(-e)}M${ff(x + d * k)} ${ff(y - e * k)}h${ff(s)}M${ff(x + s)} ${ff(y + s * k)}l${ff(d)} ${ff(-e)}"/>`).join('');
  return `<g><path d="M${ff(x)} ${ff(y)}h${ff(s)}l${ff(d)} ${ff(-e)}h${ff(-s)}z" fill="#6aa457"/><path d="M${ff(x + s)} ${ff(y)}l${ff(d)} ${ff(-e)}v${ff(s)}l${ff(-d)} ${ff(e)}z" fill="#2c5d2e"/><rect x="${ff(x)}" y="${ff(y)}" width="${ff(s)}" height="${ff(s)}" fill="#3f7c3b"/>` +
    `<g stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round">${lines}</g>` +
    `<rect x="${ff(x + s / 2 - s * .13)}" y="${ff(y + s / 2 - s * .13)}" width="${ff(s * .26)}" height="${ff(s * .26)}" transform="rotate(45 ${ff(x + s / 2)} ${ff(y + s / 2)})" fill="#d23a2f" stroke="#f2c95a" stroke-width="1"/></g>`;
}
// Cây đào, khung 300 x 440. Mỗi nhánh là một đường cong bậc ba: 4 điểm và độ dày.
// Chỗ treo lì xì nằm ở đầu nhánh, xếp so le để tên người gửi không che bao bên cạnh.
const DAO_B = [
  [[150, 388], [142, 346], [160, 300], [150, 256], 16],
  [[150, 256], [118, 240], [98, 222], [86, 204], 9], [[86, 204], [70, 186], [56, 168], [46, 150], 6], [[46, 150], [40, 140], [30, 128], [18, 120], 3],
  [[150, 256], [182, 240], [202, 222], [214, 204], 9], [[214, 204], [230, 186], [244, 168], [254, 150], 6], [[254, 150], [260, 140], [270, 128], [282, 120], 3],
  [[146, 304], [110, 292], [62, 274], [34, 262], 6], [[34, 262], [26, 258], [16, 252], [6, 248], 3],
  [[154, 300], [190, 290], [238, 274], [266, 262], 6], [[266, 262], [274, 258], [284, 252], [294, 248], 3],
  [[150, 256], [142, 212], [158, 180], [150, 150], 9], [[150, 150], [146, 120], [154, 80], [150, 46], 5], [[150, 46], [149, 36], [152, 26], [150, 14], 2],
  [[150, 166], [130, 146], [116, 122], [105, 98], 5], [[150, 156], [170, 136], [184, 120], [195, 98], 5],
  [[105, 98], [100, 86], [92, 76], [82, 64], 2.5], [[195, 98], [200, 86], [208, 76], [218, 64], 2.5],
  [[86, 204], [76, 214], [62, 220], [48, 218], 3], [[214, 204], [224, 214], [238, 220], [252, 218], 3],
  [[150, 206], [132, 196], [122, 182], [118, 168], 3], [[150, 196], [168, 188], [178, 176], [182, 164], 3],
];
const DAO_SLOTS = [[105, 98], [195, 98], [150, 150], [46, 150], [254, 150], [86, 204], [214, 204], [150, 46], [34, 262], [266, 262]];
const QUAT_SLOTS = [[115, 80], [205, 80], [160, 150], [60, 134], [260, 134], [105, 190], [215, 190], [160, 54], [62, 232], [258, 232]];
function daoArt(svg) {
  const R = ART.rnd(77);
  let s = `<defs>${BLOS}<linearGradient id="tetPot" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b8372f"/><stop offset="1" stop-color="#7c2023"/></linearGradient></defs>`;
  s += `<ellipse cx="150" cy="432" rx="124" ry="10" fill="rgba(155,44,53,.12)"/>`;
  s += DAO_B.map(([a, b, c, d, w]) => `<path d="M${a}C${b} ${c} ${d}" stroke="#5b3a2c" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join('');
  s += DAO_B.filter(b => b[4] > 5).map(([a, b, c, d, w]) => `<path d="M${a}C${b} ${c} ${d}" stroke="#80573f" stroke-width="${ff(w * .3)}" fill="none" stroke-linecap="round" transform="translate(-${ff(w * .2)} 0)"/>`).join('');
  let fl = '';
  DAO_B.forEach((b, k) => {
    if (k === 0) return;
    const len = Math.hypot(b[3][0] - b[0][0], b[3][1] - b[0][1]) * 1.15, n = Math.round(len / 6) + 3;
    for (let j = 0; j < n; j++) {
      const t = .1 + .9 * (j / Math.max(1, n - 1)), [x, y] = bz(b, t), sc = .8 + R() * .6;
      fl += `<use href="#tetBlos${R() < .35 ? '2' : ''}" transform="translate(${ff(x + (R() - .5) * 26)} ${ff(y + (R() - .5) * 22)}) rotate(${Math.round(R() * 72)}) scale(${ff(sc)})"/>`;
      if (R() < .35) fl += `<ellipse cx="${ff(x + (R() - .5) * 26)}" cy="${ff(y + (R() - .5) * 22)}" rx="2.2" ry="3" fill="#e2668b" transform="rotate(${Math.round(R() * 60 - 30)} ${ff(x)} ${ff(y)})"/>`;
    }
  });
  s += fl;
  s += `<path d="M104 378h92l-10 52h-72z" fill="url(#tetPot)"/><rect x="98" y="370" width="104" height="12" rx="6" fill="#d9a84f"/><path d="M106 396h88" stroke="#e9c06a" stroke-width="2"/><circle cx="150" cy="410" r="9" fill="none" stroke="#e9c06a" stroke-width="2"/>`;
  s += banhChung(214, 400, 30) + banhChung(248, 406, 24);
  s += `<g id="tetDaoL"></g>`;
  svg.innerHTML = s;
}
function quatArt(svg) {
  const R = ART.rnd(31);
  let s = `<defs><radialGradient id="tetFruit" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#f59a2a"/><stop offset="1" stop-color="#c8610f"/></radialGradient>` +
    `<linearGradient id="tetJar" x1="0" x2="1"><stop offset="0" stop-color="#e9e2d3"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#ddd3bf"/></linearGradient></defs>`;
  s += `<ellipse cx="160" cy="372" rx="132" ry="10" fill="rgba(155,44,53,.12)"/>`;
  s += `<path d="M160 304V262M160 284l-18-22M160 280l20-24" stroke="#5b3a2c" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  s += `<ellipse cx="160" cy="158" rx="124" ry="108" fill="#2b5e36"/>`;
  const inside = (x, y, k) => ((x - 160) / (124 * k)) ** 2 + ((y - 158) / (108 * k)) ** 2 <= 1;
  const greens = ['#2a5c35', '#2f6b3d', '#3e8048', '#4f9455', '#5ea562'];
  let lv = '';
  for (let n = 0; n < 230;) {
    const x = 30 + R() * 260, y = 44 + R() * 228; if (!inside(x, y, 1.03)) continue; n++;
    const up = 1 - (y - 50) / 220, c = greens[Math.min(4, Math.max(0, Math.floor(up * 3.2 + R() * 2)))];
    lv += `<ellipse cx="${ff(x)}" cy="${ff(y)}" rx="8" ry="3.8" fill="${c}" transform="rotate(${Math.round(R() * 180)} ${ff(x)} ${ff(y)})"/>`;
  }
  s += lv;
  let fr = '';
  for (let n = 0; n < 34;) {
    const x = 44 + R() * 232, y = 60 + R() * 200; if (!inside(x, y, .93)) continue; n++;
    const r = 6 + R() * 2.4;
    fr += `<circle cx="${ff(x)}" cy="${ff(y)}" r="${ff(r)}" fill="url(#tetFruit)"/><circle cx="${ff(x + .5)}" cy="${ff(y - r + 1)}" r="1.4" fill="#3e6b2f"/>`;
  }
  s += fr;
  s += `<path d="M102 300h116c4 30-6 58-34 66h-48c-28-8-38-36-34-66z" fill="url(#tetJar)"/><rect x="96" y="294" width="128" height="12" rx="6" fill="#3c62a8"/>` +
    `<path d="M108 322c10 8 20 8 26 0s16-8 26 0 20 8 26 0 16-8 26 0" stroke="#3c62a8" stroke-width="2.4" fill="none"/><path d="M118 350h84" stroke="#3c62a8" stroke-width="1.6"/><circle cx="160" cy="338" r="6" fill="none" stroke="#3c62a8" stroke-width="1.6"/>`;
  s += banhChung(30, 340, 30) + banhChung(66, 346, 24);
  s += `<g id="tetQuatL"></g>`;
  svg.innerHTML = s;
}
function lxBody(ini) {
  return `<rect x="-17" y="0" width="34" height="46" rx="5" fill="#d23a2f" stroke="#a8241f" stroke-width="1"/><rect x="-13.5" y="3.5" width="27" height="39" rx="3" fill="none" stroke="#f2c95a" stroke-width="1"/>` +
    `<path d="M-17 5l17 13 17-13" fill="none" stroke="#a8241f" stroke-width="1.4"/><circle cy="27" r="9" fill="#f6d27a" stroke="#e0a93c" stroke-width="1"/>` +
    `<text class="ini" y="31.2" text-anchor="middle">${ini}</text>`;
}
function envelope(w, plant, i, fresh) {
  const S0 = plant === 'dao' ? DAO_SLOTS : QUAT_SLOTS;
  const lap = Math.floor(i / S0.length), [sx, sy] = S0[i % S0.length];
  const x = sx + (lap ? [22, -22, 0, 22, -22][(lap - 1) % 5] : 0), y = sy + (lap ? [20, 20, -22, -20, -20][(lap - 1) % 5] : 0);
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'lx' + (fresh ? ' drop' : '')); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
  g.setAttribute('aria-label', `Lì xì của ${w.name}, trên ${PLANTS[plant]}`); g.setAttribute('transform', `translate(${ff(x)} ${ff(y)})`);
  g.dataset.y = y;
  // Nhãn ngắn là tên gọi (chữ cuối), tên đầy đủ hiện khi mở lì xì.
  const nm = (w.name || '?').trim().split(/\s+/).pop().slice(0, 10), lw = 16 + nm.length * 7.4;
  g.innerHTML = `<g class="sw" style="--d:${ff((i * .41) % 2)}s"><rect class="hit" x="-26" y="-2" width="52" height="92" fill="transparent"/><line y2="14" stroke="#c9944a" stroke-width="1.2"/><circle r="2" fill="#c9944a"/>` +
    `<g transform="translate(0 14)">${lxBody('')}</g><g class="lab"><rect x="${ff(-lw / 2)}" y="64" width="${ff(lw)}" height="21" rx="10.5"/><text y="79" text-anchor="middle"></text></g></g>`;
  g.querySelector('.ini').textContent = nm.charAt(0);
  g.querySelector('.lab text').textContent = nm;
  const openIt = () => tetModal(w, plant);
  g.addEventListener('click', openIt);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIt(); } });
  return g;
}

/* khung, câu đối, form */
const TET_CSS =
  '.tet{margin-top:44px;scroll-margin-top:24px}' +
  '.tet-jump{align-self:center;margin:12px auto 0;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid #f3d0c2;background:rgba(255,253,249,.92);color:#b8325a;font-weight:800;font-size:14px;box-shadow:var(--soft)}' +
  '.tet-jump svg{width:18px;height:18px}' +
  '.tet-box{position:relative;margin:18px -8px 0;padding:14px 6px 8px;border-radius:32px;overflow:hidden;background:radial-gradient(120% 60% at 50% 0%,#fff8f0,#fbe5d9 75%);border:1px solid #f3d6c6;box-shadow:var(--soft);display:grid;grid-template-columns:44px minmax(0,1fr) 44px;column-gap:4px;row-gap:6px}' +
  '.tet-box svg{display:block;width:100%;height:auto;overflow:visible}' +
  '.tet-plant{margin:0;position:relative;z-index:1}' +
  '.tet-plant figcaption{margin-top:-2px;text-align:center;font:700 26px/1.1 var(--script);color:#b8325a}' +
  '.tet-dao{grid-column:2;grid-row:1}.tet-quat{grid-column:1/-1;grid-row:2;padding:0 6px}' +
  '.doi{grid-row:1;align-self:start;position:relative;z-index:1;margin:10px 0 0;padding:14px 0;list-style:none;display:flex;flex-direction:column;align-items:center;gap:2px;border-radius:6px;background:linear-gradient(180deg,#d8433a,#b3261f);box-shadow:inset 0 0 0 2px #b3261f,inset 0 0 0 3px #f2c95a,0 6px 14px rgba(155,44,53,.22)}' +
  '.doi.l{grid-column:1}.doi.r{grid-column:3}' +
  '.doi::before,.doi::after{content:"";position:absolute;left:-5px;right:-5px;height:6px;border-radius:3px;background:#6b4330}.doi::before{top:-3px}.doi::after{bottom:-3px}' +
  '.doi li{font:700 16px/1.6 var(--script);color:#fbd97c;white-space:nowrap;text-shadow:0 1px 0 rgba(90,20,15,.35)}' +
  '.tet-petals{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}' +
  '.tet-petals i{position:absolute;top:-16px;left:var(--x);width:var(--s);height:calc(var(--s) * .8);border-radius:80% 0 80% 0;background:linear-gradient(135deg,#fbd0dc,#f08aa7);opacity:.85;animation:tetFall var(--t) linear var(--dl) infinite}' +
  '@keyframes tetFall{0%{top:-16px;transform:translateX(0) rotate(0)}100%{top:102%;transform:translateX(var(--dx)) rotate(560deg)}}' +
  '.lx{cursor:pointer;outline:none}.lx .sw{transform-box:fill-box;transform-origin:50% 0;animation:sway 3s ease-in-out infinite alternate;animation-delay:var(--d,0s)}' +
  '.lx.drop .sw{animation:drop 1s cubic-bezier(.3,1.5,.5,1) both}' +
  '.lx .ini,.tet-env .ini{font:700 12px var(--sans);fill:#b3261f}' +
  '.lx .lab rect{fill:#fffdf9;stroke:#f3d0c2}.lx .lab text{font:800 12.5px var(--sans);fill:#9b2c35}' +
  '.lx:focus-visible .lab rect{stroke:#e2b25f;stroke-width:3}' +
  '.tet-form .sprig svg{display:block;width:52px;height:auto;margin:0 auto}' +
  '.tet-pick{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 14px}' +
  '.tet-pick button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:18px;border:1.5px solid var(--line);background:#fff;font-weight:800;color:var(--ink)}' +
  '.tet-pick button svg{width:22px;height:22px;flex:none}' +
  '.tet-pick button[aria-pressed=true]{border-color:#e07696;background:#fff1f4;color:#b8325a;box-shadow:0 0 0 3px rgba(240,138,167,.25)}' +
  '.tet-btn{background:linear-gradient(180deg,#dd4b3f,#b3261f)}' +
  '.modal .tet-on{margin:2px 0 0;text-align:center;color:var(--muted);font-size:14px}' +
  '@media(prefers-reduced-motion:reduce){.tet-petals{display:none}.lx .sw{animation:none}}';
const ICON_BLOS = `<svg viewBox="-10 -10 20 20" aria-hidden="true"><g fill="#f7b6c6" stroke="#e07696" stroke-width=".8">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="3.8" ry="4.8" cy="-4.4" transform="rotate(${a})"/>`).join('')}</g><circle r="2.2" fill="#cf4870"/></svg>`;
const ICON_FRUIT = `<svg viewBox="-10 -10 20 20" aria-hidden="true"><ellipse cx="4" cy="-7" rx="4.5" ry="2.2" fill="#3e8048" transform="rotate(-25 4 -7)"/><circle r="7.5" cy="1.5" fill="#f59a2a"/><circle cx="-2.5" cy="-1.5" r="2" fill="#ffd27a"/></svg>`;
let tetBuilt = false, tetPlant = 'dao', tetEditing = null, tetOk = false;
function buildTet() {
  tetBuilt = true;
  document.head.append(Object.assign(document.createElement('style'), { textContent: TET_CSS }));
  const lede = document.querySelector('#v-tree .lede');
  const jump = document.createElement('button'); jump.type = 'button'; jump.className = 'tet-jump';
  jump.innerHTML = ICON_BLOS + '<span>Có góc Tết ở cuối trang</span>';
  jump.onclick = () => $('tet').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  lede.after(jump);
  const sec = document.createElement('section'); sec.className = 'tet'; sec.id = 'tet'; sec.setAttribute('aria-label', 'Góc Tết');
  const doi = side => `<ul class="doi ${side}" aria-label="${DOI[side].join(' ')}">${DOI[side].map(t => `<li>${t}</li>`).join('')}</ul>`;
  sec.innerHTML =
    `<h2 class="script">Chúc mừng năm mới</h2><p class="lede">Mỗi bao lì xì là một lời chúc Tết gửi ${C.from || 'Linh'}. Chạm vào để đọc.</p>` +
    `<div class="tet-box">${doi('l')}` +
    `<figure class="tet-plant tet-dao"><svg id="tetDao" viewBox="0 0 300 440" role="img" aria-label="Cây đào treo lì xì lời chúc"></svg><figcaption>Cây đào</figcaption></figure>` +
    `${doi('r')}<figure class="tet-plant tet-quat"><svg id="tetQuat" viewBox="0 0 320 380" role="img" aria-label="Cây quất treo lì xì lời chúc"></svg><figcaption>Cây quất</figcaption></figure>` +
    `<div class="tet-petals" aria-hidden="true"></div></div>` +
    `<form class="card wish-form tet-form" id="tetForm"><div class="sprig">${ICON_BLOS}</div>` +
    `<h3 class="script" id="tfTitle">Viết lời chúc Tết</h3><p class="hint">Lời chúc của bạn sẽ thành một bao lì xì mang tên bạn.</p>` +
    `<label class="hide" for="tetText">Lời chúc Tết</label><textarea id="tetText" maxlength="5000" placeholder="Năm mới mình chúc ${C.from || 'Linh'}..."></textarea>` +
    `<p class="hint">Treo lên cây nào?</p><div class="tet-pick" role="group" aria-label="Chọn cây">` +
    `<button type="button" data-plant="dao" aria-pressed="true">${ICON_BLOS}Cây đào</button><button type="button" data-plant="quat" aria-pressed="false">${ICON_FRUIT}Cây quất</button></div>` +
    `<button class="btn wide tet-btn" type="submit" id="tfBtn">Treo lì xì</button><p class="hint" id="tfNote"></p></form>`;
  $('wishForm').after(sec);
  daoArt($('tetDao')); quatArt($('tetQuat'));
  if (!reduce) {
    const R = ART.rnd(5);
    sec.querySelector('.tet-petals').innerHTML = Array.from({ length: 16 }, () =>
      `<i style="--x:${Math.round(R() * 96)}%;--s:${ff(7 + R() * 6)}px;--t:${ff(9 + R() * 8)}s;--dl:${ff(-R() * 16)}s;--dx:${Math.round((R() - .3) * 90)}px"></i>`).join('');
  }
  sec.querySelectorAll('.tet-pick button').forEach(b => b.addEventListener('click', () => pickPlant(b.dataset.plant)));
  $('tetForm').addEventListener('submit', sendTet);
}
function pickPlant(p) {
  tetPlant = PLANTS[p] ? p : 'dao';
  document.querySelectorAll('.tet-pick button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.plant === tetPlant)));
}
function newTet() { tetEditing = null; $('tfTitle').textContent = 'Viết lời chúc Tết'; $('tfBtn').textContent = 'Treo lì xì'; }
function editTet(w) {
  tetEditing = w; pickPlant(w.plant); $('tetText').value = w.text; $('tfNote').textContent = '';
  $('tfTitle').textContent = 'Sửa lời chúc Tết của bạn'; $('tfBtn').textContent = 'Cập nhật';
}
async function renderTet(fresh) {
  let list = [];
  tetOk = true;
  try { list = await tetStore.list(); }
  catch (e) { tetOk = false; $('tfNote').textContent = e.message === 'old' ? 'Góc Tết sắp mở, bạn quay lại sau một chút nhé.' : 'Chưa tải được lời chúc Tết, bạn thử lại sau nhé.'; }
  if (C.demo) list = TET_SAMPLES.concat(list);
  const per = { dao: 0, quat: 0 }, out = { dao: [], quat: [] };
  list.forEach(w => { const p = PLANTS[w.plant] ? w.plant : 'dao'; out[p].push(envelope(w, p, per[p]++, !!fresh && w.by === fresh.by && w.text === fresh.text)); });
  for (const [p, id] of [['dao', 'tetDaoL'], ['quat', 'tetQuatL']]) {
    const g = $(id); g.innerHTML = '';
    out[p].sort((a, b) => a.dataset.y - b.dataset.y).forEach(n => g.append(n));
  }
  $('tfBtn').disabled = !tetOk;
  if (tetOk) $('tfNote').textContent = tetStore.local ? 'Bản xem thử: lời chúc chỉ lưu trên máy này.' : '';
  return list;
}
async function tetView() {
  if (!tetBuilt) buildTet();
  try { await loadGroup(); } catch {}
  await renderTet();
}
async function sendTet(e) {
  e.preventDefault();
  if (!tetOk) { $('tfNote').textContent = 'Góc Tết chưa sẵn sàng, bạn thử lại sau nhé.'; return; }
  const text = $('tetText').value.trim();
  if (text.length < 2) { $('tfNote').textContent = 'Bạn viết vài chữ trước đã nha.'; return; }
  const btn = $('tfBtn'); btn.disabled = true;
  try {
    const w = { by: S.me.id, name: S.me.short, plant: tetPlant, text }, was = tetEditing;
    if (was?.id) w.id = was.id;
    await tetStore.save(w);
    $('tetText').value = ''; newTet();
    await renderTet(w);
    $('tfNote').textContent = was ? 'Đã cập nhật lời chúc Tết rồi nè!' : `Đã treo lì xì lên ${PLANTS[w.plant]} rồi nè! Bạn viết thêm lời nữa cũng được.`;
    $(w.plant === 'quat' ? 'tetQuat' : 'tetDao').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  } catch { $('tfNote').textContent = 'Chưa lưu được, bạn thử lại nhé.'; }
  finally { btn.disabled = !tetOk; }
}
function tetModal(w, plant) {
  const m = $('modal');
  m.querySelector('.card').style.setProperty('--c', '#b3261f');
  $('mBall').innerHTML = `<g class="tet-env" transform="translate(32 4) scale(1.45)">${lxBody('')}</g>`;
  $('mBall').querySelector('.ini').textContent = (w.name || '?').trim().split(/\s+/).pop().charAt(0);
  $('mFrom').textContent = `Từ ${w.name}`; $('mText').textContent = w.text;
  m.querySelectorAll('.edit,.tet-on').forEach(n => n.remove());
  const on = document.createElement('p'); on.className = 'tet-on'; on.textContent = `Lì xì trên ${PLANTS[plant]}`; $('mFrom').after(on);
  if (w.id && S.me && w.by === S.me.id && tetOk) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn wide edit'; b.style.marginTop = '18px'; b.textContent = 'Sửa lời này';
    b.onclick = () => { m.classList.add('hide'); editTet(w); $('tetForm').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); };
    m.querySelector('.mcard').append(b);
  }
  m.classList.remove('hide'); m.scrollTop = 0; m.querySelector('.x').focus({ preventScroll: true });
}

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
