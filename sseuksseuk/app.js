// 쓱쓱 영어 미술관 — 앱 본체
(function () {
'use strict';
const { THEMES, DRAWINGS, LEVELS, ADJECTIVES, FRAMES, DIFFS } = window.SSK_DATA;
const KEY = 'sseuksseuk-v1';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const byId = (id) => DRAWINGS.find((d) => d.id === id);
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (t = new Date()) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 아이콘과 캐릭터 ---------- */
const IC = {
  speaker: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  undo: '<svg class="ic" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  eraser: '<svg class="ic" viewBox="0 0 24 24"><path d="m15 4 5 5-10 10H5l-2-2z"/><path d="m9 10 5 5M12 19h9"/></svg>',
  pen: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="m14 7 3 3"/></svg>',
  mix: '<svg class="ic" viewBox="0 0 24 24"><circle cx="9" cy="10" r="6"/><circle cx="15" cy="14" r="6"/></svg>',
  cover: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="11" height="11" rx="2"/><rect x="10" y="10" width="11" height="11" rx="2" fill="currentColor"/></svg>',
  brush: '<svg class="ic" viewBox="0 0 24 24"><path d="M14 4l6 6-7 7-6-6z"/><path d="M7 11c-3 1-3 4-4 8 4-1 7-1 8-4"/></svg>',
  trash: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  eye: '<svg class="ic" viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  gear: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
  mic: '<svg class="ic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  stop: '<svg class="ic" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  play: '<svg class="ic" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  home: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 11 12 3l9 8M5 9v11h14V9"/></svg>'
};
const STAR = (on) => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#ffc21f' : '#e4def5'}" stroke="${on ? '#e09a00' : '#cfc6ea'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
function catSVG(mood) {
  const eyes = mood === 'happy'
    ? '<path d="M44 60q5-6 10 0M66 60q5-6 10 0" stroke="#2d2440" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<circle cx="49" cy="60" r="5" fill="#2d2440"/><circle cx="71" cy="60" r="5" fill="#2d2440"/><circle cx="51" cy="58" r="1.6" fill="#fff"/><circle cx="73" cy="58" r="1.6" fill="#fff"/>';
  return `<svg class="cat" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M86 96 Q114 92 108 58" stroke="#2d2440" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M108 58 q-10-16 2-30 q12 14-2 30z" fill="#ff5d8f" stroke="#2d2440" stroke-width="3"/>
    <path d="M30 52 L34 22 L52 36z M90 52 L86 22 L68 36z" fill="#fff" stroke="#2d2440" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="60" cy="66" r="36" fill="#fff" stroke="#2d2440" stroke-width="4"/>
    <path d="M30 40 q30-26 62 -2 q-30 6-62 2z" fill="#ff5d8f" stroke="#2d2440" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="62" cy="22" r="4" fill="#2d2440"/>
    ${eyes}
    <circle cx="40" cy="74" r="6" fill="#ffc1d4"/><circle cx="80" cy="74" r="6" fill="#ffc1d4"/>
    <path d="M54 74 l6 5 6-5" fill="#ff8fb0" stroke="#2d2440" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 82 q5 6 10 0 q5 6 10 0" stroke="#2d2440" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}
function picSVG(d, cls = 'pic') {
  return `<svg class="${cls}" viewBox="0 0 ${d.w || 400} ${d.h || 400}" aria-label="${esc(d.word)}"><g fill="none" stroke="#3a3157" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${d.strokes.map((s) => `<path d="${s.d}"/>`).join('')}</g></svg>`;
}

/* ---------- 저장 (진행 기록은 localStorage, 작품은 IndexedDB) ---------- */
const DEFAULT = () => ({ v: 1, name: '', drops: 0, settings: { lenient: 'easy', dailyLimit: 0, rate: 'normal', sfx: true, penOnly: false, mix: true }, prog: {}, daily: {}, unlock: {} });
let S = DEFAULT();
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); S = Object.assign(DEFAULT(), o); S.settings = Object.assign(DEFAULT().settings, o.settings || {}); } } catch (err) { /* 저장소 없음 */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (err) { /* 무시 */ } }
function prog(id) { if (!S.prog[id]) S.prog[id] = { stars: [0, 0, 0, 0], score: [0, 0, 0, 0], fails: [0, 0, 0, 0], plays: 0 }; return S.prog[id]; }
function today() { const k = dayKey(); if (!S.daily[k]) S.daily[k] = { count: 0, pick: false }; return S.daily[k]; }
function maxLevel(id) {
  const p = prog(id); let n = 1;
  while (n < 4 && p.stars[n - 1] >= 2) n++;
  return Math.max(n, S.unlock[id] || 1);
}
function todayPick() { const k = dayKey(); let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return DRAWINGS[h % DRAWINGS.length]; }
function limitReached() { return S.settings.dailyLimit > 0 && today().count >= S.settings.dailyLimit; }
const childName = () => S.name || '친구';

const Art = (() => {
  let db = null; const mem = new Map(); let ok = false;
  const ready = new Promise((res) => {
    try {
      const rq = indexedDB.open('sseuksseuk', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('art', { keyPath: 'id' });
      rq.onsuccess = () => { db = rq.result; ok = true; res(); };
      rq.onerror = () => res();
    } catch (err) { res(); }
  });
  const tx = (mode, fn) => new Promise((res, rej) => { const t = db.transaction('art', mode); const r = fn(t.objectStore('art')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); });
  return {
    get persistent() { return ok; },
    async all() { await ready; if (!ok) return [...mem.values()]; const list = await tx('readonly', (st) => st.getAll()); return list || []; },
    async put(a) { await ready; if (!ok) { mem.set(a.id, a); return; } try { await tx('readwrite', (st) => st.put(a)); } catch (err) { ok = false; mem.set(a.id, a); } },
    async del(id) { await ready; if (!ok) { mem.delete(id); return; } await tx('readwrite', (st) => st.delete(id)); }
  };
})();

/* ---------- 소리 ---------- */
let voice = null;
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    voice = vs.find((v) => /en[-_]US/i.test(v.lang) && /female|samantha|google/i.test(v.name)) || vs.find((v) => /en[-_]US/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  } catch (err) { voice = null; }
}
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (err) { /* 음성 없음 */ }
function say(text, queue) {
  try {
    if (!queue) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; if (voice) u.voice = voice;
    u.rate = S.settings.rate === 'slow' ? 0.72 : 0.92; u.pitch = 1.1;
    speechSynthesis.speak(u);
  } catch (err) { /* 음성 없음 */ }
}
let actx = null;
function tone(freq, dur = 0.12, type = 'sine', when = 0, vol = 0.15) {
  if (!S.settings.sfx) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime + when; const o = actx.createOscillator(); const g = actx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch (err) { /* 소리 없음 */ }
}
const sfx = {
  tap: () => tone(660, 0.06, 'triangle'),
  part: () => { tone(880, 0.08, 'triangle'); tone(1320, 0.12, 'triangle', 0.08); },
  star: (n) => { for (let i = 0; i < n; i++) tone(700 + i * 220, 0.22, 'triangle', 0.25 * i + 0.1, 0.18); },
  ok: () => { tone(784, 0.1, 'triangle'); tone(1046, 0.2, 'triangle', 0.1); },
  no: () => tone(220, 0.15, 'sawtooth', 0, 0.06)
};
function confetti() {
  const box = $('confetti'); const cols = ['#ff5d8f', '#ffc93c', '#7c5cff', '#2cc6a0', '#6cc4f0'];
  box.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;animation-duration:${(1.2 + Math.random()).toFixed(2)}s"></i>`).join('');
  setTimeout(() => { box.innerHTML = ''; }, 2600);
}

/* ---------- 화면 전환과 모달 ---------- */
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  window.scrollTo(0, 0);
}
function modal(html, onBind) {
  $('sheet').innerHTML = html; $('modal').hidden = false;
  if (onBind) onBind($('sheet'));
}
function closeModal() { $('modal').hidden = true; $('sheet').innerHTML = ''; }

