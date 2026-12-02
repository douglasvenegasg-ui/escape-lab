// =====================================================================
//  ESCAPE DEL LAB · motor del juego (no hace falta editar para contenido)
// =====================================================================
(() => {
  'use strict';
  const D = window.GAME_DATA;
  const PAL = D.palette;
  const COLS = 11, ROWS = 15;
  const SAVE_KEY = 'escape-lab-fscience-v2';
  const SPEED = 7; // casillas por segundo
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const $ = s => document.querySelector(s);
  const canvas = $('#game'), ctx = canvas.getContext('2d');
  const isProfeURL = new URLSearchParams(location.search).has('profe');

  let T = 32, DPR = 1;

  // ---------------- utilidades ----------------
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const doiUrl = d => !d ? null : (/^https?:/i.test(d) ? d : 'https://doi.org/' + d.replace(/^doi:\s*/i, ''));

  // ---------------- guardado ----------------
  const store = {
    // sessionStorage: sobrevive a recargar la pestaña, pero abrir el enlace de nuevo empieza de cero
    get() { try { return JSON.parse(sessionStorage.getItem(SAVE_KEY)); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch (e) { } },
    clear() { try { sessionStorage.removeItem(SAVE_KEY); } catch (e) { } }
  };
  let S = null;
  const save = () => { if (S) { S.pos = { x: P.x, y: P.y, dir: P.dir }; store.set(S); } };

  // ---------------- jugadoras, grupos y reparto de piezas ----------------
  const projects = D.projects;
  const codes = D.codes;
  const projIdx = id => projects.findIndex(p => p.id === id);
  const absent = new Set(D.absent || []);
  const roster = [];   // todas (incluye ausentes, para la pantalla de inicio)
  projects.forEach(p => p.members.forEach(m => roster.push({ name: m, project: p.id, absent: absent.has(m) })));
  const players = roster.filter(r => !r.absent);

  // Grupos: se ordenan por proyecto más numeroso y se reparten en ronda,
  // así dos personas del mismo proyecto no quedan en el mismo grupo.
  (function assignGroups() {
    const freq = {}; players.forEach(p => freq[p.project] = (freq[p.project] || 0) + 1);
    const sorted = players.slice().sort((a, b) => freq[b.project] - freq[a.project] || projIdx(a.project) - projIdx(b.project));
    const nG = Math.max(1, Math.min(codes.length, Math.floor(players.length / 2)));
    sorted.forEach((p, i) => { p.group = i % nG; });
    for (let g = 0; g < nG; g++) {
      const mem = players.filter(p => p.group === g);
      mem.forEach(p => p.pieces = []);
      projects.forEach((pr, s) => {
        const cand = mem.filter(p => p.project !== pr.id).sort((a, b) => a.pieces.length - b.pieces.length);
        if (cand.length) cand[0].pieces.push(s);
      });
    }
  })();
  const partnersOf = name => { const me = players.find(p => p.name === name); return me ? players.filter(p => p.group === me.group && p.name !== name) : []; };
  const holderOf = i => { const h = partnersOf(S.name).filter(p => p.pieces.includes(i)); return h.length ? h[0].name : '¿?'; };
  const myCode = () => codes[S.group] || codes[0];
  const pieceOf = i => myCode().pieces[i];
  const codeWord = () => myCode().pieces.join('');
  const hasPiece = i => S.profe || S.pieces.includes(i);

  // ---------------- entidades ----------------
  const P = { x: 5, y: 13, fx: 5, fy: 13, t: 1, dir: 'up', path: [], pending: null, step: 0 };
  const entities = [];
  projects.forEach((p, i) => {
    p.objects.forEach(o => entities.push({ kind: 'obj', x: o.x, y: o.y, e: o.e, talk: () => talkObject(p) }));
    entities.push({ kind: 'npc', x: p.npc.x, y: p.npc.y, npc: p.npc, project: p, idx: i, dir: 'down', talk: () => talkStation(p, i) });
  });
  D.extras.forEach(x => entities.push({ kind: x.kind, x: x.x, y: x.y, e: x.e, npc: x, dir: 'down', talk: () => talkExtra(x) }));
  const door = { kind: 'door', x: D.door.x, y: D.door.y, talk: () => talkDoor() };
  entities.push(door);
  const profe = { kind: 'npc', x: D.profe.x, y: D.profe.y, npc: D.profe, dir: 'down', isProfe: true, talk: () => talkProfe() };
  entities.push(profe);

  const visible = e => !(e.hidden && e.hidden());
  const isWall = (x, y) => x <= 0 || y <= 0 || x >= COLS - 1 || y >= ROWS - 1;
  const entityAt = (x, y) => entities.find(e => visible(e) && e.x === x && e.y === y);
  const blocked = (x, y) => isWall(x, y) || !!entityAt(x, y);

  // ---------------- texto con tokens ----------------
  const fill = (txt, npc, extra = {}) => txt
    .replace(/\{m\}/g, () => (npc && npc.muletillas && npc.muletillas.length) ? rand(npc.muletillas) : '')
    .replace(/\{jugador\}/g, S ? S.name : '')
    .replace(/\{(\w+)\}/g, (m, k) => (k in extra ? extra[k] : m))
    .replace(/\s+$/, '');

  // ================= DIÁLOGO =================
  const dlg = { el: $('#dialog'), box: $('#dialog .box'), name: $('#dialog .name'), text: $('#dialog .text'), choices: $('#dialog .choices'), next: $('#dialog .next') };
  let talking = false, typing = null, onNext = null;
  dlg.box.addEventListener('click', () => {
    if (typing) { typing(); return; }
    if (onNext) { const f = onNext; onNext = null; f(); }
  });
  function openDlg(name) {
    dlg.el.classList.remove('hidden'); dlg.name.textContent = name;
    dlg.choices.innerHTML = ''; dlg.next.style.visibility = 'hidden';
  }
  function closeDlg() { dlg.el.classList.add('hidden'); onNext = null; typing = null; }
  function typeText(str) {
    return new Promise(res => {
      let i = 0; dlg.text.textContent = '';
      const done = () => { clearInterval(tm); typing = null; dlg.text.textContent = str; res(); };
      const tm = setInterval(() => { i += 2; dlg.text.textContent = str.slice(0, i); if (i >= str.length) done(); }, 16);
      typing = done;
    });
  }
  async function say(name, text, opts = {}) {
    openDlg(name);
    await typeText(text);
    if (opts.link) {
      const a = document.createElement('a');
      a.className = 'btn link'; a.href = opts.link.url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = opts.link.label;
      a.addEventListener('click', e => { e.stopPropagation(); award('lector'); });
      dlg.choices.appendChild(a);
    }
    dlg.next.style.visibility = 'visible';
    return new Promise(res => { onNext = res; });
  }
  async function choose(name, text, options) {
    openDlg(name);
    await typeText(text);
    return new Promise(res => {
      options.forEach((o, i) => {
        const b = document.createElement('button');
        b.className = 'choice'; b.textContent = o;
        b.addEventListener('click', e => { e.stopPropagation(); dlg.choices.innerHTML = ''; res(i); });
        dlg.choices.appendChild(b);
      });
    });
  }
  async function askCode(name, text) {
    openDlg(name);
    await typeText(text);
    return new Promise(res => {
      const inp = document.createElement('input');
      inp.className = 'codeinput'; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; inp.placeholder = '· · · · · ·';
      const ok = document.createElement('button'); ok.className = 'btn link'; ok.textContent = 'Probar código';
      const no = document.createElement('button'); no.className = 'choice'; no.textContent = 'Todavía no';
      [inp, ok, no].forEach(el => el.addEventListener('click', e => e.stopPropagation()));
      ok.addEventListener('click', () => res(inp.value));
      no.addEventListener('click', () => res(null));
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') res(inp.value); });
      dlg.choices.append(inp, ok, no);
      setTimeout(() => inp.focus(), 50);
    });
  }
  async function run(fn) {
    if (talking) return;
    talking = true; P.path = []; held = null;
    try { await fn(); } finally { closeDlg(); talking = false; save(); renderHUD(); }
  }

  // ================= INTERACCIONES =================
  async function talkStation(p, i) {
    const n = p.npc;
    if (S.met[p.id]) {
      await say(n.name, fill(D.text.alreadyDone, n));
    } else {
      for (const l of n.intro) await say(n.name, fill(l, n));
      S.met[p.id] = true;
      const miss = p.members.filter(m => absent.has(m));
      if (miss.length && n.absentLines) for (const l of n.absentLines) await say(n.name, fill(l, n));
    }
    if (!S.profe && S.project === p.id) { await say(n.name, fill(D.text.ownProject, n)); return; }

    if (!S.solved[p.id]) {
      const q = n.quiz;
      while (true) {
        const order = shuffle(q.options.map((_, k) => k));
        const pick = order[await choose(n.name, fill(q.question, n), order.map(k => q.options[k]))];
        if (q.anyCorrect || pick === q.correct) { await say(n.name, fill(rand(q.ok), n)); break; }
        await say(n.name, fill(rand(q.fail), n));
        if (await choose(n.name, '¿Lo intenta de nuevo?', ['Sí, otra vez', 'Mejor luego']) === 1) return;
      }
      S.solved[p.id] = true;
      const needed = projects.filter(pp => pp.id !== S.project || S.profe);
      if (needed.every(pp => S.solved[pp.id])) award('sabia');
    }

    if (hasPiece(i)) {
      S.known[i] = true;
      await say(n.name, fill(D.text.gotPiece, n, { n: i + 1, total: projects.length, piece: pieceOf(i) }));
    } else {
      const h = holderOf(i);
      S.hints[i] = h;
      await say(n.name, fill(D.text.noPiece, n, { holder: h }));
    }
    renderHUD();
    const url = n.article && doiUrl(n.article.doi);
    if (url) await say(n.name, fill(n.article.pitch, n) + '\n\n' + n.article.title, { link: { label: '📄 Leer el artículo', url } });
  }

  async function talkObject(p) {
    await say(p.emoji + ' ' + p.name, `Cosas del proyecto de ${p.members.join(' y ')}. Mejor hable con ${p.npc.name}.`);
  }

  async function talkExtra(x) {
    S.count[x.id] = (S.count[x.id] || 0) + 1;
    const c = S.count[x.id];
    const line = x.lines[(c - 1) % x.lines.length];
    await say(x.name, fill(line, x));
    if (x.id === 'cafetera' && c >= 5) award('cafeina');
    if (x.id === 'reviewer' && c >= 3) award('reviewer');
  }

  async function talkDoor() {
    if (S.done) { showPrize(); return; }
    await say(D.door.name, D.door.locked);
  }

  async function talkProfe() {
    const pf = D.profe;
    if (S.done) { await say(pf.name, fill(pf.done, pf)); showPrize(); return; }
    if (!S.met.profe) { for (const l of pf.intro) await say(pf.name, fill(l, pf)); S.met.profe = true; }
    else await say(pf.name, fill(rand(pf.again), pf));
    const code = await askCode(pf.name, fill(pf.ask, pf));
    if (code === null) return;
    if (norm(code) === norm(codeWord())) {
      S.done = true; S.end = S.end || Date.now();
      award('escape');
      for (const l of pf.win) await say(pf.name, fill(l, pf));
      showPrize();
    } else {
      await say(pf.name, fill(rand(pf.wrong), pf));
    }
  }

  // ================= LOGROS / TOAST =================
  let toastTm = null;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTm); toastTm = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function award(id) {
    if (!S || S.ach.includes(id)) return;
    const a = D.achievements.find(a => a.id === id); if (!a) return;
    S.ach.push(id); save(); toast('Logro: ' + a.name);
  }

  // ================= HUD =================
  function renderHUD() {
    if (!S) return;
    const el = $('#slots'); el.innerHTML = '';
    projects.forEach((p, i) => {
      const d = document.createElement('div');
      const have = S.known[i];
      const mine = !S.profe && S.project === p.id;
      d.className = 'slot' + (have ? ' have' : '') + (mine ? ' mine' : '');
      const who = have ? '' : (S.hints[i] ? '→ ' + S.hints[i] : (mine ? 'tuyo' : ''));
      d.innerHTML = `<div class="em">${p.emoji}</div><div class="pc">${have ? pieceOf(i) : '?'}</div><div class="who">${who}</div>`;
      d.addEventListener('click', () => {
        if (have) toast(`${p.emoji} Pieza ${i + 1}: «${pieceOf(i)}»`);
        else if (S.hints[i]) toast(`${p.emoji} Pieza ${i + 1}: la tiene ${S.hints[i]}`);
        else if (mine) toast(`${p.emoji} Es su proyecto: otra persona debe conseguir esta pieza.`);
        else toast(`${p.emoji} Pieza ${i + 1}: hable con ${p.npc.name}`);
      });
      el.appendChild(d);
    });
  }

  // ================= PANTALLAS =================
  function showStart() {
    const el = $('#start'); el.classList.remove('hidden');
    let html = `<div class="inner"><h1>${D.title}</h1><h2>${D.subtitle}</h2><p>¿Quién juega?</p><div class="grid">`;
    roster.forEach(r => {
      const p = projects[projIdx(r.project)];
      if (r.absent) html += `<button class="pbtn dead" disabled>💀 ${r.name}<small>no vino</small></button>`;
      else html += `<button class="pbtn" data-k="${players.indexOf(r)}">${r.name}<small>${p.emoji} ${p.name}</small></button>`;
    });
    if (isProfeURL) html += `<button class="pbtn ghost" data-k="profe">🧪 Modo profe (todas las piezas)</button>`;
    html += `</div></div>`;
    el.innerHTML = html;
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => newGame(b.dataset.k)));
  }
  function newGame(k) {
    const pl = k === 'profe' ? { name: 'Profe', project: null, group: 0, pieces: projects.map((_, i) => i) } : players[+k];
    S = { name: pl.name, project: pl.project, group: pl.group, profe: k === 'profe', pieces: pl.pieces.slice(),
      met: {}, solved: {}, known: {}, hints: {}, count: {}, ach: [], start: Date.now(), end: null, done: false, pos: null };
    Object.assign(P, { x: 5, y: 13, fx: 5, fy: 13, t: 1, dir: 'up', path: [], pending: null });
    $('#start').classList.add('hidden');
    save(); renderHUD();
    run(async () => { for (const l of D.text.intro) await say('📢 Narrador', fill(l, null)); });
  }
  function resume(saved) {
    S = saved;
    if (S.pos) Object.assign(P, { x: S.pos.x, y: S.pos.y, fx: S.pos.x, fy: S.pos.y, dir: S.pos.dir || 'up' });
    $('#start').classList.add('hidden'); renderHUD();
  }
  const fmtTime = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)} min ${s % 60} s`; };

  function showNotes() {
    const el = $('#notes'); el.classList.remove('hidden');
    let h = `<div class="inner"><h1>Notas</h1><h2>${S.name}${S.profe ? '' : ' · ' + projects[projIdx(S.project)].name}</h2>`;
    h += `<h3>Piezas del código</h3>`;
    projects.forEach((p, i) => {
      const st = S.known[i] ? `«${pieceOf(i)}»` : S.hints[i] ? `la tiene ${S.hints[i]}` : (!S.profe && S.project === p.id) ? 'su proyecto: ¡que otra la consiga!' : 'pendiente';
      h += `<div class="row"><span>${i + 1}. ${p.emoji} ${p.npc.name}</span><span class="r">${st}</span></div>`;
    });
    h += `<h3>Logros</h3>`;
    D.achievements.forEach(a => { h += `<div class="ach ${S.ach.includes(a.id) ? '' : 'off'}"><b>${a.name}</b><br><small>${a.desc}</small></div>`; });
    h += `<h3>Tiempo</h3><p>${fmtTime((S.end || Date.now()) - S.start)}</p>`;
    h += `<div class="grid" style="margin-top:20px"><button class="pbtn primary" id="nclose">Volver a la sala</button><button class="pbtn ghost" id="nreset">Cambiar jugadora / reiniciar</button></div></div>`;
    el.innerHTML = h;
    $('#nclose').onclick = () => el.classList.add('hidden');
    $('#nreset').onclick = () => {
      const b = $('#nreset');
      if (b.dataset.sure) { store.clear(); S = null; el.classList.add('hidden'); showStart(); }
      else { b.dataset.sure = 1; b.textContent = '¿Seguro? Se borra el progreso. Toque otra vez.'; }
    };
  }
  function showPrize() {
    const el = $('#prize'); el.classList.remove('hidden');
    const got = D.achievements.filter(a => S.ach.includes(a.id)).map(a => a.name).join('<br>');
    el.innerHTML = `<div class="inner"><h1>${D.prize.title}</h1><div class="bigcode">${codeWord()}</div>
      <p>${myCode().prize || ''}</p><p>${D.prize.text}</p><h3>${S.name}</h3><p>Tiempo: ${fmtTime(S.end - S.start)}</p><p>${got}</p>
      <div class="grid" style="margin-top:20px"><button class="pbtn primary" id="pclose">Volver a la sala</button></div></div>`;
    $('#pclose').onclick = () => el.classList.add('hidden');
  }
  $('#btnNotes').addEventListener('click', () => S && showNotes());

  // ================= MOVIMIENTO =================
  let held = null;
  function bfs(sx, sy, goal) {
    const key = (x, y) => y * COLS + x, prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      if (goal(x, y)) {
        const path = []; let k = key(x, y);
        while (k !== key(sx, sy)) { path.unshift({ x: k % COLS, y: Math.floor(k / COLS) }); k = prev.get(k); }
        return path;
      }
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = x + dx, ny = y + dy, nk = key(nx, ny);
        if (!prev.has(nk) && !blocked(nx, ny)) { prev.set(nk, key(x, y)); q.push([nx, ny]); }
      }
    }
    return null;
  }
  const adjacent = (a, e) => Math.abs(a.x - e.x) + Math.abs(a.y - e.y) === 1;
  function faceTo(e) {
    const dx = e.x - P.x, dy = e.y - P.y;
    P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (e.kind === 'npc') e.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[P.dir];
  }
  function interact(e) { faceTo(e); run(e.talk); }
  function goTo(tx, ty) {
    if (talking || !S) return;
    const e = entityAt(tx, ty);
    if (e) {
      if (adjacent(P, e) && P.t >= 1) { interact(e); return; }
      const path = bfs(P.x, P.y, (x, y) => adjacent({ x, y }, e));
      if (path) { P.path = path; P.pending = e; }
    } else if (!isWall(tx, ty)) {
      const path = bfs(P.x, P.y, (x, y) => x === tx && y === ty);
      if (path) { P.path = path; P.pending = null; }
    }
  }
  function pressA() {
    if (!S) return;
    if (talking) { dlg.box.click(); return; }
    const [dx, dy] = DIRS[P.dir];
    const e = entityAt(P.x + dx, P.y + dy);
    if (e) interact(e);
  }
  function update(dt) {
    if (P.t < 1) {
      P.t = Math.min(1, P.t + dt * SPEED); P.step += dt * SPEED;
      if (P.t >= 1) {
        P.fx = P.x; P.fy = P.y;
        if (!P.path.length && P.pending) { const e = P.pending; P.pending = null; interact(e); }
      }
      return;
    }
    if (talking || !S) return;
    let dir = null;
    if (held) { dir = held; P.path = []; P.pending = null; }
    else if (P.path.length) {
      const n = P.path.shift();
      dir = Object.keys(DIRS).find(k => DIRS[k][0] === n.x - P.x && DIRS[k][1] === n.y - P.y);
    }
    if (!dir) return;
    P.dir = dir;
    const [dx, dy] = DIRS[dir], nx = P.x + dx, ny = P.y + dy;
    if (!blocked(nx, ny)) { P.fx = P.x; P.fy = P.y; P.x = nx; P.y = ny; P.t = 0; }
    else { P.path = []; }
  }

  // ================= RENDER =================
  function drawPerson(px, py, look, dir, bob, walkPhase) {
    const s = T / 16;
    const R = (gx, gy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(px + gx * s), Math.round(py + gy * s + bob), Math.ceil(w * s), Math.ceil(h * s)); };
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(px + 8 * s, py + 15.3 * s, 5 * s, 1.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    const l = walkPhase ? 1 : 0;
    R(5, 12, 2, 4 - l, look.pants); R(9, 12, 2, 3 + l, look.pants);
    R(4, 8, 8, 5, look.shirt);
    R(3, 9, 1, 3, look.skin); R(12, 9, 1, 3, look.skin);
    R(4, 2, 8, 7, look.skin);
    if (dir === 'up') R(4, 1, 8, 7, look.hair);
    else {
      R(4, 1, 8, 3, look.hair); R(4, 3, 1, 3, look.hair); R(11, 3, 1, 3, look.hair);
      const eye = '#1E1C27';
      if (dir === 'down') { R(6, 5, 1, 2, eye); R(9, 5, 1, 2, eye); }
      if (dir === 'left') { R(5, 5, 1, 2, eye); R(8, 5, 1, 2, eye); R(9, 1, 3, 5, look.hair); }
      if (dir === 'right') { R(7, 5, 1, 2, eye); R(10, 5, 1, 2, eye); R(4, 1, 3, 5, look.hair); }
    }
    if (look.hat) { R(3, 1, 10, 1, look.hat); R(5, -1, 6, 2, look.hat); }
  }
  function drawEmoji(e, x, y, scale = .78) {
    ctx.font = `${Math.floor(T * scale)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e, x * T + T / 2, y * T + T / 2 + T * .04);
  }
  function bubble(x, y, txt, color, t) {
    const cx = x * T + T / 2, cy = y * T - T * .25 + Math.sin(t * 5) * 2;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, T * .22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.floor(T * .3)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, cx, cy + 1);
  }
  function draw(time) {
    const t = time / 1000;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // piso y paredes
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (isWall(x, y)) {
        ctx.fillStyle = PAL.wall; ctx.fillRect(x * T, y * T, T, T);
        if (y === 0) { ctx.fillStyle = PAL.wallTop; ctx.fillRect(x * T, y * T + T * .7, T, T * .3); }
      } else {
        ctx.fillStyle = (x + y) % 2 ? PAL.floorA : PAL.floorB; ctx.fillRect(x * T, y * T, T, T);
      }
    }
    // zonas de proyecto
    projects.forEach(p => {
      const z = p.zone; ctx.globalAlpha = .2; ctx.fillStyle = p.color;
      ctx.fillRect(z.x * T, z.y * T, z.w * T, z.h * T); ctx.globalAlpha = 1;
      ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.strokeRect(z.x * T + 1, z.y * T + 1, z.w * T - 2, z.h * T - 2); ctx.setLineDash([]);
    });
    // puerta
    ctx.fillStyle = S && S.done ? PAL.doorOpen : PAL.door;
    ctx.fillRect(door.x * T + T * .12, door.y * T + T * .1, T * .76, T * .9);
    if (!(S && S.done)) drawEmoji('🔒', door.x, door.y, .45);
    // entidades ordenadas por y
    const list = entities.filter(e => visible(e) && e.kind !== 'door').map(e => ({ e, y: e.y }));
    list.push({ e: null, y: P.fy + (P.y - P.fy) * P.t });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      const e = it.e;
      if (!e) {
        const px = (P.fx + (P.x - P.fx) * P.t) * T, py = (P.fy + (P.y - P.fy) * P.t) * T;
        const walking = P.t < 1 || P.path.length;
        drawPerson(px, py, { skin: '#E8B796', hair: '#3A2A20', shirt: PAL.accent, pants: '#3D405B' }, P.dir, 0, walking && Math.floor(P.step * 2) % 2);
        continue;
      }
      if (e.kind === 'obj') drawEmoji(e.e, e.x, e.y);
      else drawPerson(e.x * T, e.y * T, e.npc.look, e.dir || 'down', Math.round(Math.sin(t * 2 + e.x) * 0.8), 0);
      // indicadores
      if (S && e.isProfe && !S.done) bubble(e.x, e.y, '!', PAL.accent, t);
      if (S && e.project) {
        const mine = !S.profe && S.project === e.project.id;
        if (S.known[e.idx]) bubble(e.x, e.y, '✓', '#81B29A', t);
        else if (!mine && !S.solved[e.project.id]) bubble(e.x, e.y, '!', PAL.accent, t);
      }
    }
  }

  // ================= TAMAÑO / INPUT =================
  function resize() {
    const st = $('#stage').getBoundingClientRect();
    T = Math.max(16, Math.floor(Math.min((st.width - 8) / COLS, (st.height - 8) / ROWS)));
    DPR = window.devicePixelRatio || 1;
    canvas.style.width = COLS * T + 'px'; canvas.style.height = ROWS * T + 'px';
    canvas.width = COLS * T * DPR; canvas.height = ROWS * T * DPR;
  }
  window.addEventListener('resize', resize);

  canvas.addEventListener('pointerdown', ev => {
    const r = canvas.getBoundingClientRect();
    goTo(Math.floor((ev.clientX - r.left) / T), Math.floor((ev.clientY - r.top) / T));
  });
  document.querySelectorAll('.d').forEach(b => {
    const dir = b.dataset.dir;
    b.addEventListener('pointerdown', e => { e.preventDefault(); held = dir; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { if (held === dir) held = null; }));
  });
  $('#btnA').addEventListener('click', pressA);
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (KEYS[e.key]) { held = KEYS[e.key]; e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pressA(); }
  });
  window.addEventListener('keyup', e => { if (KEYS[e.key] === held) held = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  // ================= LOOP =================
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    update(dt); draw(now);
    requestAnimationFrame(loop);
  }
  resize();
  const saved = store.get();
  if (saved && saved.name) { showStart(); resume(saved); } else showStart();
  requestAnimationFrame(loop);

  // Para depurar desde la consola
  window.__lab = { players: players.map(p => ({ name: p.name, project: p.project, group: p.group, code: codes[p.group].pieces.join(''), pieces: p.pieces })) };
})();
