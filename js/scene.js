// 수칙서 괴담 시험판: 방 장면 (띠와 바디캠이 같이 씀)
window.SCENE = (() => {
  const { W, H, cv, R } = ART;
  const DARK = { calm: 0.35, tense: 0.6, event: 0.93 };
  const STATUE = { x: 214, y: 46 };
  const K = 2; // 방 그림은 2배 해상도로 그린다

  function staffAt(m, i, tau) {
    const k = m.kf[i]; let a = k[0], b = null;
    for (let j = 0; j < k.length; j++) if (k[j].t <= tau) { a = k[j]; b = k[j + 1] || null; }
    let x = a.x, y = a.y;
    if (b && b.t > a.t) { const f = Math.min(1, (tau - a.t) / (b.t - a.t)); x = a.x + (b.x - a.x) * f; y = a.y + (b.y - a.y) * f; }
    return { x, y, st: a.st, a: a.a, v: Math.floor(a.t * 997) % 2, since: tau - a.t, dir: b ? Math.sign(b.x - a.x) : 0 };
  }
  // 지금 사건 단계
  function phase(m, tau) {
    if (!m) return { st: 'calm' };
    for (const e of m.ev) {
      if (e.kind !== 'ev' && e.kind !== 'exit') continue;
      if (tau >= e.t - 0.045 && tau < e.t) return { st: 'tense', e };
      if (tau >= e.t && tau < e.t + 0.05) return { st: e.kind === 'exit' && e.res === 'pass' ? 'tense' : 'event', e, k: (tau - e.t) / 0.05 };
    }
    return { st: 'calm' };
  }
  function statuePos(m, tau) {
    const st0 = D.ROOMS.lobby.statue || [STATUE.x, STATUE.y];
    let x = st0[0], y = st0[1];
    if (!m || m.r !== 'lobby') return { x, y };
    for (const e of m.ev) {
      if ((e.kind !== 'ev' && e.kind !== 'exit') || tau < e.t) continue;
      const steps = Math.min(e.res === 'pass' ? 1 : 5, Math.floor((tau - e.t) / 0.009) + 1);
      let tx = 0, n = 0; for (let i = 0; i < 2; i++) { const s = staffAt(m, i, e.t); tx += s.x; n++; }
      const dir = Math.sign(tx / n - x) || -1; x += dir * steps * 7; y = Math.min(62, y + steps * 2);
    }
    return { x, y };
  }

  // 방마다 사건 때 바뀌는 배경 상태
  function roomEv(r, ph, t) {
    const e = ph.e, on = ph.st === 'event', ln = e && e.line;
    if (r === 'stairs') return { floorNo: '3', hot: ln === 'S1' && ph.st !== 'calm' && Math.floor(t * 4) % 2 };
    if (r === 'duty') return { clock: ln === 'D2' && ph.st !== 'calm' ? 3 : 2, extra: ln === 'D1' };
    if (r === 'hall') return { twoDoors: ln === 'H2' && on };
    if (r === 'lost') return { knock: ln === 'O2' && ph.st !== 'calm' ? 9 : ln === 'O1' && on ? 4 : 0, umbs: ln === 'O3' && on ? 4 : 3 };
    if (r === 'lift') return { open: ln === 'E1' && ph.st !== 'calm' ? 1 : ln === 'E3' && on ? 0.6 : 0, floorNo: ln === 'E1' && on ? String(Math.max(0, 9 - Math.floor(t * 3) % 10)) : '4' };
    if (r === 'counter') return { heat: !(ln === 'C1' && ph.st !== 'calm') };
    if (r === 'desk') return { turn: ln === 'K2' && ph.st !== 'calm', red: ln === 'K1' && ph.st !== 'calm' };
    return {};
  }
  // 괴이가 직접 보이는 순간 (전신은 안 보여 줌: 그림자·실루엣·흔적만)
  function FX(x, r, ph, t, people) {
    const e = ph.e, ln = e && e.line, hot = ph.st !== 'calm';
    if (r === 'duty' && ln === 'D1' && hot) ART.stranger(x, 232, 36, 1, ph.st === 'event' ? 1 : 0.6);
    if (r === 'duty' && ln === 'D2' && hot && Math.floor(t * 3) % 3 === 0) { ART.R(x, 236, 14, 5, 1, '#f4efe2'); ART.R(x, 237, 16, 3, 1, '#f4efe2'); }
    if (r === 'counter' && ln === 'C2' && hot) ART.stranger(x, 281, 24, 0.7, 0.75);
    if (r === 'counter' && (ln === 'C1' && hot || ln === 'C3' && hot)) for (const pp of people) if (pp && pp.st !== 'dead' && Math.floor(t * 2 + pp.x) % 2) { const top = pp.y - 22 * ART.depth(pp.y); ART.R(x, pp.x + 3, top, 4, 2, 'rgba(240,248,255,.85)'); ART.R(x, pp.x + 6, top - 2, 3, 2, 'rgba(240,248,255,.55)'); }
    if (r === 'lift' && ln === 'E1' && hot) for (let i = 0; i < 6; i++) { const k = (t * 0.6 + i / 6) % 1; ART.R(x, 150 + i * 4 + Math.sin(t * 2 + i) * 6, 10 + k * 60, 2, 1, '#ffffff'); }
    if (r === 'lift' && ln === 'E2' && hot) ART.stranger(x, 236, 28, 0.6, 0.5);
    if (r === 'hall' && ln === 'H1' && ph.st === 'event') ART.stranger(x, 173 + Math.sin(t) * 2, 30, 0.8, 0.35);
    if (r === 'stairs' && ln === 'S2' && ph.st === 'event') ART.stranger(x, 120, 22, 0.6, 0.3);
    if (r === 'desk' && ln === 'K1' && hot) { ART.R(x, 191, 18, 13, 1, Math.floor(t * 4) % 2 ? '#c8281c' : '#5a1010'); }
  }

  // 수색 중 주변 효과: 방마다 손에 걸리는 물건이 다르다
  const FOUND = { lobby: ['#b8b2a4', 2, 1], wait: ['#f4efe2', 3, 2], mirror: ['#9fd0e8', 1, 2], stairs: ['#2a2420', 3, 2], duty: ['#efe6cf', 3, 3],
    hall: ['#e8f2c8', 2, 2], lost: ['#8a6a44', 3, 3], lift: ['#ffffff', 2, 1], counter: ['#d8f0ff', 3, 1], desk: ['#2a5aa8', 3, 1] };
  function searchFx(x, r, pp, t) {
    const d = ART.depth(pp.y), dir = pp.flip ? -1 : 1, k = Math.floor(t * 6) % 2, v = pp.v || 0;
    if (pp.a === 'probe') { const [c, w, h] = FOUND[r] || FOUND.lobby; ART.R(x, pp.x + dir * 6 * d, pp.y - 2, w, h, c); if (k) ART.R(x, pp.x + dir * (8 + k) * d, pp.y - 4, 1, 1, 'rgba(220,210,190,.7)'); }
    if (pp.a === 'chase' && v === 1) for (let i = 0; i < 4; i++) ART.R(x, pp.x + dir * (5 + i * 2) * d, pp.y - 8 + ((t * 30 + i * 3) % 8), 1, 1, '#f4f4f4');
    if (pp.a === 'chase' && v === 0) for (let i = 0; i < 3; i++) { const a = 0.4 + 0.4 * Math.sin(t * 4 + i); ART.R(x, pp.x + dir * (10 + i * 9) * d, pp.y - 1, 2, 1, `rgba(140,255,190,${a})`); }
    if (pp.a === 'note' && v === 1 && Math.floor(t * 4) % 3 === 0) { x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(pp.x + dir * 6, pp.y - 18 * d, 0, pp.x + dir * 6, pp.y - 18 * d, 26); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(pp.x - 30, pp.y - 46, 60, 50); x.globalCompositeOperation = 'source-over'; }
  }

  // 방 하나 그리기. opts: {mission, tau, t(실시간 초), staffInfo:[{face,grade,tag,contam}], idle, knock, outline}
  function draw(key, r, opts) {
    const [c, x] = cv(key, W * K, H * K); x.setTransform(K, 0, 0, K, 0, 0);
    const m = opts.mission, tau = opts.tau || 0, t = opts.t || 0;
    const P = ART.PAL[r], RD = D.ROOMS[r], img = RD.img && ART.IMG[RD.img];
    const useImg = img && img.complete && img.naturalWidth > 0;
    const EL = RD.elev || [22, 42];
    const ph = phase(m, tau);
    const flickerOff = ph.st === 'event' ? (Math.floor(t * 7) % 3 === 0) : ph.st === 'tense' ? (Math.sin(t * 23) > 0.85) : false;
    // 배경
    let ledEv = null;
    if (r === 'wait' && ph.e) ledEv = ph.e.kind === 'exit' ? { num: '044', hot: ph.st === 'event' } : { num: '000', hot: true };
    if (useImg) { x.imageSmoothingEnabled = true; x.drawImage(img, 0, 0, W, H); x.imageSmoothingEnabled = false; }
    else if (ART.BACK[r]) ART.BACK[r](x, P, t, roomEv(r, ph, t));
    else if (r === 'lobby') ART.backLobby(x, P, t);
    else if (r === 'wait') ART.backWait(x, P, t, ledEv);
    else ART.backMirror(x, P, t);

    if (useImg && r === 'lobby') {
      // 빨간 전광판: 귀환까지 남은 시간 카운트다운
      const left = opts.left == null ? null : Math.max(0, opts.left);
      R(x, 84, 11, 34, 11, '#120404'); R(x, 84, 11, 34, 1, '#4a1410'); R(x, 84, 21, 34, 1, '#4a1410');
      x.setTransform(1, 0, 0, 1, 0, 0);
      const s2 = left == null ? '--:--' : `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
      const col = left != null && left <= 10 && Math.floor(t * 4) % 2 ? '#ffb0a0' : '#ff3b2f';
      let dx = 84 * K + 6; const dy = 12 * K + 2;
      x.shadowColor = '#ff2a1a'; x.shadowBlur = 6;
      for (const ch of s2) { if (ch === ':') { if (Math.floor(t * 2) % 2) { R(x, dx, dy + 4, 3, 3, col); R(x, dx, dy + 10, 3, 3, col); } dx += 7; continue; } if (ch === '-') { R(x, dx, dy + 7, 9, 3, '#5a1a14'); dx += 13; continue; } ART.digits(x, ch, dx, dy, col, 3); dx += 13; }
      x.shadowBlur = 0;
      x.setTransform(K, 0, 0, K, 0, 0);
    }
    // 사람 위치
    const people = [];
    if (m) for (let i = 0; i < m.team.length; i++) {
      const s = staffAt(m, i, tau), info = (opts.staffInfo || [])[i] || {};
      if (s.st === 'in' || s.st === 'gone') { people.push(null); continue; }
      const pp = { x: s.x, y: s.y, st: s.st, a: s.a, t, face: info.face, tag: info.tag, item: (info.grade || 0) === 0 ? 'torch' : 'clip', grade: info.grade || 0, lv: info.lv || 1, flip: s.dir < 0, seed: i * 7,
        noblink: info.contam && info.contamKind === 'noblink', ticket: info.contam && info.contamKind === 'ticket', tagFlip: info.contam && info.contamKind === 'flip' , ck: [info.gk, info.contam ? info.contamKind : null].filter(Boolean) };
      if (s.st === 'vanish') pp.fade = Math.max(0, 1 - s.since / 0.02);
      if (s.st === 'back') pp.flip = false;
      if (s.st === 'search') { pp.v = s.v; if (s.a === 'look' && s.v === 0) pp.flip = Math.floor(t * 1.2 + i) % 2 === 1; }
      people.push(pp);
    }
    // 안정화한 방: 상주 직원이 천천히 순찰하며 점검 (CCTV용)
    if (!m && opts.workers) opts.workers.forEach((w, i) => {
      const p2 = t * 0.22 + i * 2.3, cyc = p2 % 5, st = cyc < 3.2 ? 'walk' : 'search', sw = Math.sin(p2 * 0.9);
      people.push({ x: 120 + i * 46 + sw * 34, y: 52 + i * 9, st, a: ['look', 'probe', 'note', 'chase'][i % 4], v: i % 2, t, face: w.face, tag: w.tag, grade: w.grade, lv: 1, item: w.grade ? 'clip' : 'torch', flip: Math.cos(p2 * 0.9) < 0, seed: i * 5 });
    });
    // 엘리베이터 문
    let open = 0;
    if (m) {
      if (tau < 0.035) open = 1 - tau / 0.035;
      for (let i = 0; i < m.team.length; i++) { const s = staffAt(m, i, tau); if ((s.st === 'run' || s.st === 'back') && Math.abs(s.x - EL[0]) < 24) open = 1; if (s.st === 'in' && s.since < 0.02) open = 1 - s.since / 0.02; }
    }
    if (opts.knock) open = 0.18 + 0.05 * Math.sin(t * 3);
    if (open > 0) {
      if (useImg) {
        const o = Math.max(1, Math.round(open * 7));
        R(x, EL[0] - o, 27, o * 2, 19, '#2a2418'); R(x, EL[0] - o, 27, o * 2, 2, '#ffe9a8');
        if (opts.knock) { R(x, EL[0] - 1, 31, 3, 3, '#050505'); R(x, EL[0] - 2, 34, 5, 11, '#050505'); }
      } else {
        ART.elevator(x, P, open, RD.floor || '1');
        if (opts.knock) { R(x, 21, 16, 4, 4, '#0a0a0a'); R(x, 20, 20, 6, 12, '#0a0a0a'); }
      }
    }

    // 괴이
    if (r === 'lobby') { const sp = statuePos(m, tau); if (useImg) x.filter = 'brightness(.62) saturate(.5) hue-rotate(160deg)'; ART.statue(x, Math.round(sp.x), Math.round(sp.y)); x.filter = 'none'; }
    FX(x, r, ph, t, people);
    if (r === 'mirror') { const lag = ph.st === 'event' ? 10 : ph.st === 'tense' ? 4 : 0; ART.reflections(x, people, lag); }

    // 직원 (깊이 순서로)
    const order = people.map((p, i) => [p, i]).filter(a => a[0]).sort((a, b) => a[0].y - b[0].y);
    for (const [pp] of order) ART.person(x, pp.x, pp.y, pp);
    for (const [pp] of order) if (pp.st === 'search') searchFx(x, r, pp, t);

    // 앞 층: 기둥·화분 / 의자 / 젖은 바닥 표지
    if (!useImg) front(x, r, t);

    // 어둠
    let dk = opts.idle ? 0.55 : DARK[ph.st];
    if (r === 'hall' && ph.st === 'event' && ph.e && ph.e.kind === 'ev') dk = 0.985;
    const [mk, mx] = cv(key + 'd', W, H);
    mx.fillStyle = `rgba(3,5,10,${dk})`; mx.fillRect(0, 0, W, H); mx.globalCompositeOperation = 'destination-out';
    const glow = (gx, gy, rr, a) => { const g = mx.createRadialGradient(gx, gy, 0, gx, gy, rr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); mx.fillStyle = g; mx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2); };
    const lamps = RD.lamps || [[72, 8], [142, 8], [212, 8], [282, 8]];
    if (!flickerOff) for (const [lx, ly] of lamps) glow(lx, ly, 26, ph.st === 'event' ? 0.2 : 0.5);
    glow(EL[0], 30, 16, 0.4);
    if (useImg && r === 'lobby') glow(100, 18, 14, 0.7);
    // 손전등
    let beam = null;
    const holder = people[1];
    if (holder && holder.st !== 'dead' && holder.st !== 'vanish' && !flickerOff && !opts.idle) {
      const bx = holder.x + (holder.flip ? -5 : 5), by = holder.y - 13 * ART.depth(holder.y);
      let tx = bx + (holder.flip ? -70 : 70), ty = holder.y - 8;
      if (r === 'lobby') { const sp = statuePos(m, tau); if (Math.abs(sp.x - bx) < 110) { tx = sp.x; ty = sp.y - 18; } }
      else if (people[0] && people[0].st === 'search') { tx = people[0].x; ty = people[0].y - 6; }
      beam = [bx, by, tx, ty];
      mx.fillStyle = 'rgba(0,0,0,.95)'; mx.beginPath(); mx.moveTo(bx, by); mx.lineTo(tx + 6, ty - 16); mx.lineTo(tx + 6, ty + 14); mx.fill();
    }
    for (const pp of people) if (pp) glow(pp.x, pp.y - 10, 13, 0.55);
    x.drawImage(mk, 0, 0);
    if (beam) { x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,226,160,.14)'; x.beginPath(); x.moveTo(beam[0], beam[1]); x.lineTo(beam[2] + 6, beam[3] - 16); x.lineTo(beam[2] + 6, beam[3] + 14); x.fill(); x.globalCompositeOperation = 'source-over'; }

    if (opts.outline !== false) {
      // 어둠 속에서도 보이는 직원 테두리·명찰·표시
      const [sl, sx] = cv(key + 's', W, H);
      for (const [pp] of order) if (pp.st !== 'vanish') ART.person(sx, pp.x, pp.y, { ...pp });
      const [rg, rx] = cv(key + 'r', W, H);
      for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rx.drawImage(sl, a, b);
      rx.globalCompositeOperation = 'source-in'; rx.fillStyle = ph.st === 'event' ? '#ffd0c8' : '#d8e6ff'; rx.fillRect(0, 0, W, H);
      rx.globalCompositeOperation = 'destination-out'; rx.drawImage(sl, 0, 0);
      x.globalAlpha = ph.st === 'calm' ? 0.45 : 0.9; x.drawImage(rg, 0, 0); x.globalAlpha = 1;
      if (r === 'lobby' && ph.st === 'event') {
        const sp = statuePos(m, tau); const [ss, ssx] = cv(key + 'st', W, H); ART.statue(ssx, Math.round(sp.x), Math.round(sp.y));
        const [r2, r2x] = cv(key + 'r2', W, H); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) r2x.drawImage(ss, a, b);
        r2x.globalCompositeOperation = 'source-in'; r2x.fillStyle = '#ff4a3a'; r2x.fillRect(0, 0, W, H); r2x.globalCompositeOperation = 'destination-out'; r2x.drawImage(ss, 0, 0);
        x.globalAlpha = flickerOff ? 0.9 : 0.35; x.drawImage(r2, 0, 0); x.globalAlpha = 1;
      }
      // ? ! 표시
      for (const [pp] of order) {
        const top = Math.round(pp.y - 26 * ART.depth(pp.y) - 8);
        if (pp.st === 'search') ART.bubble(x, Math.floor(t * 2) % 2 && pp.found ? '!' : '?', pp.x, top, '#ffd54a');
        if (pp.st === 'tense') ART.bubble(x, '!', pp.x, top, ph.st === 'event' ? '#ff4a3a' : '#ffd54a');
        if (pp.st === 'run') ART.bubble(x, '!', pp.x, top, '#ff4a3a');
      }
    }
    if (r === 'wait' && ph.st === 'event' && ph.e && ph.e.kind === 'ev') {
      // 딩동 말풍선
      R(x, 168, 23, 30, 9, '#f4efe2'); R(x, 172, 32, 3, 2, '#f4efe2');
      ART.digits(x, '0', 172, 25, '#c83a2a'); R(x, 178, 26, 16, 1, '#2a2a2a'); R(x, 178, 28, 12, 1, '#2a2a2a');
    }
    if (opts.knock) {
      const k = Math.floor(t * 3) % 3 !== 2;
      const bx = EL[0] + 8;
      if (k) { R(x, bx, 10, 18, 9, '#f4efe2'); R(x, bx + 2, 19, 3, 2, '#f4efe2'); for (let i = 0; i < 2; i++) { R(x, bx + 3 + i * 7, 12, 4, 1, '#2a2a2a'); R(x, bx + 4 + i * 7, 13, 2, 4, '#2a2a2a'); } }
    }
    return { c, ph, people, flickerOff };
  }

  function front(x, r, t) {
    const sw = Math.sin(t * 1.3) * 1.2;
    if (r === 'lobby') {
      R(x, 296, 0, 24, 80, ART.C.pillar); R(x, 296, 0, 4, 80, ART.C.pillarL); R(x, 312, 0, 8, 80, ART.C.pillarD);
      const leaves = [[60, 66, 4, 11, -.5], [72, 64, 4, 12, .5], [66, 60, 4, 14, 0]];
      leaves.forEach(([a, b, rx, ry, rr], i) => { x.fillStyle = i % 2 ? ART.C.plant2 : ART.C.plant; x.beginPath(); x.ellipse(a + sw * (i % 2 ? 1 : -1) * .5, b, rx, ry, rr + sw * .03, 0, 7); x.fill(); });
      R(x, 56, 72, 22, 3, ART.C.potD); R(x, 58, 75, 18, 5, ART.C.pot);
    } else if (r === 'wait') {
      for (let i = 0; i < 4; i++) { const cx = 230 + i * 22; R(x, cx, 70, 18, 6, '#8a4a4a'); R(x, cx, 76, 19, 4, '#5a2c2c'); }
      R(x, 4, 60, 14, 20, '#3a4a3a'); R(x, 6, 58, 10, 4, '#4a5a4a');
    } else if (r === 'mirror') {
      // 미끄럼 주의 표지
      x.fillStyle = '#e8c23a'; x.beginPath(); x.moveTo(282, 78); x.lineTo(290, 56); x.lineTo(298, 78); x.fill();
      R(x, 289, 64, 2, 6, '#2a2a2a'); R(x, 289, 72, 2, 2, '#2a2a2a');
      R(x, 300, 0, 20, 80, '#5d7a78'); R(x, 300, 0, 3, 80, '#7e9c99');
    }
  }

  // 낡은 감시영상 필터
  function vhs(src, sx, sy, sw, sh, dst, t, red) {
    const [c, x] = cv('vh', sw, sh); x.imageSmoothingEnabled = true; x.drawImage(src, sx * K, sy * K, sw * K, sh * K, 0, 0, sw, sh);
    const im = x.getImageData(0, 0, sw, sh), a = im.data, o = new Uint8ClampedArray(a);
    for (let y = 0; y < sh; y++) for (let i = 0; i < sw; i++) {
      const k = (y * sw + i) * 4, k2 = (y * sw + Math.max(0, i - 1)) * 4;
      const l = (a[k] * .3 + a[k + 1] * .59 + a[k + 2] * .11 - 128) * 1.3 + 140, l2 = (a[k2] * .3 + a[k2 + 1] * .59 + a[k2 + 2] * .11 - 128) * 1.3 + 140, n = (Math.random() - .5) * 34;
      o[k] = l2 * .86 + n + (red ? 34 : 8) + (a[k] - l) * .3; o[k + 1] = l + n + (a[k + 1] - l) * .3; o[k + 2] = l * .78 + n + (a[k + 2] - l) * .3;
    }
    x.putImageData(new ImageData(o, sw, sh), 0, 0);
    const d = dst.getContext('2d'), DW = dst.width, DH = dst.height;
    d.imageSmoothingEnabled = false; d.drawImage(c, 0, 0, DW, DH);
    const band = (t * 90) % (DH + 40) - 20; d.drawImage(dst, 0, band, DW, 14, 8, band, DW, 14); d.fillStyle = 'rgba(255,255,255,.08)'; d.fillRect(0, band, DW, 14);
    for (let y = 0; y < DH; y += 4) { d.fillStyle = 'rgba(0,0,0,.25)'; d.fillRect(0, y, DW, 1); }
    const g = d.createRadialGradient(DW / 2, DH / 2, DH * .35, DW / 2, DH / 2, DW * .6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); d.fillStyle = g; d.fillRect(0, 0, DW, DH);
  }

  return { draw, staffAt, phase, vhs, statuePos };
})();