/* ---------- 경로 샘플링과 판정 ---------- */
const sampleCache = new Map();
function samplePath(d, step = 4) {
  const key = d + '|' + step; if (sampleCache.has(key)) return sampleCache.get(key);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); $('measure').appendChild(p);
  const len = p.getTotalLength(); const pts = [];
  for (let l = 0; l < len; l += step) { const q = p.getPointAtLength(l); pts.push([q.x, q.y]); }
  const q = p.getPointAtLength(len); pts.push([q.x, q.y]);
  p.remove(); sampleCache.set(key, pts); return pts;
}
function grid(points, cell) {
  const m = new Map();
  for (const pt of points) { const k = Math.floor(pt[0] / cell) + ',' + Math.floor(pt[1] / cell); let a = m.get(k); if (!a) m.set(k, a = []); a.push(pt); }
  return {
    near(x, y, r) {
      const cx = Math.floor(x / cell), cy = Math.floor(y / cell), r2 = r * r, span = Math.ceil(r / cell);
      for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) {
        const a = m.get((cx + i) + ',' + (cy + j)); if (!a) continue;
        for (const pt of a) { const dx = pt[0] - x, dy = pt[1] - y; if (dx * dx + dy * dy <= r2) return true; }
      }
      return false;
    }
  };
}
const ERASE_R = 14;
// 지우개를 반영한 아이 선의 점 목록 (촘촘하게 보간)
function inkPoints(strokes) {
  let live = [];
  for (const s of strokes) {
    if (s.t === 'erase') {
      const g = grid(s.pts, ERASE_R);
      live = live.filter((pt) => !g.near(pt[0], pt[1], ERASE_R));
    } else {
      const pts = s.pts;
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) { live.push([pts[0][0], pts[0][1]]); continue; }
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const dist = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.ceil(dist / 3));
        for (let k = 1; k <= n; k++) live.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
      }
    }
  }
  return live;
}
function tolerance(level, strokes) {
  const mult = { easy: 1.3, normal: 1, strict: 0.8 }[S.settings.lenient] || 1;
  const finger = strokes.some((s) => s.t === 'pen' && s.kind !== 'pen');
  const pens = strokes.filter((s) => s.t === 'pen');
  const w = pens.length ? pens.reduce((a, s) => a + (s.w || 7), 0) / pens.length : 7;
  return Math.min(30, LEVELS[level - 1].tol * mult * (finger ? 1.15 : 1) + Math.max(0, w - 7) / 2);
}
function judge(d, level, strokes) {
  const tol = tolerance(level, strokes);
  const guide = d.strokes.flatMap((s) => samplePath(s.d));
  const ink = inkPoints(strokes);
  if (ink.length < 25) return null;
  const gInk = grid(ink, tol); const gGuide = grid(guide, tol);
  const missed = []; let hit = 0;
  for (const pt of guide) { if (gInk.near(pt[0], pt[1], tol)) hit++; else missed.push(pt); }
  // 같은 곳을 여러 번 덧그려도 손해가 없도록, 잉크가 지나간 칸 단위로 밑그림 근처인지 셈
  const cell = tol / 2; const cells = new Map();
  for (const pt of ink) { const k = Math.floor(pt[0] / cell) + ',' + Math.floor(pt[1] / cell); if (!cells.has(k)) cells.set(k, pt); }
  let inside = 0; for (const pt of cells.values()) if (gGuide.near(pt[0], pt[1], tol)) inside++;
  const cov = hit / guide.length, prec = inside / cells.size;
  const score = Math.round(100 * cov * Math.pow(prec, 0.8));
  const stars = score >= 80 ? 3 : score >= 60 ? 2 : 1;
  return { score, stars, missed, cov, prec };
}

/* ---------- 홈 ---------- */
let homeDiff = 0;
function renderHome() {
  const pick = todayPick(); const lim = limitReached(); const t = today();
  const pickMsg = t.pick ? `오늘의 그림 <b>${esc(pick.word)}</b> 완성! 멋져요.` : `오늘의 그림은 <b>${esc(pick.word)}</b>! 그리면 물감방울 5개를 더 줘요.`;
  const themes = THEMES.map((th) => {
    const all = DRAWINGS.filter((d) => d.theme === th.id);
    const list = all.filter((d) => !homeDiff || d.diff === homeDiff);
    if (!list.length) return '';
    const badge = all.every((d) => prog(d.id).stars[2] >= 1);
    return `<div class="theme"><h2>${esc(th.ko)} <small style="color:var(--soft);font-size:17px">${esc(th.en)}</small>${badge ? `<em>${esc(th.badge)}</em>` : ''}</h2>
      <div class="cards">${list.map((d) => {
        const p = prog(d.id); const gold = p.stars[3] >= 1;
        return `<button class="card${gold ? ' gold' : ''}" data-d="${d.id}" ${lim ? 'disabled' : ''}>
          ${d.id === pick.id && !t.pick ? '<span class="today">오늘의 그림</span>' : ''}
          <span class="diff d${d.diff}">${DIFFS[d.diff]}</span>
          ${picSVG(d)}<b>${esc(d.word)}</b><small>${esc(d.art ? (d.art.who || d.art.ko) : d.ko)} · ${maxLevel(d.id)}단계</small>
          <div class="dots">${p.stars.map((s) => `<span class="s${s}"></span>`).join('')}</div></button>`;
      }).join('')}</div></div>`;
  }).join('');
  $('home').innerHTML = `
    <div class="top"><h1>쓱쓱 영어 미술관</h1><span class="sp"></span>
      <span class="drops" title="물감방울"><i></i>${S.drops}</span>
      <button class="btn small" id="toGallery">미술관 가기</button>
      <button class="icon" id="toParent" aria-label="부모 메뉴">${IC.gear}</button></div>
    <div class="hello">${catSVG('happy')}<p>안녕, ${esc(childName())}! 오늘은 뭘 그려 볼까?<small>${pickMsg}</small></p></div>
    <div class="chips difffilter" role="group" aria-label="그림 난이도">${[0, 1, 2, 3].map((n) => `<button data-df="${n}" class="${n === homeDiff ? 'on' : ''}">${n ? DIFFS[n] : '전체'}</button>`).join('')}</div>
    ${lim ? `<div class="rest">오늘은 그림 ${S.settings.dailyLimit}장을 다 그렸어요. 내일 또 그리자! 미술관에서 작품을 구경할 수 있어요.</div>` : ''}
    ${themes}`;
  $('toGallery').onclick = () => { sfx.tap(); openGallery(); };
  $('toParent').onclick = () => { sfx.tap(); parentGate(); };
  $('home').querySelectorAll('[data-df]').forEach((b) => { b.onclick = () => { sfx.tap(); homeDiff = +b.dataset.df; renderHome(); }; });
  $('home').querySelectorAll('.card').forEach((b) => { b.onclick = () => { sfx.tap(); levelSheet(byId(b.dataset.d)); }; });
}
function levelSheet(d) {
  const p = prog(d.id); const max = maxLevel(d.id);
  modal(`<div style="width:150px;margin:0 auto">${picSVG(d)}</div><h2>${esc(d.word)} <small style="font-size:20px;color:var(--soft)">${esc(d.ko)}</small></h2>
    <div class="lvlist">${LEVELS.map((L) => {
      const locked = L.n > max;
      return `<button data-l="${L.n}" ${locked ? 'disabled' : ''}><b style="font-size:26px;color:var(--main)">${L.n}</b><span>${esc(L.ko)}<small>${locked ? '앞 단계에서 별 2개를 받으면 열려요' : esc(L.tip)}</small></span><span class="mini-stars" style="flex:none">${'★'.repeat(p.stars[L.n - 1])}${'☆'.repeat(3 - p.stars[L.n - 1])}</span></button>`;
    }).join('')}</div><div class="row" style="margin-top:16px"><button class="btn ghost small" id="lvClose">닫기</button></div>`, (sh) => {
    sh.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { closeModal(); startRun(d, +b.dataset.l); }; });
    $('lvClose').onclick = closeModal;
  });
}

