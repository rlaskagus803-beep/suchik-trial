// 수칙서 괴담 시험판: 도트 그림 (방, 직원, 괴이, 아이콘, 틀·버튼 텍스처)
window.ART = (() => {
  const W = 320, H = 80;
  const cache = {};
  function cv(key, w, h) {
    let c = cache[key]; if (!c) { c = document.createElement('canvas'); cache[key] = c; }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false; return [c, x];
  }
  const R = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
  const DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
  function digits(x, s, a, b, col, sz = 1) { [...s].forEach((d, i) => { const g = DIG[d]; if (!g) return; for (let k = 0; k < 15; k++) if (g[k] === '1') R(x, a + i * 4 * sz + (k % 3) * sz, b + Math.floor(k / 3) * sz, sz, sz, col); }); }

  const PAL = {
    lobby: { wall: '#6d786f', wall2: '#5f6a61', ceil: '#454d48', trim: '#363c38', lamp: '#eef2e2', floor: '#8d887a', floor2: '#7d786b' },
    wait: { wall: '#7a7262', wall2: '#6a6354', ceil: '#4b463a', trim: '#3a352c', lamp: '#f2ead0', floor: '#6f7a80', floor2: '#626c72' },
    mirror: { wall: '#9fb3b0', wall2: '#8aa09c', ceil: '#56625f', trim: '#43504d', lamp: '#e6f4f0', floor: '#7f8c8c', floor2: '#6e7b7b' },
    stairs: { wall: '#7a8476', wall2: '#626b5f', ceil: '#3f463d', trim: '#353b33', lamp: '#d8f0c8', floor: '#6a6e66', floor2: '#5c6058' },
    duty: { wall: '#76705e', wall2: '#5f5a4a', ceil: '#3e3a2e', trim: '#302c22', lamp: '#f4e4b8', floor: '#5e5246', floor2: '#52473c' },
    hall: { wall: '#4e5a52', wall2: '#3e4842', ceil: '#262c28', trim: '#1e2420', lamp: '#e2f2e6', floor: '#4e544c', floor2: '#444a42' },
    lost: { wall: '#6a6458', wall2: '#58534a', ceil: '#3a362e', trim: '#2c2922', lamp: '#f0e4c4', floor: '#5a5650', floor2: '#4e4a44' },
    lift: { wall: '#5c646a', wall2: '#4e565c', ceil: '#30363a', trim: '#262b2e', lamp: '#e8eef2', floor: '#54585a', floor2: '#484c4e' },
    counter: { wall: '#8aa0a8', wall2: '#768c94', ceil: '#46545a', trim: '#38444a', lamp: '#e8f6ff', floor: '#7a8a90', floor2: '#6c7c82' },
    desk: { wall: '#7e6e58', wall2: '#6a5c48', ceil: '#3e3428', trim: '#30281e', lamp: '#f6e2b0', floor: '#6e6252', floor2: '#615646' },
  };
  const C = { door: '#101314', doorL: '#2c3d3c', sign: '#d8d2bf', ink: '#2a2a2a', ledBg: '#1c0d0c', led: '#ff3b2f', glass: '#8fa7ad', wood: '#8a6644', woodD: '#5b412b', chair: '#3b5a6d', chairD: '#2b4352', stone: '#aaa497', stoneD: '#7a756c', stoneL: '#cbc5b6', uni: '#2f3e58', uni2: '#232f47', pants: '#1d212c', clip: '#e8e4d6', torch: '#c9c9c9', plant: '#3f6e3a', plant2: '#2b502a', pot: '#8d5b3a', potD: '#6d4329', pillar: '#5f6760', pillarL: '#7a837b', pillarD: '#454b46', steel: '#8b9596', steelD: '#5c6566', steelL: '#b9c3c4', shadow: 'rgba(0,0,0,.28)' };

  function floor(x, p) {
    R(x, 0, 33, W, 47, p.floor);
    const vx = 160, vy = -70, ys = []; for (let k = 0; k <= 7; k++) ys.push(33 + 47 * ((k / 7) ** 1.6));
    const X = (i, y) => vx + (160 + i * 34 - vx) * (y - vy) / (80 - vy);
    x.fillStyle = p.floor2;
    for (let k = 0; k < 7; k++) for (let i = -12; i < 12; i++) {
      if ((i + k) % 2 === 0) continue; const y0 = ys[k], y1 = ys[k + 1];
      x.beginPath(); x.moveTo(X(i, y0), y0); x.lineTo(X(i + 1, y0), y0); x.lineTo(X(i + 1, y1), y1); x.lineTo(X(i, y1), y1); x.fill();
    }
  }
  function elevator(x, p, open, floorNo) {
    R(x, 6, 7, 34, 27, p.trim); R(x, 8, 9, 30, 25, C.steelD);
    const o = Math.round(open * 13);
    R(x, 9, 10, 14 - o, 24, C.steel); R(x, 23 + o, 10, 14 - o, 24, C.steel);
    if (o > 0) R(x, 23 - o, 10, o * 2, 24, '#2a2418');
    if (o > 0) R(x, 23 - o, 10, o * 2, 3, '#ffe9a8');
    R(x, 22 - o, 10, 1, 24, C.steelL); R(x, 23 + o, 10, 1, 24, C.steelD);
    R(x, 14, 3, 18, 5, C.ledBg); digits(x, floorNo || '1', 21, 4, '#ffb03a');
    R(x, 41, 18, 3, 6, C.steelD); R(x, 42, 19, 1, 1, '#ffb03a'); R(x, 42, 22, 1, 1, '#ffb03a');
  }
  function lamps(x, p) { R(x, 0, 0, W, 4, p.ceil); for (const lx of [60, 130, 200, 270]) R(x, lx, 4, 24, 2, p.lamp); }

  // ---------- 방별 배경 ----------
  function backLobby(x, p, t) {
    R(x, 0, 0, W, 34, p.wall); lamps(x, p);
    R(x, 0, 28, W, 2, p.wall2);
    elevator(x, p, 0, '1');
    // 게시판·명판
    R(x, 78, 12, 11, 13, C.sign); for (let i = 0; i < 4; i++) R(x, 80, 14 + i * 3, 7, 1, C.ink);
    R(x, 222, 14, 18, 10, '#b89a4a'); R(x, 223, 15, 16, 8, '#d8be6a'); for (let i = 0; i < 3; i++) R(x, 225, 16 + i * 2, 12, 1, '#7a6020');
    // 가운데 문
    R(x, 132, 9, 22, 24, p.trim); R(x, 134, 11, 18, 22, C.door); R(x, 139, 15, 8, 18, C.doorL);
    R(x, 133, 5, 20, 3, C.sign); for (let i = 0; i < 4; i++) R(x, 136 + i * 4, 6, 2, 1, C.ink);
    // 창구
    for (const gx of [252, 276, 300]) { R(x, gx, 9, 20, 12, p.trim); R(x, gx + 1, 10, 18, 10, C.glass); }
    floor(x, p);
    R(x, 246, 21, 74, 3, C.wood); R(x, 248, 24, 72, 12, C.woodD);
    for (let i = 0; i < 4; i++) { const cx = 54 + i * 13; R(x, cx, 26, 10, 5, C.chair); R(x, cx, 31, 11, 2, C.chairD); }
  }
  function backWait(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); lamps(x, p);
    R(x, 0, 26, W, 8, p.wall2);
    elevator(x, p, 0, '1');
    // 전광판
    R(x, 150, 5, 50, 16, '#151515'); R(x, 152, 7, 46, 12, C.ledBg);
    const num = ev && ev.num ? ev.num : String(37 + Math.floor(t / 5) % 7).padStart(3, '0');
    digits(x, num, 162, 10, ev && ev.hot ? '#ff2a1a' : C.led, 2);
    // 창구 3개
    for (let i = 0; i < 3; i++) { const gx = 214 + i * 34; R(x, gx, 8, 30, 18, p.trim); R(x, gx + 2, 10, 26, 14, i === 2 ? '#2a2a26' : C.glass); R(x, gx + 12, 4, 6, 3, C.sign); digits(x, String(i + 1), gx + 14, 4, C.ink); }
    R(x, 210, 26, 110, 3, C.wood); R(x, 210, 29, 110, 7, C.woodD);
    // 번호표 발급기
    R(x, 56, 12, 12, 22, '#c84a3a'); R(x, 58, 14, 8, 5, '#2a1a18'); R(x, 59, 21, 6, 2, C.clip); R(x, 61, 24, 2, 4, C.clip);
    floor(x, p);
    // 의자 줄 (중간 층)
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const cx = 78 + i * 16 + row * 6, cy = 38 + row * 9; R(x, cx, cy, 12, 5, '#7a4040'); R(x, cx, cy + 5, 13, 2, '#5a2c2c'); R(x, cx + 1, cy + 7, 1, 3, p.trim); R(x, cx + 11, cy + 7, 1, 3, p.trim); }
  }
  function backMirror(x, p, t) {
    R(x, 0, 0, W, 34, p.wall);
    for (let yy = 6; yy < 34; yy += 5) R(x, 0, yy, W, 1, p.wall2);
    for (let xx = 0; xx < W; xx += 7) R(x, xx, 4, 1, 30, p.wall2);
    lamps(x, p);
    elevator(x, p, 0, '2');
    // 거울 3개 + 세면대
    for (let i = 0; i < 3; i++) { const mx = 76 + i * 40; R(x, mx, 7, 30, 18, '#5a6a6a'); R(x, mx + 1, 8, 28, 16, '#9fbcc0'); R(x, mx + 3, 9, 6, 1, '#d8eef0'); R(x, mx - 2, 26, 34, 4, '#e8eeee'); R(x, mx + 10, 27, 10, 2, '#9aa8a8'); R(x, mx + 4, 30, 4, 4, '#b8c4c4'); }
    // 칸막이
    for (let i = 0; i < 3; i++) { const sx = 214 + i * 34; R(x, sx, 6, 30, 28, '#5d7a78'); R(x, sx + 2, 8, 26, 26, '#6e8e8b'); R(x, sx + 24, 20, 2, 3, '#c9b85a'); }
    floor(x, p);
  }
  // ---------- 새 방 7개 (코드 도트) ----------
  function lampsAt(x, p, xs) { R(x, 0, 0, W, 4, p.ceil); for (const lx of xs) R(x, lx, 4, 20, 2, p.lamp); }
  function doorAt(x, p, dx, w = 20, sign) {
    R(x, dx, 8, w + 4, 26, p.trim); R(x, dx + 2, 10, w, 24, C.door); R(x, dx + 6, 14, w - 8, 20, C.doorL);
    R(x, dx + w - 2, 22, 2, 2, '#c9b85a');
    if (sign != null) { R(x, dx + w / 2 - 4, 2, 12, 6, '#1a1a14'); digits(x, String(sign), dx + w / 2, 3, '#7fe08a'); }
  }
  function backStairs(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); R(x, 0, 30, W, 4, p.wall2);
    for (let yy = 6; yy < 30; yy += 6) R(x, 0, yy, W, 1, 'rgba(0,0,0,.08)');
    lampsAt(x, p, [80, 250]);
    elevator(x, p, 0, '3');
    // 올라가는 계단 (벽면 사선)
    for (let i = 0; i < 10; i++) { const sx = 60 + i * 13, sy = 30 - i * 2.6; R(x, sx, sy, 14, 3, '#8a8f88'); R(x, sx, sy + 3, 14, 31 - sy, '#6a706a'); }
    for (let i = 0; i <= 10; i++) R(x, 60 + i * 13, 22 - i * 2.6, 1, 8, '#c8b040');
    x.strokeStyle = '#d8c050'; x.lineWidth = 1; x.beginPath(); x.moveTo(60, 21); x.lineTo(190, -5); x.stroke();
    // 층 문 + 숫자판
    const n = ev && ev.floorNo ? ev.floorNo : '3';
    R(x, 218, 8, 28, 26, p.trim); R(x, 220, 10, 24, 24, '#3a4a3e'); R(x, 238, 21, 2, 3, '#c9b85a');
    R(x, 222, 1, 20, 7, '#101410'); digits(x, n, 230, 2, ev && ev.hot ? '#ff3a2a' : '#e8e4d6');
    // 비상구 표시
    R(x, 268, 10, 22, 8, '#1a6a3a'); R(x, 271, 12, 4, 4, '#e8f4e8'); R(x, 278, 13, 9, 2, '#e8f4e8');
    floor(x, p);
    R(x, 0, 33, W, 1, '#4a504a');
  }
  function backDuty(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); R(x, 0, 26, W, 8, p.wall2); lampsAt(x, p, [120, 240]);
    elevator(x, p, 0, '3');
    // 근무표 게시판
    R(x, 62, 8, 34, 18, '#c8bc98'); R(x, 63, 9, 32, 3, '#a8402f');
    for (let i = 0; i < 4; i++) { R(x, 65, 14 + i * 3, 12, 1, C.ink); R(x, 80, 14 + i * 3, 12, 1, i === 3 && ev && ev.extra ? '#a8281c' : C.ink); }
    // 벽시계
    const h = ev && ev.clock != null ? ev.clock : 2;
    R(x, 120, 7, 13, 13, '#1a1a1a'); R(x, 121, 8, 11, 11, '#efe6cf'); R(x, 126, 9, 1, 5, '#1a1a1a');
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2; x.fillStyle = '#a8281c'; R(x, Math.round(126 + Math.cos(a) * 3), Math.round(13 + Math.sin(a) * 3), 1, 1, '#a8281c');
    R(x, 126, 13, 1, 1, '#1a1a1a');
    // 책상·간이침대·문
    R(x, 150, 18, 40, 3, C.wood); R(x, 152, 21, 36, 13, C.woodD); R(x, 160, 12, 12, 6, '#2a3a44'); R(x, 161, 13, 10, 4, '#3a8a6a');
    doorAt(x, p, 220, 22);
    R(x, 260, 22, 52, 5, '#5a6a4a'); R(x, 260, 27, 52, 7, '#3a4630'); R(x, 262, 19, 12, 4, '#e8e4d6');
    floor(x, p);
  }
  function backHall(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall);
    // 끝이 먼 복도: 가운데 소실점
    x.fillStyle = p.wall2; x.beginPath(); x.moveTo(60, 0); x.lineTo(150, 12); x.lineTo(150, 28); x.lineTo(60, 34); x.fill();
    x.beginPath(); x.moveTo(300, 0); x.lineTo(196, 12); x.lineTo(196, 28); x.lineTo(300, 34); x.fill();
    R(x, 150, 12, 46, 16, '#141816'); R(x, 166, 15, 14, 13, '#2a2c26'); R(x, 176, 21, 1, 2, '#c9b85a');
    if (ev && ev.twoDoors) { R(x, 186, 15, 9, 13, '#2a2c26'); }
    R(x, 0, 0, W, 3, p.ceil);
    for (const lx of [80, 128, 164, 214, 258]) R(x, lx, 3, lx > 140 && lx < 200 ? 10 : 22, 2, p.lamp);
    elevator(x, p, 0, 'B');
    for (const dx of [70, 270]) { R(x, dx, 12, 18, 22, p.trim); R(x, dx + 2, 14, 14, 20, '#2c322c'); }
    R(x, 0, 31, W, 2, '#2a302a');
    floor(x, p);
  }
  function backLost(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); lampsAt(x, p, [100, 220]);
    elevator(x, p, 0, 'B');
    // 번호 붙은 분실물함 3x3
    R(x, 60, 6, 66, 28, '#3a4044');
    for (let i = 0; i < 9; i++) {
      const cx = 62 + (i % 3) * 21, cy = 8 + Math.floor(i / 3) * 8.6, sh = ev && ev.knock === i + 1 ? Math.round(Math.sin(t * 40)) : 0;
      R(x, cx + sh, cy, 19, 8, '#6a7378'); R(x, cx + 1 + sh, cy + 1, 17, 6, '#7e888c'); digits(x, String(i + 1), cx + 2 + sh, cy + 1, '#2a2a2a'); R(x, cx + 15 + sh, cy + 3, 2, 2, '#c9b85a');
    }
    // 대장 받침대
    R(x, 150, 16, 26, 3, C.wood); R(x, 160, 19, 6, 15, C.woodD); R(x, 152, 13, 22, 3, '#efe6cf'); R(x, 162, 13, 1, 3, '#a8a088');
    // 선반 + 상자
    R(x, 200, 8, 70, 2, C.woodD); R(x, 200, 20, 70, 2, C.woodD);
    for (let i = 0; i < 5; i++) { R(x, 204 + i * 13, 12, 10, 8, ['#8a6a44', '#6a5a4a', '#9a8a6a'][i % 3]); R(x, 206 + i * 13, 24, 9, 8, ['#5a4a3a', '#8a7a5a'][i % 2]); }
    // 우산 꽂이
    R(x, 284, 22, 14, 12, '#2a3a4a'); for (let i = 0; i < (ev && ev.umbs || 3); i++) R(x, 286 + i * 3, 12, 1, 10, ['#a8281c', '#2a5aa8', '#1a1a1a', '#e8c23a'][i % 4]);
    floor(x, p);
  }
  function backLift(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); for (let xx = 0; xx < W; xx += 16) R(x, xx, 4, 1, 30, p.wall2);
    lampsAt(x, p, [80, 260]);
    elevator(x, p, 0, 'B');
    // 화물 엘리베이터 (가운데 큰 문)
    const o = Math.round((ev && ev.open || 0) * 22);
    R(x, 128, 4, 64, 30, '#2a2e30'); R(x, 132, 7, 56, 27, '#1a1c1c');
    if (o) { R(x, 160 - o, 7, o * 2, 27, '#e8e0c8'); R(x, 160 - o, 7, o * 2, 2, '#fff6d8'); for (let i = 0; i < 4; i++) R(x, 156 - o + i * o * .6, 16 + (i * 7) % 12, 2, 1, '#ffffff'); }
    R(x, 132, 7, 28 - o, 27, '#7a8284'); R(x, 160 + o, 7, 28 - o, 27, '#7a8284');
    for (let yy = 10; yy < 34; yy += 5) { R(x, 133, yy, 27 - o, 1, '#6a7274'); R(x, 161 + o, yy, 27 - o, 1, '#6a7274'); }
    R(x, 148, 0, 24, 4, C.ledBg); digits(x, ev && ev.floorNo ? ev.floorNo : '4', 157, 0, '#ffb03a');
    // 거울 벽 + 경고 표지
    R(x, 214, 8, 40, 22, '#5a6a6a'); R(x, 215, 9, 38, 20, '#8aa6aa'); R(x, 218, 10, 8, 1, '#c8e0e2');
    R(x, 270, 12, 18, 12, '#e8c23a'); R(x, 278, 14, 2, 6, '#1a1a1a'); R(x, 278, 21, 2, 2, '#1a1a1a');
    floor(x, p);
  }
  function backCounter(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); lampsAt(x, p, [90, 200, 280]);
    elevator(x, p, 0, '1');
    // 창구 3개 (서리 낀 유리)
    for (let i = 0; i < 3; i++) {
      const gx = 140 + i * 58; R(x, gx, 6, 50, 20, p.trim); R(x, gx + 2, 8, 46, 16, '#9ab8c4');
      for (let k = 0; k < 6; k++) R(x, gx + 3 + k * 7, 8 + (k % 3), 3, 2, '#e8f4f8');
      R(x, gx + 18, 2, 14, 5, C.sign); digits(x, String(i + 1), gx + 23, 3, C.ink);
    }
    R(x, 136, 26, 184, 3, C.wood); R(x, 136, 29, 184, 7, C.woodD);
    // 난방기
    R(x, 62, 18, 26, 14, '#d8d2c0'); for (let i = 0; i < 5; i++) R(x, 64 + i * 5, 20, 2, 10, '#9a9480'); R(x, 84, 19, 3, 2, ev && ev.heat ? '#ff5a2a' : '#4a4a3a');
    floor(x, p);
    for (let i = 0; i < 12; i++) R(x, (i * 53 + 17) % W, 34 + (i * 29) % 44, 3, 1, 'rgba(230,245,255,.35)');
  }
  function backDesk(x, p, t, ev) {
    R(x, 0, 0, W, 34, p.wall); R(x, 0, 28, W, 6, p.wall2); lampsAt(x, p, [110, 240]);
    elevator(x, p, 0, '1');
    // 기관 이름판 · 시계
    R(x, 150, 4, 70, 8, '#2a2620'); for (let i = 0; i < 8; i++) R(x, 154 + i * 8, 6, 5, 4, '#c8b070');
    R(x, 238, 6, 12, 12, '#1a1a1a'); R(x, 239, 7, 10, 10, '#efe6cf'); R(x, 243, 8, 1, 5, '#1a1a1a'); R(x, 244, 12, 3, 1, '#1a1a1a');
    // 안내 데스크 + 명부
    R(x, 130, 20, 120, 4, '#6a4a30'); R(x, 132, 24, 116, 12, '#4a3220'); R(x, 132, 26, 116, 1, '#7a5a3a');
    const pg = ev && ev.turn ? Math.floor(t * 8) % 3 : 0;
    R(x, 170, 15, 36, 6, '#e8e0c8'); R(x, 187, 15, 2, 6, '#a89a78');
    for (let i = 0; i < 2; i++) { R(x, 172, 16 + i * 2, 13, 1, '#5a5040'); R(x, 191, 16 + i * 2, 13, 1, ev && ev.red && i === 1 ? '#c8281c' : '#5a5040'); }
    if (pg) { R(x, 187 + pg * 4, 12, 10, 8, '#f4ecd8'); }
    R(x, 214, 17, 10, 1, '#2a5aa8');
    // 소파
    R(x, 262, 22, 46, 6, '#5a3a3a'); R(x, 262, 28, 46, 6, '#3a2424');
    floor(x, p);
  }
  // 정체 모를 것 (교대자·창구 민원인): 얼굴 없는 회색 사람
  function stranger(x, cx, by, s = 1, a = 1) {
    x.save(); x.globalAlpha = a;
    const k = v => Math.round(v * s);
    R(x, cx - k(3), by - k(6), k(2), k(6), '#1a1c20'); R(x, cx + k(1), by - k(6), k(2), k(6), '#1a1c20');
    R(x, cx - k(4), by - k(15), k(8), k(9), '#4a4e58'); R(x, cx - k(3), by - k(22), k(6), k(7), '#b8b4ac');
    R(x, cx - k(3), by - k(23), k(6), k(2), '#2a2620'); R(x, cx - k(2), by - k(13), k(2), 1, '#8a3ad0');
    x.restore();
  }

  // 거울에 비친 직원(늦게 따라옴)
  function reflections(x, people, lag) {
    for (let i = 0; i < 3; i++) {
      const mx = 76 + i * 40;
      x.save(); x.beginPath(); x.rect(mx + 1, 8, 28, 16); x.clip();
      for (const pp of people) { if (!pp || pp.st === 'dead' || pp.st === 'gone' || pp.st === 'vanish') continue; const rx = pp.x - (lag || 0); if (Math.abs(rx - (mx + 15)) < 22) { x.globalAlpha = .55; person(x, rx, 24, pp, 0.55); x.globalAlpha = 1; } }
      x.restore();
    }
  }

  function statue(x, cx, by, s = 1) {
    const k = (v) => Math.round(v * s);
    R(x, cx - k(12), by - 1, k(25), 2, C.shadow);
    R(x, cx - k(9), by - k(7), k(19), k(7), C.stoneD); R(x, cx - k(10), by - k(8), k(21), 2, C.stone);
    x.fillStyle = C.stone; x.beginPath(); x.moveTo(cx - k(6), by - k(8)); x.lineTo(cx + k(7), by - k(8)); x.lineTo(cx + k(5), by - k(27)); x.lineTo(cx - k(4), by - k(27)); x.fill();
    x.fillStyle = C.stoneD; x.beginPath(); x.moveTo(cx + k(2), by - k(8)); x.lineTo(cx + k(7), by - k(8)); x.lineTo(cx + k(5), by - k(27)); x.lineTo(cx + k(2), by - k(27)); x.fill();
    R(x, cx - k(7), by - k(29), k(15), k(4), C.stone);
    R(x, cx - k(3), by - k(36), k(8), k(7), C.stone); R(x, cx + k(2), by - k(36), k(3), k(7), C.stoneD);
    R(x, cx - k(4), by - k(33), k(10), k(3), C.stoneL);
    R(x, cx - 1, by - k(33), 1, 1, '#3a3630'); R(x, cx + k(2), by - k(33), 1, 1, '#3a3630');
  }

  // ---------- 직원 ----------
  // pp: {x, y, face, grade, st, tag, t, flip, contamKind}
  function person(x, cx, by, pp, scale) {
    const s = scale || depth(by);
    const [c, px] = cv('pp', 16, 26);
    drawPerson(px, pp);
    const w = Math.max(1, Math.round(16 * s)), h = Math.max(1, Math.round(26 * s));
    x.save();
    if (pp.st === 'vanish') x.globalAlpha *= pp.fade == null ? 0.5 : pp.fade;
    if (pp.flip) { x.translate(Math.round(cx), 0); x.scale(-1, 1); x.drawImage(c, -Math.round(w / 2), Math.round(by - h), w, h); }
    else x.drawImage(c, Math.round(cx - w / 2), Math.round(by - h), w, h);
    x.restore();
    return { w, h, top: by - h };
  }
  function depth(y) { return 0.5 + 0.5 * Math.max(0, Math.min(1, (y - 36) / 40)); }
  function drawPerson(x, pp) {
    const f = pp.face || {}, by = 25, cx = 8, t = pp.t || 0;
    const st = pp.st || 'walk';
    const cks = [].concat(pp.ck || []); if (pp.noblink) cks.push('noblink'); if (pp.ticket) cks.push('ticket'); if (pp.tagFlip) cks.push('flip');
    const has = k => cks.includes(k);
    const tag = has('tag') ? '#b04ad0' : (pp.tag || '#7fc46a');
    if (st === 'dead') {
      R(x, 1, by - 4, 14, 4, C.uni); R(x, 1, by - 1, 14, 1, C.uni2); R(x, 12, by - 5, 4, 4, f.skin || '#e2b58f'); R(x, 12, by - 6, 4, 1, f.hc || '#2a211c'); R(x, 4, by - 3, 2, 1, tag);
      R(x, 0, by, 16, 1, 'rgba(120,10,10,.8)');
      return;
    }
    const moving = st === 'walk' || st === 'run' || st === 'back';
    const ph = moving ? Math.floor(t * (st === 'run' ? 12 : 6)) % 2 : 0;
    const crouch = st === 'search' ? ({ look: 0, note: 0, chase: 2 }[pp.a] ?? 3) : 0;
    if (!has('noshadow')) R(x, cx - 5, by - 1, 11, 2, C.shadow);
    R(x, cx - 3, by - 6 + ph, 2, 6 - ph, C.pants); R(x, cx + 1, by - 6 + (moving ? 1 - ph : 0), 2, 6 - (moving ? 1 - ph : 0), C.pants);
    const bt = by - 14 + crouch;
    R(x, cx - 4, bt, 8, 8 - crouch, C.uni); R(x, cx + 2, bt, 2, 8 - crouch, C.uni2);
    const g = pp.grade || 0;
    if (g >= 2 && !crouch) { R(x, cx - 4, bt + 1, 8, 5, '#4d5a40'); R(x, cx - 4, bt + 1, 1, 5, '#3a4530'); R(x, cx + 3, bt + 1, 1, 5, '#3a4530'); R(x, cx - 3, bt + 5, 6, 1, '#3a4530'); }
    const tx = has('flip') ? cx + 1 : cx - 3; R(x, tx, bt + 2, 2, 1, tag);
    if (g >= 3) { R(x, cx, bt + 2, 3, 2, '#141414'); if (Math.floor(t * 2) % 2) R(x, cx + 2, bt + 2, 1, 1, '#ff3a2a'); }
    const ht = bt - 6;
    R(x, cx - 3, ht, 6, 6, f.skin || '#e2b58f');
    // 머리 모양
    const hc = f.hc || '#2a211c', hs = f.hair || 0, fl = has('flip');
    R(x, cx - 3, ht - 1, 6, 2, hc);
    if (hs === 0) R(x, fl ? cx + 1 : cx - 3, ht + 1, 2, 3, hc);
    if (hs === 1) { R(x, cx - 4, ht, 1, 5, hc); R(x, cx + 3, ht, 1, 5, hc); }
    if (hs === 2) R(x, cx - 3, ht - 2, 6, 1, hc);
    if (hs === 3) { R(x, cx - 4, ht, 1, 3, hc); R(x, fl ? cx - 1 : cx, ht + 1, 3, 1, hc); }
    // 고참 표시: Lv3 빨간 완장 · Lv5 베레모 · Lv7 금별 · Lv9 붉은 목도리
    const lv = pp.lv || 1;
    if (lv >= 3) R(x, fl ? cx - 4 : cx + 3, bt + 1, 1, 3, '#d8402a');
    if (lv >= 5) { R(x, cx - 4, ht - 2, 7, 2, '#2a3a5a'); R(x, fl ? cx - 4 : cx + 2, ht - 3, 2, 1, '#2a3a5a'); }
    if (lv >= 7) R(x, fl ? cx + 1 : cx - 2, bt + 4, 1, 1, '#ffd54a');
    if (lv >= 9) { R(x, cx - 3, bt - 1, 6, 1, '#8a1a2a'); R(x, fl ? cx + 2 : cx - 3, bt, 1, 3, '#8a1a2a'); }
    // 눈: 깜빡임 (오염된 직원은 안 깜빡임)
    const blink = has('noblink') ? false : (Math.floor(t * 10 + (pp.seed || 0)) % 31 === 0);
    if (!blink) { R(x, cx - 1, ht + 3, 1, 1, '#1a1410'); R(x, cx + 1, ht + 3, 1, 1, '#1a1410'); }
    else { R(x, cx - 1, ht + 3, 3, 1, '#9a6a4a'); }
    if (has('noblink')) { R(x, cx - 1, ht + 3, 1, 1, '#f4f4f4'); R(x, cx + 1, ht + 3, 1, 1, '#f4f4f4'); R(x, cx - 1, ht + 4, 1, 1, '#1a1410'); R(x, cx + 1, ht + 4, 1, 1, '#1a1410'); }
    if (f.gl) R(x, cx - 2, ht + 3, 5, 1, 'rgba(40,40,60,.8)');
    if (g >= 1) { R(x, cx - 3, ht + 1, 6, 1, '#26262a'); R(x, cx + 2, ht + 1, 2, 1, '#fff3a0'); }
    if (st === 'smile') R(x, cx - 1, ht + 5, 3, 1, '#5a1010');
    // 팔·도구
    if (st === 'search') {
      // 활동마다 동작이 다르고, 같은 활동도 두 가지 중 하나
      const sk = f.skin || '#e2b58f', v = pp.v || 0, k = Math.floor(t * 6) % 2, k3 = Math.floor(t * 4) % 3;
      if (pp.a === 'look') {
        if (v === 0) { R(x, cx + 2, ht + 1, 3, 2, C.uni); R(x, cx + 3, ht + 1, 3, 1, sk); }                 // 손차양
        else { R(x, cx + 3, bt, 3, 2, C.uni); R(x, cx + 5, bt - 3 + k, 2, 3, C.uni); R(x, cx + 5, bt - 5 + k, 3, 2, C.torch); } // 손전등 높이 들기
      } else if (pp.a === 'probe') {
        if (v === 0) { R(x, cx + 3, bt + 4, 4, 2, C.uni); R(x, cx + 6, bt + 5 + k, 2, 2, sk); }           // 바닥 더듬기
        else { R(x, cx + 3, bt + 1, 2 + k * 2, 2, C.uni); R(x, cx + 5 + k * 2, bt + 1, 2, 2, sk); }        // 벽 두드리기
      } else if (pp.a === 'chase') {
        if (v === 0) { R(x, cx + 3, bt + 3, 4, 2, C.uni); R(x, cx + 6, bt + 5, 3, 2, C.torch); }          // 손전등 바닥 비추기
        else { R(x, cx + 3, bt + (k ? 0 : 3), 4, 2, C.uni); R(x, cx + 6, bt + (k ? -1 : 4), 2, 2, '#f4f4f4'); } // 소금 뿌리기
      } else {
        if (v === 0) { R(x, cx - 1, bt + 2, 5, 4, C.clip); R(x, cx, bt + 3, 3, 1, '#9a9480'); R(x, cx + 3, bt + 1 + k3, 1, 2, '#2a2a2a'); R(x, cx + 3, bt + 3, 2, 2, C.uni); } // 받아 적기
        else { R(x, cx + 1, ht + 2, 5, 3, '#1a1a1a'); R(x, cx + 5, ht + 3, 1, 1, k3 === 0 ? '#ffffff' : '#5a6a8a'); R(x, cx + 3, bt + 1, 3, 2, C.uni); } // 사진 찍기
      }
    }
    else if (st === 'tense') { R(x, cx - 6, bt + 1, 3, 2, C.uni); R(x, cx + 3, bt + 1, 3, 2, C.uni); }
    else { R(x, cx + 3, bt + 2, 4, 2, C.uni); if (pp.item === 'torch') R(x, cx + 6, bt + 1, 3, 2, C.torch); else R(x, cx + 5, bt, 3, 4, C.clip); }
    if (has('ticket')) R(x, cx - 6, bt + 3, 3, 3, '#f4efe2');
    if (has('button')) { R(x, cx - 1, bt + 3, 1, 1, '#e8c23a'); R(x, cx - 1, bt + 5, 1, 1, '#e8c23a'); R(x, cx - 1, bt + 7 - crouch, 1, 1, '#e8c23a'); }
    if (has('umbrella')) { R(x, cx - 7, bt - 2, 1, 12, '#1a1a1a'); R(x, cx - 9, bt - 3, 5, 2, '#2a5aa8'); }
    if (has('petal')) { R(x, cx - 3, bt, 1, 1, '#ffffff'); R(x, cx + 2, bt + 3, 1, 1, '#ffffff'); R(x, cx - 2, bt + 5, 1, 1, '#f4f4f4'); }
    if (has('breath') && Math.floor(t * 2) % 2) { R(x, cx + 3, ht + 3, 3, 2, 'rgba(240,248,255,.85)'); R(x, cx + 5, ht + 1, 2, 2, 'rgba(240,248,255,.6)'); }
    if (has('ink')) { R(x, cx + 6, bt + 3, 2, 2, '#2a5aa8'); R(x, cx - 5, bt + 6, 2, 2, '#2a5aa8'); }
  }

  // ---------- 아이콘 (도트) ----------
  const ICONS = {
    '?': ['0110', '1001', '0010', '0100', '0000', '0100'],
    '!': ['1', '1', '1', '1', '0', '1'],
    coin: ['0011100', '0122210', '1221221', '1221221', '1221221', '0122210', '0011100'],
    clock: ['0011100', '0100010', '1001001', '1001101', '1000001', '0100010', '0011100'],
    person: ['00110', '00110', '01111', '10110', '00110', '01001', '01001'],
    eye: ['0011100', '0100010', '1011101', '1011101', '0100010', '0011100'],
    hand: ['0101010', '0101010', '0111110', '1111110', '0111110', '0011100'],
    torch: ['1100000', '1111111', '1111111', '1100000'],
    pen: ['0000011', '0000111', '0001110', '0011100', '0111000', '1110000', '1100000'],
    cam: ['0110000', '1111111', '1100011', '1101011', '1100011', '1111111'],
    door: ['111110', '100010', '100010', '100110', '100010', '100010', '111110'],
    elev: ['1111111', '1001001', '1001001', '1001001', '1001001', '1111111'],
    book: ['1111110', '1000011', '1011011', '1000011', '1011011', '1000011', '1111110'],
    skull: ['01110', '11111', '10101', '11111', '01010'],
    up: ['00100', '01110', '11111', '00100', '00100'],
    plus: ['00100', '00100', '11111', '00100', '00100'],
    bed: ['1000000', '1011110', '1111111', '1111111', '1000001'],
    med: ['0011100', '0011100', '1111111', '1111111', '1111111', '0011100', '0011100'],
    radio: ['0000010', '0000100', '1111111', '1222221', '1211121', '1222221', '1111111'],
    salt: ['0111110', '0011100', '0122210', '1222221', '1222221', '1222221', '0111110'],
    cup: ['0000000', '1111100', '1111111', '1111101', '1111111', '1111100', '0111000'],
    box: ['1111111', '1222221', '1111111', '1000001', '1011101', '1000001', '1111111'],
  };
  function icon(x, name, cx, top, col, col2, sz = 1) {
    const g = ICONS[name]; if (!g) return; const w = g[0].length, l = Math.round(cx - w * sz / 2);
    g.forEach((row, yy) => [...row].forEach((v, xx) => { if (v === '1') R(x, l + xx * sz, top + yy * sz, sz, sz, col); if (v === '2') R(x, l + xx * sz, top + yy * sz, sz, sz, col2 || col); }));
  }
  function bubble(x, ch, cx, top, col) {
    const g = ICONS[ch], w = g[0].length, l = Math.round(cx - w / 2);
    R(x, l - 1, top - 1, w + 2, g.length + 2, '#0b0d10'); icon(x, ch, cx, top, col);
  }
  function iconURL(name, col, col2, sz = 3) {
    const g = ICONS[name]; const [c, x] = cv('ic', g[0].length * sz + 2 * sz, g.length * sz + 2 * sz);
    // 그림자
    g.forEach((row, yy) => [...row].forEach((v, xx) => { if (v !== '0') R(x, (xx + 1.5) * sz, (yy + 1.5) * sz, sz, sz, 'rgba(0,0,0,.55)'); }));
    icon(x, name, c.width / 2 - sz / 2, sz, col, col2, sz);
    return c.toDataURL();
  }

  // ---------- 틀·버튼 텍스처 (9조각, border-image용) ----------
  function noise(x, w, h, a, seed = 1, edge = 0) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < w * h * a; i++) { const nx = Math.floor(r() * w), ny = Math.floor(r() * h); if (edge && nx >= edge && ny >= edge && nx < w - edge && ny < h - edge) continue; R(x, nx, ny, 1, 1, r() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.07)'); } }
  function tex(kind) {
    const sz = 24;
    const [c, x] = cv('tx', sz, sz);
    if (kind === 'metal') {
      R(x, 0, 0, sz, sz, '#1b2023'); R(x, 1, 1, sz - 2, sz - 2, '#3d4549'); R(x, 1, 1, sz - 2, 1, '#6b767b'); R(x, 1, 1, 1, sz - 2, '#5a6468');
      R(x, 1, sz - 2, sz - 2, 1, '#22282b'); R(x, sz - 2, 1, 1, sz - 2, '#22282b');
      R(x, 4, 4, sz - 8, sz - 8, '#262c2f');
      for (const [a, b] of [[2, 2], [sz - 4, 2], [2, sz - 4], [sz - 4, sz - 4]]) { R(x, a, b, 2, 2, '#9aa4a8'); R(x, a + 1, b + 1, 1, 1, '#4a5256'); }
      noise(x, sz, sz, .15, 7, 6);
    } else if (kind === 'paper') {
      R(x, 0, 0, sz, sz, '#cfc3a4'); R(x, 1, 1, sz - 2, sz - 2, '#efe6cf'); R(x, 1, sz - 2, sz - 2, 1, '#d8cbaa'); R(x, sz - 2, 1, 1, sz - 2, '#d8cbaa');
      noise(x, sz, sz, .2, 3, 6); R(x, 0, 0, 1, 1, 'rgba(0,0,0,0)');
    } else if (kind === 'btn') {
      R(x, 0, 0, sz, sz, '#14100c'); R(x, 1, 1, sz - 2, sz - 3, '#d9cba5'); R(x, 1, 1, sz - 2, 2, '#f4ead0'); R(x, 1, sz - 4, sz - 2, 2, '#a8976d'); R(x, 1, sz - 2, sz - 2, 1, '#14100c');
      noise(x, sz, sz, .12, 5, 6);
    } else if (kind === 'btnHot') {
      R(x, 0, 0, sz, sz, '#1a0806'); R(x, 1, 1, sz - 2, sz - 3, '#c8402f'); R(x, 1, 1, sz - 2, 2, '#ec7a5f'); R(x, 1, sz - 4, sz - 2, 2, '#8a2418'); R(x, 1, sz - 2, sz - 2, 1, '#1a0806');
      noise(x, sz, sz, .15, 9, 6);
    } else if (kind === 'btnDark') {
      R(x, 0, 0, sz, sz, '#0a0c0d'); R(x, 1, 1, sz - 2, sz - 3, '#2c3336'); R(x, 1, 1, sz - 2, 2, '#4a5458'); R(x, 1, sz - 4, sz - 2, 2, '#1c2123'); R(x, 1, sz - 2, sz - 2, 1, '#0a0c0d');
      noise(x, sz, sz, .12, 11, 6);
    } else if (kind === 'ink') {
      // 검은 가림막 (빈칸)
      R(x, 1, 1, sz - 2, sz - 2, '#141210'); R(x, 0, 3, 1, sz - 6, '#141210'); R(x, sz - 1, 4, 1, sz - 8, '#141210'); R(x, 3, 0, sz - 7, 1, '#141210'); R(x, 4, sz - 1, sz - 9, 1, '#141210');
      noise(x, sz, sz, .1, 13, 6);
    } else if (kind === 'scrap') {
      // 찢은 종이 조각
      x.fillStyle = '#f3ecd8'; x.beginPath(); x.moveTo(1, 2); for (let i = 2; i < sz; i += 3) x.lineTo(i, i % 2 ? 0 : 2); x.lineTo(sz - 1, 1); x.lineTo(sz - 2, sz - 2); for (let i = sz - 3; i > 0; i -= 3) x.lineTo(i, sz - (i % 2 ? 1 : 3)); x.closePath(); x.fill();
      R(x, 2, sz - 4, sz - 4, 1, '#d6cba8'); noise(x, sz, sz, .1, 17, 6);
    } else if (kind === 'tab') {
      R(x, 0, 0, sz, sz, '#14100c'); R(x, 1, 1, sz - 2, sz - 1, '#b9a77a'); R(x, 1, 1, sz - 2, 2, '#d9c99c'); noise(x, sz, sz, .12, 19, 6);
    }
    return c.toDataURL();
  }
  function bgTex(kind) {
    const [c, x] = cv('bg', 64, 64);
    if (kind === 'paper') { R(x, 0, 0, 64, 64, '#efe6cf'); noise(x, 64, 64, .25, 21); for (let y = 10; y < 64; y += 12) R(x, 0, y, 64, 1, 'rgba(90,120,160,.10)'); }
    if (kind === 'desk') { R(x, 0, 0, 64, 64, '#1a1e20'); noise(x, 64, 64, .3, 23); }
    if (kind === 'wall') { R(x, 0, 0, 64, 64, '#2b3230'); for (let y = 0; y < 64; y += 8) R(x, 0, y, 64, 1, '#232927'); noise(x, 64, 64, .2, 29); }
    return c.toDataURL();
  }
  // 도장 (둥근 잉크)
  function stampURL(col, ring) {
    const [c, x] = cv('st', 40, 40);
    x.fillStyle = col; x.beginPath(); x.arc(20, 20, 19, 0, 7); x.fill();
    x.fillStyle = ring; x.beginPath(); x.arc(20, 20, 15, 0, 7); x.fill();
    x.fillStyle = col; x.beginPath(); x.arc(20, 20, 13, 0, 7); x.fill();
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) R(x, Math.floor(r() * 40), Math.floor(r() * 40), 1, 1, 'rgba(0,0,0,.18)');
    return c.toDataURL();
  }
  // 증명사진 (16x16 도트, 3배)
  function portrait(x, face, o = {}) {
    const f = face || {}, sk = f.skin || '#e2b58f', hc = f.hc || '#2a211c', hs = f.hair || 0;
    const cks = [].concat(o.ck || []), has = k => cks.includes(k);
    if (has('noblink')) o.noblink = true; if (has('flip')) o.flip = true; if (has('ticket')) o.ticket = true; if (has('tag')) o.tag = '#b04ad0';
    if (has('band')) o.band = true;
    const t = o.t || 0, fl = o.flip;
    const P = (a, b, w, h, c) => R(x, fl ? 16 - a - w : a, b, w, h, c);
    R(x, 0, 0, 16, 16, o.bg || '#3a4448'); R(x, 0, 0, 16, 1, 'rgba(255,255,255,.08)');
    // 어깨·제복
    P(1, 12, 14, 4, C.uni); P(10, 12, 5, 4, C.uni2); P(6, 12, 4, 2, '#d8d2bf'); P(7, 12, 2, 3, C.uni2);
    P(3, 13, 3, 1, o.tag || '#7fc46a');
    // 목·얼굴
    P(6, 10, 4, 2, sk); P(4, 3, 8, 8, sk); P(11, 4, 1, 6, 'rgba(0,0,0,.12)');
    P(3, 6, 1, 2, sk); P(12, 6, 1, 2, sk);
    // 머리
    P(4, 2, 8, 2, hc); P(3, 3, 1, 3, hc); P(12, 3, 1, 3, hc);
    if (hs === 0) { P(4, 4, 3, 1, hc); P(4, 4, 1, 2, hc); }
    if (hs === 1) { P(3, 3, 1, 7, hc); P(12, 3, 1, 7, hc); P(5, 4, 6, 1, hc); }
    if (hs === 2) { P(4, 1, 8, 1, hc); P(5, 0, 6, 1, hc); }
    if (hs === 3) { P(8, 4, 4, 1, hc); P(11, 4, 1, 2, hc); }
    // 눈
    const blink = o.noblink ? false : (Math.floor(t * 10 + (o.seed || 0)) % 29 === 0);
    if (o.noblink) { P(5, 6, 2, 2, '#f4f4f4'); P(9, 6, 2, 2, '#f4f4f4'); P(6, 7, 1, 1, '#141010'); P(10, 7, 1, 1, '#141010'); }
    else if (blink) { P(5, 7, 2, 1, '#9a6a4a'); P(9, 7, 2, 1, '#9a6a4a'); }
    else { P(5, 6, 2, 2, '#1a1410'); P(9, 6, 2, 2, '#1a1410'); P(5, 6, 1, 1, '#6a6a7a'); P(9, 6, 1, 1, '#6a6a7a'); }
    if (f.gl) { P(4, 6, 4, 1, '#2a2a3a'); P(8, 6, 4, 1, '#2a2a3a'); P(4, 7, 1, 1, '#2a2a3a'); P(11, 7, 1, 1, '#2a2a3a'); }
    P(7, 8, 2, 1, 'rgba(0,0,0,.15)');
    P(6, 9, 4, 1, o.smile ? '#5a1010' : '#a8705a');
    if (o.ticket) { P(10, 11, 4, 4, '#f4efe2'); P(11, 12, 2, 1, '#c83a2a'); }
    if (o.band) { P(9, 4, 3, 1, '#f0ead8'); P(10, 3, 1, 3, '#f0ead8'); }
    const lv = o.lv || 1;
    if (lv >= 3) P(13, 12, 2, 3, '#d8402a');
    if (lv >= 5) { P(3, 1, 10, 2, '#2a3a5a'); P(10, 0, 3, 1, '#2a3a5a'); }
    if (lv >= 7) P(4, 14, 1, 1, '#ffd54a');
    if (lv >= 9) { P(3, 11, 10, 1, '#8a1a2a'); P(4, 12, 2, 3, '#8a1a2a'); }
    if (has('button')) { P(8, 13, 1, 1, '#e8c23a'); P(8, 15, 1, 1, '#e8c23a'); P(7, 14, 1, 1, '#e8c23a'); }
    if (has('umbrella')) { P(13, 4, 1, 12, '#1a1a1a'); P(11, 3, 5, 2, '#2a5aa8'); }
    if (has('petal')) { P(2, 12, 1, 1, '#ffffff'); P(12, 13, 1, 1, '#ffffff'); P(4, 15, 1, 1, '#ffffff'); }
    if (has('breath')) { P(10, 8, 3, 2, 'rgba(240,248,255,.9)'); P(12, 7, 3, 1, 'rgba(240,248,255,.6)'); }
    if (has('ink')) { P(1, 14, 3, 2, '#2a5aa8'); P(5, 9, 1, 1, '#2a5aa8'); }
  }
  function faceURL(face, opts = {}) {
    const [c, x] = cv('fc', 16, 16); portrait(x, face, opts);
    const [c2, x2] = cv('fc2', 48, 48); x2.imageSmoothingEnabled = false; x2.drawImage(c, 0, 0, 48, 48);
    return c2.toDataURL();
  }

  // 확정 그림(구글 플로우 시안)으로 만든 방 배경
  const IMG = {};
  for (const k of ['lobby']) { const im = new Image(); im.src = `art/${k}.jpg`; IMG[k] = im; }
  const BACK = { stairs: backStairs, duty: backDuty, hall: backHall, lost: backLost, lift: backLift, counter: backCounter, desk: backDesk };
  return { BACK, stranger, IMG, W, H, cv, R, PAL, C, backLobby, backWait, backMirror, reflections, statue, person, drawPerson, depth, icon, bubble, iconURL, tex, bgTex, stampURL, faceURL, portrait, digits, elevator };
})();