/* ---------- 한 판 진행 ---------- */
let run = null;
function startRun(d, level) {
  run = { d, level, ink: [], paint: [], spoken: new Set(), quizFirst: true, quizOk: false, audio: null, adj: 'Happy', frame: 'wood', result: null };
  renderListen();
}
function englishFor(level, d) { return level === 4 ? d.phrase : level === 3 ? d.sentence : d.word; }
function renderListen() {
  const { d, level } = run; const L = LEVELS[level - 1];
  $('listen').innerHTML = `
    <div class="bar"><button class="icon back" id="lsBack" aria-label="뒤로">‹</button><div class="bar-mid"></div></div>
    <div class="listen-wrap">
      <div class="bigpic">${picSVG(d, '')}</div>
      <div>
        <span class="lvtag">${level}단계 · ${esc(L.ko)}</span>
        <div class="word">${esc(d.word)}</div>
        <div class="letters">${[...d.word].map((ch) => `<button data-ch="${esc(ch)}">${esc(ch)}</button>`).join('')}</div>
        <div class="ko">${esc(d.ko)}${level === 4 ? ` · <span style="color:var(--pink)">${esc(d.phrase)}</span>` : ''}</div>
        ${d.art ? `<div class="artinfo">${esc(d.art.kind || '명화')} <b>${esc(d.art.ko)}</b> <span>${esc(d.art.en)} · ${esc(d.art.by)} · ${d.art.year}년</span></div>` : ''}
        <div class="sent"><button id="lsSay" aria-label="문장 듣기">${IC.speaker}</button><span>${esc(d.sentence)}</span></div>
        <button class="btn pink" id="lsGo">${IC.pen} 그리러 가기</button>
      </div>
    </div>`;
  show('listen');
  $('lsBack').onclick = () => { renderHome(); show('home'); };
  $('listen').querySelectorAll('[data-ch]').forEach((b) => { b.onclick = () => { sfx.tap(); say(b.dataset.ch); }; });
  $('lsSay').onclick = () => { say(d.word); say(level === 4 ? d.phrase : d.sentence, true); };
  $('lsGo').onclick = () => { sfx.tap(); startDraw(); };
  say(d.word); say(level === 4 ? d.phrase : d.sentence, true);
}

/* ---------- 그리기 판 ---------- */
const cv = {}; let size = 400; let BW = 400, BH = 400; let dpr = 1; let mode = 'ink'; let tool = 'pen'; let paintColor = '#ff8fb0';
let active = null; let penSeen = false; let hintTimer = 0;
const SIZES = { ink: [2, 4, 7, 12], paint: [7, 14, 26, 42] }; const sizeIx = { ink: 2, paint: 2 };
const SIZE_NAMES = ['아주 가늘게', '가늘게', '보통', '굵게'];
function sizesHTML() {
  return `<span class="sizes" role="group" aria-label="굵기">${SIZES[mode].map((w, i) => { const px = Math.max(4, Math.min(30, w * (mode === 'ink' ? 1.6 : 0.7))); return `<button class="size${sizeIx[mode] === i ? ' on' : ''}" data-sz="${i}" aria-label="${SIZE_NAMES[i]}" title="${SIZE_NAMES[i]}"><i style="width:${px}px;height:${px}px${mode === 'paint' ? ';background:' + paintColor : ''}"></i></button>`; }).join('')}</span>`;
}
const PAINTS = ['#ff5d5d', '#ff9f43', '#ffd93d', '#6bd66b', '#4cc3ff', '#7c5cff', '#ff8fb0', '#a0703e', '#9aa3b5'];
const INK = '#2d2440';
['cvGuide', 'cvPaint', 'cvInk', 'cvFx'].forEach((id) => { cv[id] = $(id); });
const ctx = (id) => cv[id].getContext('2d');

function fitBoard() {
  if (active && active.mix) active.mix = null; // 크기가 바뀌면 그리던 붓질은 보통으로 이어 칠해요
  const board = $('board'); const wrap = $('draw');
  const availW = Math.min(wrap.clientWidth - 36, BW > BH ? 1240 : 820);
  board.style.width = '10px'; board.style.height = '10px';
  const top = board.getBoundingClientRect().top + window.scrollY;
  const below = $('tools').offsetHeight + ($('palette').classList.contains('on') ? $('palette').offsetHeight + 12 : 0) + 56;
  const availH = window.innerHeight - top - below;
  const k = Math.max(260 / Math.max(BW, BH), Math.min(availW / BW, availH / BH)); // 화면 픽셀 / 그림 좌표
  const bw = Math.floor(BW * k), bh = Math.floor(BH * k); size = bw;
  board.style.width = bw + 'px'; board.style.height = bh + 'px';
  dpr = window.devicePixelRatio || 1;
  for (const id in cv) { cv[id].width = Math.round(bw * dpr); cv[id].height = Math.round(bh * dpr); const c = ctx(id); c.setTransform(bw * dpr / BW, 0, 0, bh * dpr / BH, 0, 0); }
  drawGuide(); redraw('ink'); redraw('paint');
}
function drawGuide(full) {
  const c = ctx('cvGuide'); c.clearRect(0, 0, BW, BH);
  if (mode !== 'ink' || !run) return;
  const { d } = run; const level = full ? 1 : run.level;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (run.level === 4 && !full) { c.beginPath(); c.rect(0, 0, BW / 2, BH); c.clip(); }
  const marks = [];
  d.strokes.forEach((s, i) => {
    const pts = samplePath(s.d);
    marks.push([pts[0], i + 1]);
    const path = new Path2D(s.d);
    if (level === 1 || level === 4) { c.strokeStyle = level === 4 ? '#d6dafb' : '#c5ccfa'; c.lineWidth = 12; c.setLineDash([]); c.stroke(path); }
    else if (level === 2) { c.strokeStyle = '#a3abdf'; c.lineWidth = 7; c.setLineDash([0.5, 13]); c.stroke(path); }
    else if (level === 3) {
      c.fillStyle = '#8d95cf'; const len = pts.length; const step = Math.max(1, Math.round(40 / 4));
      for (let k = 0; k < len; k += step) { c.beginPath(); c.arc(pts[k][0], pts[k][1], 5.5, 0, Math.PI * 2); c.fill(); }
      const last = pts[len - 1]; c.beginPath(); c.arc(last[0], last[1], 5.5, 0, Math.PI * 2); c.fill();
    }
  });
  c.setLineDash([]);
  if (level !== 4 || full) {
    for (const [pt, n] of marks) {
      c.fillStyle = '#2cc6a0'; c.beginPath(); c.arc(pt[0], pt[1], level === 2 ? 8 : 10, 0, Math.PI * 2); c.fill();
      if (level !== 2) { c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), pt[0], pt[1] + 0.5); }
    }
  } else {
    for (const [pt] of marks) if (pt[0] < BW / 2) { c.fillStyle = '#2cc6a0'; c.beginPath(); c.arc(pt[0], pt[1], 7, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
}
function strokeWidth(s, p) {
  if (s.t === 'erase') return ERASE_R * 2;
  const w = s.w || (s.color ? 26 : 7);
  return s.color ? w : w * (s.kind === 'pen' && p > 0 ? 0.6 + 0.8 * p : 1);
}
function drawSeg(c, s, i) {
  const a = s.pts[Math.max(0, i - 1)], b = s.pts[i];
  c.globalCompositeOperation = s.t === 'erase' ? 'destination-out' : 'source-over';
  c.strokeStyle = s.color || INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = strokeWidth(s, b[2]);
  c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + (i === 0 ? 0.01 : 0), b[1]); c.stroke();
  c.globalCompositeOperation = 'source-over';
}
/* ---------- 물감 섞기: 겹쳐 칠하면 물감처럼 색이 섞여요 (노랑+파랑=초록) ---------- */
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function rgb2ryb(r, g, b) {
  const w = Math.min(r, g, b); r -= w; g -= w; b -= w;
  const mg = Math.max(r, g, b); let y = Math.min(r, g); r -= y; g -= y;
  if (b > 0 && g > 0) { b /= 2; g /= 2; }
  y += g; b += g;
  const my = Math.max(r, y, b); if (my > 0) { const n = mg / my; r *= n; y *= n; b *= n; }
  return [r, y, b, w];
}
function ryb2rgb(r, y, b) {
  const my = Math.max(r, y, b); let g = Math.min(y, b); y -= g; b -= g;
  if (b > 0 && g > 0) { b *= 2; g *= 2; }
  r += y; g += y;
  const mg = Math.max(r, g, b); if (mg > 0) { const n = my / mg; r *= n; g *= n; b *= n; }
  return [r, g, b];
}
const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
const kmK = (v) => { const R = Math.max(0.001, v / 255); return (1 - R) * (1 - R) / (2 * R); };
const kmR = (k) => 255 * (1 + k - Math.sqrt(k * k + 2 * k));
function paintMix(a, c) {
  // 색은 RYB(빨강·노랑·파랑) 원리로, 밝기는 물감 흡수(Kubelka-Munk)로 정해요
  const A = rgb2ryb(a[0], a[1], a[2]), C = rgb2ryb(c[0], c[1], c[2]);
  let m = [0, 1, 2].map((i) => (A[i] + C[i]) / 2);
  const target = (Math.max(A[0], A[1], A[2]) + Math.max(C[0], C[1], C[2])) / 2, mm = Math.max(m[0], m[1], m[2]);
  if (mm > 0) m = m.map((v) => v * target / mm);
  const w = Math.min(A[3], C[3]);
  const hue = ryb2rgb(m[0], m[1], m[2]).map((v) => v + w);
  const km = [0, 1, 2].map((i) => kmR((kmK(a[i]) + kmK(c[i])) / 2));
  const L = (v) => 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2];
  const k = Math.min(1, L(km) / Math.max(1, L(hue)));
  return hue.map((v) => clamp255(v * k));
}
// base(원래 칠), mask(이번 붓질 모양)로 out 을 만들어요. 모두 RGBA 배열.
function mixPixels(out, base, mask, col, memo) {
  for (let i = 0; i < mask.length; i += 4) {
    const t = mask[i + 3] / 255; const bA = base[i + 3] / 255;
    if (!t) { out[i] = base[i]; out[i + 1] = base[i + 1]; out[i + 2] = base[i + 2]; out[i + 3] = base[i + 3]; continue; }
    let T = col;
    if (bA > 0) {
      const key = (base[i] << 16) | (base[i + 1] << 8) | base[i + 2];
      let m = memo.get(key); if (!m) { m = paintMix([base[i], base[i + 1], base[i + 2]], col); memo.set(key, m); }
      T = [col[0] + (m[0] - col[0]) * bA, col[1] + (m[1] - col[1]) * bA, col[2] + (m[2] - col[2]) * bA];
    }
    const oA = t + bA * (1 - t);
    for (let k = 0; k < 3; k++) out[i + k] = (T[k] * t + base[i + k] * bA * (1 - t)) / oA;
    out[i + 3] = oA * 255;
  }
}
let mixCanvas = null; const mixMemo = new Map(); // 붓 색 → (밑색 → 섞인 색)
const memoFor = (color) => { let m = mixMemo.get(color); if (!m) { m = new Map(); mixMemo.set(color, m); } return m; };
function mixMaskFor(c) {
  const W = c.canvas.width, H = c.canvas.height;
  if (!mixCanvas) mixCanvas = document.createElement('canvas');
  if (mixCanvas.width !== W || mixCanvas.height !== H) { mixCanvas.width = W; mixCanvas.height = H; }
  const m = mixCanvas.getContext('2d'); const sc = W / BW;
  m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H); m.setTransform(sc, 0, 0, sc, 0, 0);
  return m;
}
function regionOf(c, pts, w) {
  const sc = c.canvas.width / BW; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const pad = w / 2 + 2;
  const X0 = Math.max(0, Math.floor((x0 - pad) * sc)), Y0 = Math.max(0, Math.floor((y0 - pad) * sc));
  const X1 = Math.min(c.canvas.width, Math.ceil((x1 + pad) * sc)), Y1 = Math.min(c.canvas.height, Math.ceil((y1 + pad) * sc));
  return X1 > X0 && Y1 > Y0 ? [X0, Y0, X1 - X0, Y1 - Y0] : null;
}
function subImage(img, x, y, w, h) {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let r = 0; r < h; r++) out.set(img.data.subarray(((y + r) * img.width + x) * 4, ((y + r) * img.width + x + w) * 4), r * w * 4);
  return out;
}
// 붓질 하나를 섞어서 칠해요. base 가 있으면(그리는 중) 붓질 시작 전 그림을 기준으로 해요.
function mixApply(c, s, m, pts, base, memo) {
  const reg = regionOf(c, pts, strokeWidth(s, 0)); if (!reg) return true;
  const [x, y, w, h] = reg;
  const mk = m.getImageData(x, y, w, h); if (!mk || !mk.data) return false;
  const bd = base ? subImage(base, x, y, w, h) : (c.getImageData(x, y, w, h) || {}).data; if (!bd) return false;
  const out = c.createImageData(w, h);
  mixPixels(out.data, bd, mk.data, hexRGB(s.color), memo);
  c.putImageData(out, x, y);
  return true;
}
function paintStrokes(c, strokes) {
  for (const s of strokes) {
    if (s.mix && s.t === 'pen' && s.color) {
      try { const m = mixMaskFor(c); for (let i = 0; i < s.pts.length; i++) drawSeg(m, s, i); if (mixApply(c, s, m, s.pts, null, memoFor(s.color))) continue; } catch (err) { /* 섞기를 못 하면 그냥 칠해요 */ }
    }
    for (let i = 0; i < s.pts.length; i++) drawSeg(c, s, i);
  }
}
function redraw(which) {
  if (!run) return;
  const id = which === 'ink' ? 'cvInk' : 'cvPaint'; const c = ctx(id); c.clearRect(0, 0, BW, BH);
  paintStrokes(c, which === 'ink' ? run.ink : run.paint);
}
function posOf(e) { const r = $('board').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * BW, (e.clientY - r.top) / r.height * BH, e.pressure || 0]; }
function list() { return mode === 'ink' ? run.ink : run.paint; }

const boardEl = $('board');
boardEl.addEventListener('pointerdown', (e) => {
  if (!run) return;
  if (e.pointerType === 'pen') penSeen = true;
  if (e.pointerType === 'touch' && (penSeen || S.settings.penOnly)) return; // 손바닥 무시
  if (active) {
    if (e.pointerType === 'pen' && active.kind !== 'pen') { list().pop(); redraw(mode); active = null; } // 손가락 선은 취소하고 펜 우선
    else return;
  }
  e.preventDefault();
  try { boardEl.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  const s = { t: tool === 'erase' ? 'erase' : 'pen', kind: e.pointerType, w: SIZES[mode][sizeIx[mode]], pts: [posOf(e)] };
  if (mode === 'paint' && s.t === 'pen') s.color = paintColor;
  active = { id: e.pointerId, kind: e.pointerType, s };
  list().push(s);
  const c0 = ctx(mode === 'ink' ? 'cvInk' : 'cvPaint');
  if (mode === 'paint' && s.t === 'pen' && S.settings.mix) {
    try { const base = c0.getImageData(0, 0, c0.canvas.width, c0.canvas.height); if (base && base.data) { s.mix = true; active.mix = { base, m: mixMaskFor(c0), memo: memoFor(s.color) }; } } catch (err) { /* 섞기 없이 칠해요 */ }
  }
  liveSeg(c0, s, 0);
});
boardEl.addEventListener('pointermove', (e) => {
  if (!active || e.pointerId !== active.id) return;
  e.preventDefault();
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  const c = ctx(mode === 'ink' ? 'cvInk' : 'cvPaint');
  for (const ev of (evs.length ? evs : [e])) { active.s.pts.push(posOf(ev)); liveSeg(c, active.s, active.s.pts.length - 1); }
});
function liveSeg(c, s, i) {
  const mx = active && active.s === s && active.mix;
  if (mx) {
    drawSeg(mx.m, s, i);
    try { if (mixApply(c, s, mx.m, [s.pts[Math.max(0, i - 1)], s.pts[i]], mx.base, mx.memo)) return; } catch (err) { /* 아래처럼 칠해요 */ }
    active.mix = null; s.mix = false;
  }
  drawSeg(c, s, i);
}
function endStroke(e) {
  if (!active || e.pointerId !== active.id) return;
  active = null;
  if (mode === 'ink') checkParts();
}
boardEl.addEventListener('pointerup', endStroke);
boardEl.addEventListener('pointercancel', endStroke);
boardEl.addEventListener('contextmenu', (e) => e.preventDefault());

function checkParts() {
  const { d } = run; const todo = d.strokes.map((s, i) => [s, i]).filter(([s]) => s.part && !run.spoken.has(s.part));
  if (!todo.length) return;
  const tol = tolerance(run.level, run.ink); const g = grid(inkPoints(run.ink), tol);
  for (const [s] of todo) {
    const pts = samplePath(s.d); let hit = 0; for (const pt of pts) if (g.near(pt[0], pt[1], tol)) hit++;
    if (hit / pts.length >= 0.6) {
      run.spoken.add(s.part); say(s.part); sfx.part();
      const mid = pts[Math.floor(pts.length / 2)]; const pop = $('partPop');
      pop.textContent = s.part; pop.style.left = (mid[0] / 4) + '%'; pop.style.top = (mid[1] / 4) + '%';
      pop.classList.add('on'); clearTimeout(pop._t); pop._t = setTimeout(() => pop.classList.remove('on'), 1100);
      break;
    }
  }
}

function setHelp(text, mood) {
  const ref = run && run.level === 4 && mode === 'ink' ? `<span class="ref">${picSVG(run.d, '')}</span>` : catSVG(mood);
  $('drawHelp').innerHTML = `${ref}<span>${text}</span>`;
}
function renderTools() {
  const t = $('tools'); const L = LEVELS[run.level - 1];
  if (mode === 'ink') {
    t.innerHTML = `
      <button class="tool${tool === 'pen' ? ' on' : ''}" data-t="pen">${IC.pen}연필</button>
      <button class="tool${tool === 'erase' ? ' on' : ''}" data-t="erase">${IC.eraser}지우개</button>
      ${sizesHTML()}
      <button class="tool" data-a="undo">${IC.undo}되돌리기</button>
      <button class="tool" data-a="clear">${IC.trash}다 지우기</button>
      ${run.level === 4 ? `<button class="tool" data-a="hint">${IC.eye}힌트</button>` : ''}
      <button class="btn pink" data-a="done">${IC.check} 다 그렸어요</button>`;
    setHelp(esc(L.tip), 'calm');
  } else {
    t.innerHTML = `
      <button class="tool${tool === 'pen' ? ' on' : ''}" data-t="pen">${IC.brush}붓</button>
      <button class="tool${tool === 'erase' ? ' on' : ''}" data-t="erase">${IC.eraser}지우개</button>
      ${sizesHTML()}
      <button class="tool${S.settings.mix ? ' on' : ''}" data-mx="1">${IC.mix}섞기</button>
      <button class="tool${S.settings.mix ? '' : ' on'}" data-mx="0">${IC.cover}덮기</button>
      <button class="tool" data-a="undo">${IC.undo}되돌리기</button>
      <button class="btn ghost small" data-a="skip">건너뛰기</button>
      <button class="btn mint" data-a="painted">${IC.check} 다 칠했어요</button>`;
    setHelp(S.settings.mix ? '색을 겹쳐 칠하면 물감처럼 섞여요! 노랑 위에 파랑을 칠해 봐.' : '좋아하는 색으로 칠해 봐! 위에 칠한 색이 덮어요.', 'happy');
  }
  t.querySelectorAll('[data-sz]').forEach((b) => { b.onclick = () => { sizeIx[mode] = +b.dataset.sz; if (tool === 'erase') tool = 'pen'; sfx.tap(); renderTools(); }; });
  t.querySelectorAll('[data-mx]').forEach((b) => { b.onclick = () => { S.settings.mix = b.dataset.mx === '1'; save(); if (tool === 'erase') tool = 'pen'; sfx.tap(); renderTools(); }; });
  t.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { tool = b.dataset.t; sfx.tap(); renderTools(); }; });
  t.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => toolAction(b.dataset.a); });
  const pal = $('palette');
  pal.classList.toggle('on', mode === 'paint');
  pal.innerHTML = PAINTS.map((col) => `<button style="background:${col}" data-c="${col}" class="${col === paintColor ? 'on' : ''}" aria-label="색"></button>`).join('');
  pal.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { paintColor = b.dataset.c; tool = 'pen'; sfx.tap(); renderTools(); }; });
}
function toolAction(a) {
  sfx.tap();
  if (a === 'undo') { list().pop(); redraw(mode); }
  else if (a === 'clear') {
    if (!run.ink.length) return;
    modal(`<h2>다 지울까요?</h2><p>지금까지 그린 선이 모두 사라져요.</p><div class="row"><button class="btn ghost" id="clrNo">그대로 두기</button><button class="btn pink" id="clrYes">다 지우기</button></div>`, () => {
      $('clrNo').onclick = closeModal;
      $('clrYes').onclick = () => { closeModal(); run.ink = []; run.spoken.clear(); redraw('ink'); };
    });
  }
  else if (a === 'hint') { clearTimeout(hintTimer); drawGuide(true); hintTimer = setTimeout(() => drawGuide(), 2000); }
  else if (a === 'done') finishDrawing();
  else if (a === 'skip' || a === 'painted') startQuiz();
}
function startDraw() {
  mode = 'ink'; tool = 'pen';
  run.ink = []; run.paint = []; run.spoken.clear();
  BW = run.d.w || 400; BH = run.d.h || 400; $('board').classList.toggle('wide', BW > BH);
  $('drawWord').textContent = run.d.word;
  $('drawLevel').textContent = `${run.level}단계 · ${LEVELS[run.level - 1].ko}`;
  $('sayAgain').innerHTML = IC.speaker;
  ctx('cvFx').clearRect(0, 0, BW, BH);
  show('draw'); renderTools();
  requestAnimationFrame(fitBoard);
}
$('sayAgain').onclick = () => { if (run) { say(run.d.word); say(run.level === 4 ? run.d.phrase : run.d.sentence, true); } };
$('drawBack').onclick = () => {
  if (!run || (!run.ink.length && !run.paint.length)) { renderHome(); show('home'); return; }
  modal(`<h2>그만 그릴까요?</h2><p>그리던 그림은 저장되지 않아요.</p><div class="row"><button class="btn ghost" id="bkStay">계속 그리기</button><button class="btn pink" id="bkGo">나가기</button></div>`, () => {
    $('bkStay').onclick = closeModal; $('bkGo').onclick = () => { closeModal(); run = null; renderHome(); show('home'); };
  });
};
window.addEventListener('resize', () => { if ($('draw').classList.contains('on')) fitBoard(); });

function finishDrawing() {
  const { d, level } = run;
  const r = judge(d, level, run.ink);
  if (!r) { setHelp('아직 그림이 거의 없어요. 조금 더 그려 볼까?', 'calm'); sfx.no(); return; }
  run.result = r;
  // 놓친 부분 반짝이
  const fx = ctx('cvFx'); fx.clearRect(0, 0, BW, BH); fx.fillStyle = 'rgba(255,93,143,.55)';
  r.missed.forEach((pt, i) => { if (i % 3 === 0) { fx.beginPath(); fx.arc(pt[0], pt[1], 5, 0, Math.PI * 2); fx.fill(); } });
  // 기록
  const p = prog(d.id); const before = maxLevel(d.id);
  p.plays++; p.stars[level - 1] = Math.max(p.stars[level - 1], r.stars); p.score[level - 1] = Math.max(p.score[level - 1], r.score);
  p.fails[level - 1] = r.stars === 1 ? p.fails[level - 1] + 1 : 0;
  const gain = { 1: 1, 2: 3, 3: 5 }[r.stars]; S.drops += gain;
  const t = today(); t.count++;
  let pickBonus = false; if (!t.pick && todayPick().id === d.id) { t.pick = true; S.drops += 5; pickBonus = true; }
  save();
  const opened = maxLevel(d.id) > before;
  const easier = level > 1 && p.fails[level - 1] >= 2;
  const praise = r.stars === 3 ? ['Wow, perfect!', '완벽해요!'] : r.stars === 2 ? ['Good job!', '정말 잘 그렸어요!'] : ['Nice try!', '반짝이는 곳을 더 그려 보면 별이 늘어나요.'];
  setTimeout(() => {
    sfx.star(r.stars); say(praise[0]); if (r.stars === 3) confetti();
    modal(`<div class="stars">${[1, 2, 3].map((n) => STAR(n <= r.stars)).join('')}</div>
      <div class="praise">${praise[0]}</div><p>${praise[1]}</p>
      <p style="color:var(--ink)">물감방울 +${gain}${pickBonus ? ' · 오늘의 그림 보너스 +5' : ''}${opened ? `<br><b style="color:var(--mint)">${level + 1}단계가 열렸어요!</b>` : ''}</p>
      ${easier ? '<p>한 단계 쉬운 걸로 연습해 볼까?</p>' : ''}
      <div class="row">
        <button class="btn ghost small" id="rsAgain">다시 그리기</button>
        ${easier ? '<button class="btn ghost small" id="rsEasy">쉬운 단계로</button>' : ''}
        <button class="btn pink" id="rsNext">색칠하러 가기</button>
      </div>`, () => {
      $('rsAgain').onclick = () => { closeModal(); startDraw(); };
      if (easier) $('rsEasy').onclick = () => { closeModal(); run.level = level - 1; startDraw(); };
      $('rsNext').onclick = () => { closeModal(); startPaint(); };
    });
  }, 700);
}
function startPaint() {
  mode = 'paint'; tool = 'pen';
  ctx('cvFx').clearRect(0, 0, BW, BH);
  drawGuide(); renderTools(); requestAnimationFrame(fitBoard);
}

/* ---------- 퀴즈 ---------- */
function composite(px = 600) {
  const k = px / Math.min(BW, BH); const W = Math.round(BW * k), H = Math.round(BH * k);
  const make = (strokes) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.scale(k, k); paintStrokes(x, strokes); return c; };
  const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
  o.fillStyle = '#fff'; o.fillRect(0, 0, W, H); o.drawImage(make(run.paint), 0, 0); o.drawImage(make(run.ink), 0, 0);
  return out.toDataURL('image/jpeg', 0.88);
}
function startQuiz() {
  run.image = composite();
  const { d, level } = run; const key = level === 4 ? 'phrase' : 'word';
  const others = shuffle(DRAWINGS.filter((x) => x.id !== d.id)).slice(0, 2);
  const opts = shuffle([d, ...others]);
  $('quiz').innerHTML = `<div class="center">
    <img class="preview" src="${run.image}" alt="내 그림">
    <h2>What is it?</h2><p class="note">맞는 말을 골라 봐! 누르면 소리가 나요.</p>
    <div class="qcards">${opts.map((o) => `<button data-id="${o.id}">${esc(o[key])}</button>`).join('')}</div>
    <button class="btn ghost small" id="qzSkip" style="margin-top:10px">다음</button></div>`;
  show('quiz'); say('What is it?');
  $('quiz').querySelectorAll('[data-id]').forEach((b) => {
    b.onclick = () => {
      const o = byId(b.dataset.id); say(o[key]);
      if (o.id === d.id) {
        b.classList.add('ok'); sfx.ok();
        if (run.quizFirst && !run.quizOk) { S.drops += 2; save(); }
        run.quizOk = true;
        setTimeout(startSpeak, 1100);
      } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); sfx.no(); run.quizFirst = false; }
    };
  });
  $('qzSkip').onclick = () => startSpeak();
}

/* ---------- 따라 말하기 ---------- */
let rec = null; let recTimer = 0;
function startSpeak() {
  const target = englishFor(run.level, run.d);
  $('speak').innerHTML = `<div class="center">
    <h2>따라 말해 봐!</h2>
    <div class="sent" style="font-size:30px"><button id="spSay" aria-label="듣기">${IC.speaker}</button><span>${esc(target)}</span></div>
    <button class="mic" id="spMic" aria-label="녹음">${IC.mic}</button>
    <p class="note" id="spNote">마이크를 누르고 말해 봐. 한 번 더 누르면 멈춰요.</p>
    <div class="row"><button class="btn ghost" id="spPlay" hidden>${IC.play} 내 목소리 듣기</button><button class="btn pink" id="spNext">다음</button></div></div>`;
  show('speak'); say(target);
  $('spSay').onclick = () => say(target);
  $('spNext').onclick = () => { stopRec(); startTitle(); };
  $('spPlay').onclick = () => { if (run.audio) { try { new Audio(URL.createObjectURL(run.audio)).play(); } catch (err) { /* 무시 */ } } };
  $('spMic').onclick = async () => {
    if (rec && rec.state === 'recording') { stopRec(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = (ev) => chunks.push(ev.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        run.audio = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        $('spMic').classList.remove('rec'); $('spPlay').hidden = false;
        $('spNote').textContent = '잘했어! 내 목소리를 들어 봐.';
        if (!run.recBonus) { run.recBonus = true; S.drops += 1; save(); }
      };
      rec.start(); $('spMic').classList.add('rec'); $('spNote').textContent = '듣고 있어요…';
      clearTimeout(recTimer); recTimer = setTimeout(stopRec, 4000);
    } catch (err) {
      $('spNote').textContent = '이 화면에서는 마이크를 쓸 수 없어요. 소리 내어 말해 보고 다음으로 가요!';
    }
  };
}
function stopRec() { clearTimeout(recTimer); try { if (rec && rec.state === 'recording') rec.stop(); } catch (err) { /* 무시 */ } }

/* ---------- 작품 이름과 액자 ---------- */
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
function titleText() { return `My ${run.adj} ${cap(run.d.word)}`; }
function startTitle() {
  $('title').innerHTML = `<div class="center">
    <h2>작품 이름을 지어 봐!</h2>
    <div class="frame ${run.frame}" id="ttFrame" style="width:min(300px,64vw)"><img src="${run.image}" alt="내 그림"></div>
    <div class="titleline" id="ttLine">${esc(titleText())}</div>
    <div class="chips" id="ttAdj">${ADJECTIVES.map((a) => `<button data-a="${a}" class="${a === run.adj ? 'on' : ''}">${a}</button>`).join('')}</div>
    <div class="chips" id="ttFr">${FRAMES.map((f) => `<button data-f="${f.id}" class="${f.id === run.frame ? 'on' : ''}">${esc(f.ko)}</button>`).join('')}</div>
    <button class="btn pink" id="ttHang">미술관에 걸기</button></div>`;
  show('title');
  $('title').querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { run.adj = b.dataset.a; say(titleText()); startTitle(); }; });
  $('title').querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { sfx.tap(); run.frame = b.dataset.f; startTitle(); }; });
  $('ttHang').onclick = hangArt;
}
async function hangArt() {
  const { d, level } = run;
  const slim = (arr) => arr.map((s) => ({ t: s.t, c: s.color || null, w: s.w || null, m: s.mix ? 1 : 0, p: s.pts.map((q) => [Math.round(q[0]), Math.round(q[1])]) }));
  const art = { id: 'a' + Date.now(), drawing: d.id, word: d.word, sentence: d.sentence, phrase: d.phrase, level, stars: run.result ? run.result.stars : 1, score: run.result ? run.result.score : 0,
    title: titleText(), frame: run.frame, date: dayKey(), created: Date.now(), image: run.image, audio: run.audio || null, ink: slim(run.ink), paint: slim(run.paint) };
  await Art.put(art);
  run = null; sfx.star(3); confetti(); say('Great! Your picture is in the gallery.');
  openGallery(art.id);
}

/* ---------- 미술관 ---------- */
let galleryList = [];
async function openGallery(highlight) {
  galleryList = (await Art.all()).sort((a, b) => b.created - a.created);
  $('gallery').innerHTML = `
    <div class="top"><button class="icon" id="glHome" aria-label="처음으로" style="color:var(--ink)">${IC.home}</button><h1>${esc(childName())}의 미술관</h1><span class="sp"></span>
      <span class="drops" style="color:var(--ink)"><i></i>${S.drops}</span></div>
    ${Art.persistent ? '' : '<p class="note" style="color:#fff">이 화면에서는 작품이 잠시만 보관돼요. 태블릿에 설치하면 계속 저장돼요.</p>'}
    <div class="hall">${galleryList.length ? galleryList.map((a, i) => `
      <button class="piece" data-i="${i}" ${a.id === highlight ? 'style="animation:pop .6s both"' : ''}>
        <div class="frame ${esc(a.frame)}"><img src="${a.image}" alt="${esc(a.title)}"></div>
        <span class="plaque">${esc(a.title)}<small>${esc(a.date)} · ${'★'.repeat(a.stars)}</small></span></button>`).join('')
      : '<div class="empty">아직 걸린 그림이 없어요. 첫 작품을 그리러 가 볼까?</div>'}</div>`;
  show('gallery');
  $('glHome').onclick = () => { renderHome(); show('home'); };
  $('gallery').querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => viewArt(+b.dataset.i); });
}
function viewArt(i) {
  const a = galleryList[i]; if (!a) return;
  modal(`<div class="view"><div class="frame ${esc(a.frame)}"><img src="${a.image}" alt="${esc(a.title)}"></div>
    <h2>${esc(a.title)}</h2><p>${esc(a.date)} · ${a.level}단계 · ${'★'.repeat(a.stars)}</p>
    ${byId(a.drawing) && byId(a.drawing).art ? `<p class="artinfo">따라 그린 ${esc(byId(a.drawing).art.kind || '명화')}: ${esc(byId(a.drawing).art.ko)} · ${esc(byId(a.drawing).art.by)}</p>` : ''}
    <div class="row">
      <button class="btn small" id="vwSay">${IC.speaker} ${esc(a.word)}</button>
      ${a.audio ? `<button class="btn pink small" id="vwVoice">${IC.play} 내 목소리</button>` : ''}
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn ghost small" id="vwPrev" ${i === 0 ? 'disabled' : ''}>‹ 이전</button>
      <button class="btn ghost small" id="vwClose">닫기</button>
      <button class="btn ghost small" id="vwNext" ${i >= galleryList.length - 1 ? 'disabled' : ''}>다음 ›</button>
    </div></div>`, () => {
    $('vwSay').onclick = () => { say(a.title); say(a.sentence, true); };
    if (a.audio) $('vwVoice').onclick = () => { try { new Audio(URL.createObjectURL(a.audio)).play(); } catch (err) { /* 무시 */ } };
    $('vwPrev').onclick = () => viewArt(i - 1); $('vwNext').onclick = () => viewArt(i + 1); $('vwClose').onclick = closeModal;
  });
  say(a.title);
}

/* ---------- 부모 메뉴 ---------- */
function parentGate() {
  const a = 12 + Math.floor(Math.random() * 38), b = 3 + Math.floor(Math.random() * 7); let typed = '';
  const draw = () => {
    modal(`<h2>부모님 확인</h2><p>${a} × ${b} = ?</p><div class="answer">${typed || '&nbsp;'}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="del">지움</button><button data-k="0">0</button><button data-k="ok" style="background:var(--main);color:#fff">확인</button></div>
      <p class="msg" id="pgMsg"></p><button class="btn ghost small" id="pgClose">닫기</button>`, () => {
      $('sheet').querySelectorAll('[data-k]').forEach((btn) => {
        btn.onclick = () => {
          const k = btn.dataset.k;
          if (k === 'del') typed = typed.slice(0, -1);
          else if (k === 'ok') { if (+typed === a * b) { closeModal(); openParent(); return; } typed = ''; draw(); $('pgMsg').textContent = '다시 확인해 주세요.'; return; }
          else if (typed.length < 4) typed += k;
          $('sheet').querySelector('.answer').innerHTML = typed || '&nbsp;';
        };
      });
      $('pgClose').onclick = closeModal;
    });
  };
  draw();
}
async function openParent() {
  const arts = (await Art.all()).sort((x, y) => y.created - x.created);
  const days = Array.from({ length: 7 }, (_, i) => { const t = new Date(); t.setDate(t.getDate() - i); const k = dayKey(t); return [k.slice(5), (S.daily[k] || {}).count || 0]; }).reverse();
  const learned = DRAWINGS.filter((d) => prog(d.id).plays > 0);
  const st = S.settings;
  $('parent').innerHTML = `
    <div class="top"><button class="icon" id="pmBack" aria-label="처음으로">${IC.home}</button><h1 style="color:var(--main)">부모 메뉴</h1></div>
    <div class="pgrid">
      <div class="pbox"><h3>아이 이름</h3>
        <label>앱에서 부를 이름 <input type="text" id="pmName" maxlength="12" value="${esc(S.name)}" placeholder="예: 채원"></label>
        <p class="msg">이름은 이 태블릿 안에만 저장돼요.</p></div>
      <div class="pbox"><h3>판정과 그리기</h3>
        <label>판정 너그러움 <select id="pmLen"><option value="easy">너그럽게</option><option value="normal">보통</option><option value="strict">꼼꼼하게</option></select></label>
        <label>펜으로만 그리기 <input type="checkbox" id="pmPen" ${st.penOnly ? 'checked' : ''}></label>
        <p class="msg">펜을 한 번 쓰면 그다음부터는 손바닥 터치를 자동으로 무시해요. 이 설정을 켜면 처음부터 손가락 그리기를 막아요.</p></div>
      <div class="pbox"><h3>하루 사용량</h3>
        <label>하루 그림 수 <select id="pmLim">${[0, 3, 5, 8, 10].map((n) => `<option value="${n}">${n ? n + '장' : '제한 없음'}</option>`).join('')}</select></label>
        <p class="msg">오늘 ${today().count}장 그렸어요.</p></div>
      <div class="pbox"><h3>소리</h3>
        <label>영어 읽기 속도 <select id="pmRate"><option value="slow">느리게</option><option value="normal">보통</option></select></label>
        <label>효과음 <input type="checkbox" id="pmSfx" ${st.sfx ? 'checked' : ''}></label>
        <button class="btn ghost small" id="pmTest">${IC.speaker} 영어 목소리 들어 보기</button></div>
      <div class="pbox" style="grid-column:1/-1"><h3>기록</h3>
        <p class="msg">물감방울 ${S.drops}개 · 배운 단어 ${learned.length}개${learned.length ? ': ' + learned.map((d) => esc(d.word)).join(', ') : ''}</p>
        <p class="msg">최근 7일: ${days.map(([k, n]) => `${k} ${n}장`).join(' · ')}</p>
        <table class="ptable"><thead><tr><th>그림</th><th>1단계</th><th>2단계</th><th>3단계</th><th>4단계</th><th>열기</th></tr></thead><tbody>
        ${DRAWINGS.map((d) => { const p = prog(d.id); return `<tr><td>${esc(d.word)}</td>${p.stars.map((s, i) => `<td>${s ? '★'.repeat(s) + `<br><small>${p.score[i]}점</small>` : '-'}</td>`).join('')}<td><button class="btn ghost small" data-un="${d.id}" ${maxLevel(d.id) >= 4 ? 'disabled' : ''}>모두 열기</button></td></tr>`; }).join('')}
        </tbody></table>
        <div class="row" style="margin-top:12px;justify-content:flex-start"><button class="btn ghost small" id="pmReset">기록 모두 지우기</button><span class="msg" id="pmResetMsg"></span></div></div>
      <div class="pbox" style="grid-column:1/-1"><h3>작품 관리 (${arts.length}점)</h3>
        <div class="artlist">${arts.map((a) => `<div><img src="${a.image}" alt="${esc(a.title)}"><div>${esc(a.title)}</div><div class="row"><a class="btn ghost small" href="${a.image}" download="${esc(a.title)}.jpg">받기</a><button class="btn ghost small" data-del="${a.id}">지우기</button></div></div>`).join('') || '<p class="msg">아직 작품이 없어요.</p>'}</div></div>
      <div class="pbox" style="grid-column:1/-1"><h3>백업</h3>
        <p class="msg">태블릿을 바꿀 때 기록과 작품을 파일 하나로 옮길 수 있어요. 녹음한 목소리는 백업에 넣지 않아요.</p>
        <div class="row" style="justify-content:flex-start"><button class="btn ghost small" id="pmExport">백업 파일 저장</button>
        <label class="btn ghost small" style="margin:0">백업 불러오기<input type="file" id="pmImport" accept="application/json" hidden></label></div>
        <p class="msg" id="pmBkMsg"></p></div>
    </div>`;
  show('parent');
  $('pmLen').value = st.lenient; $('pmLim').value = String(st.dailyLimit); $('pmRate').value = st.rate;
  $('pmBack').onclick = () => { renderHome(); show('home'); };
  $('pmName').onchange = () => { S.name = $('pmName').value.trim().slice(0, 12); save(); };
  $('pmLen').onchange = () => { st.lenient = $('pmLen').value; save(); };
  $('pmPen').onchange = () => { st.penOnly = $('pmPen').checked; save(); };
  $('pmLim').onchange = () => { st.dailyLimit = +$('pmLim').value; save(); };
  $('pmRate').onchange = () => { st.rate = $('pmRate').value; save(); };
  $('pmSfx').onchange = () => { st.sfx = $('pmSfx').checked; save(); };
  $('pmTest').onclick = () => say('Hello! Let us draw a cat.');
  $('parent').querySelectorAll('[data-un]').forEach((b) => { b.onclick = () => { S.unlock[b.dataset.un] = 4; save(); openParent(); }; });
  let resetArmed = false;
  $('pmReset').onclick = () => {
    if (!resetArmed) { resetArmed = true; $('pmResetMsg').textContent = '한 번 더 누르면 별·점수·물감방울 기록이 지워져요 (작품은 남아요).'; return; }
    const keep = { name: S.name, settings: S.settings }; S = Object.assign(DEFAULT(), keep); save(); openParent();
  };
  $('parent').querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = async () => {
      if (b.dataset.armed) { await Art.del(b.dataset.del); openParent(); return; }
      b.dataset.armed = '1'; b.textContent = '정말 지우기';
    };
  });
  $('pmExport').onclick = async () => {
    const list = (await Art.all()).map((a) => Object.assign({}, a, { audio: null }));
    const blob = new Blob([JSON.stringify({ app: 'sseuksseuk', v: 1, state: S, arts: list })], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `sseuksseuk-backup-${dayKey()}.json`; document.body.appendChild(link); link.click(); link.remove();
    $('pmBkMsg').textContent = '백업 파일을 만들었어요. 다운로드 폴더를 확인해 주세요.';
  };
  $('pmImport').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const o = JSON.parse(await f.text());
      if (o.app !== 'sseuksseuk' || !o.state) throw new Error('bad');
      S = Object.assign(DEFAULT(), o.state); S.settings = Object.assign(DEFAULT().settings, o.state.settings || {}); save();
      for (const a of (o.arts || [])) if (a && a.id && typeof a.image === 'string' && a.image.startsWith('data:image/')) await Art.put(a);
      openParent(); $('pmBkMsg').textContent = '백업을 불러왔어요.';
    } catch (err) { $('pmBkMsg').textContent = '이 파일은 쓱쓱 영어 미술관 백업 파일이 아니에요.'; }
  };
}

/* ---------- 시작 ---------- */
$('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
renderHome();
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {}); } catch (err) { /* 미리보기에서는 없음 */ }
})();
