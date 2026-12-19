// 수칙서 괴담 시험판: 상태, 저장, 하루(투입) 계산
window.SIM = (() => {
  const q = new URLSearchParams(location.search);
  const FAST = Math.max(1, Number(q.get('fast')) || 1);
  const REAL = q.has('real');           // 정식 속도: 하루 30분 (개발 중엔 90초로 단축)
  const DAY = (REAL ? 1800000 : 90000) / FAST;
  const FREE_RECRUIT = 60000 / FAST;   // 공짜 신입 간격
  const LOG_UNIT = 60000 / FAST;       // 야간 일지 1장당 꺼 둔 시간(정식은 1시간)
  const KEY = 'suchik-trial2-v1';
  const CAP = 6;
  const cap = () => CAP + ((S && S.up.lounge) || 0);

  let S = null;
  const now = () => Date.now();
  const rnd = Math.random;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const uid = () => Math.random().toString(36).slice(2, 9);

  function face() {
    return {
      hair: Math.floor(rnd() * 4), hc: pick(['#2a211c', '#4a3020', '#1c1c24', '#6a4a2a', '#3a2a3a']),
      skin: pick(['#e8bf98', '#d9a87e', '#f0cca8', '#c99a72']), gl: rnd() < 0.3,
    };
  }
  function newStaff(grade = 0, name) {
    const used = new Set(S ? S.staff.map(s => s.name).concat(S.wall.map(w => w.name)) : []);
    const free = D.NAMES.filter(n => !used.has(n));
    const qi = Math.floor(rnd() * D.QUIRKS.length);
    return { id: uid(), name: name || (free.length ? pick(free) : '신입' + Math.floor(rnd() * 99)), face: face(), grade, exp: 0, q: qi, status: 'ready' };
  }

  function fresh() {
    S = { v: 1, budget: 20, day: 0, recruits: 0, nextFree: now() + FREE_RECRUIT, staff: [], wall: [], inv: [], rooms: {}, sel: 'lobby', mission: null, report: null, seen: now(), intro: true, logsGot: 0, missions: 0, up: {}, auto: true, pick: [], tapes: [] };
    const base = [['김도윤', 0, 0], ['박서연', 0, 1], ['이하준', 0, 2], ['최민재', 2, 3]];
    for (const [n, g, qi] of base) { const s = newStaff(g, n); s.q = qi; S.staff.push(s); }
    for (const r of D.ROOM_ORDER) S.rooms[r] = { open: r === 'lobby', clear: false, tries: 0, slots: {}, verify: {}, stamps: {}, seenSrc: {} };
    for (const k in UPS) S.up[k] = S.up[k] || 0;
    return S;
  }
  function load(data) {
    try {
      const raw = data && data.v ? data : JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && raw.v === 1) { S = raw; S.up = S.up || {}; S.team = S.team || 2; S.mast = S.mast || {}; S.mail = S.mail || 0; S.tapes = S.tapes || []; S.pick = S.pick || []; if (S.auto == null) S.auto = true; for (const k in UPS) S.up[k] = S.up[k] || 0; } else fresh();
    } catch (e) { fresh(); }
    return S;
  }
  function save() {
    S.seen = now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { } fresh(); save(); return S; }

  // ---------- 수칙서 상태 ----------
  const room = r => D.ROOMS[r];
  const blanksOf = line => line.parts.filter(p => typeof p === 'object').map(p => p.b);
  const piece = u => S.inv.find(x => x.u === u);
  function slotPid(r, b) { const u = S.rooms[r].slots[b]; const p = u && piece(u); return p ? p.pid : null; }
  function correct(r, b) {
    const bl = room(r).blanks[b], pid = slotPid(r, b); if (!pid) return null;
    const P = D.P[pid]; return bl.t === 'n' ? P.val === bl.ans : pid === bl.ans;
  }
  function combo(r, line) { return blanksOf(line).map(b => slotPid(r, b) || '_').join('|'); }
  function lineState(r, line) {
    const bs = blanksOf(line); if (!bs.length) return 'ok';
    let blank = false;
    for (const b of bs) { const c = correct(r, b); if (c === false) return 'wrong'; if (c === null) blank = true; }
    return blank ? 'blank' : 'ok';
  }
  function inSlot(u) { for (const r in S.rooms) for (const b in S.rooms[r].slots) if (S.rooms[r].slots[b] === u) return [r, b]; return null; }
  function owned(pid, r) { return S.inv.some(x => x.pid === pid && (!r || x.room === r)); }
  function emptyBlanks(r) { return Object.keys(room(r).blanks).filter(b => !S.rooms[r].slots[b]); }
  function lineView(r, line) {
    const v = S.rooms[r].verify[line.id], c = combo(r, line);
    const stamped = (S.rooms[r].stamps[line.id] || []).includes(c) && c.replace(/[_|]/g, '') !== '';
    return { res: v && v.combo === c ? v.res : null, stamped };
  }

  // ---------- 하루 계획 ----------
  let wr = null;
  function weighted(list) {
    const ok = list.filter(([pid]) => {
      const P = D.P[pid];
      if (P.t === 'n') return S.inv.filter(x => x.pid === pid && x.room === wr).length < 2;
      return !owned(pid, wr);
    });
    const sum = ok.reduce((a, [, w]) => a + w, 0); if (!sum) return null;
    let k = rnd() * sum; for (const [pid, w] of ok) { k -= w; if (k <= 0) return pid; } return ok[0][0];
  }

  function plan(r, teamIds) {
    const R = room(r), team = teamIds.map(id => S.staff.find(s => s.id === id));
    const ELEV = R.elev || [22, 42];
    const kf = team.map(() => [{ t: 0, x: ELEV[0], y: ELEV[1], st: 'walk' }]);
    const ev = [];   // 띠·바디캠용 사건 목록
    const finds = [], deaths = [], results = {}, states = {};
    const alive = new Set(team.map((_, i) => i)), gone = new Set();
    let end = 1, ended = false;
    const first = !S.rooms[r].tries; wr = r;
    const reserved = new Set();
    const push = (i, k) => kf[i].push(k);
    const pos = i => kf[i][kf[i].length - 1];

    // 고정 줄은 들어가자마자 통과
    for (const L of R.lines) if (!L.ev) results[L.id] = 'pass';

    const items = [];
    D.ACT_ORDER.forEach((a, i) => items.push({ kind: 'act', a, t: 0.08 + i * 0.17, who: i % team.length }));
    const evLines = R.lines.filter(L => L.ev && !L.exit);
    const slots = first ? [0.72, 0.76, 0.8] : [0.2, 0.37, 0.54, 0.7].sort(() => rnd() - 0.5);
    // 하루에 모든 줄이 시험되지 않는다: 줄마다 45% 확률, 최소 1줄
    let today = evLines.filter(() => first || rnd() < 0.45);
    if (!today.length && evLines.length) today = [pick(evLines)];
    today.forEach((L, i) => items.push({ kind: 'ev', L, t: slots[i % slots.length] + (rnd() - 0.5) * 0.05 }));
    const exitL = R.lines.find(L => L.exit);
    if (exitL) items.push({ kind: 'ev', L: exitL, t: 0.86 });
    items.sort((a, b) => a.t - b.t);

    const contamIdx = team.findIndex(s => s.contam);
    let foundAny = false;

    for (const it of items) {
      if (ended) break;
      const t = it.t;
      if (it.kind === 'act') {
        let who = it.who; if (!alive.has(who)) who = [...alive][0]; if (who === undefined) break;
        const sp = R.spots[it.a];
        push(who, { t: t - 0.05, x: pos(who).x, y: pos(who).y, st: 'walk' });
        push(who, { t, x: sp[0], y: sp[1], st: 'search', a: it.a });
        push(who, { t: t + 0.11, x: sp[0], y: sp[1], st: 'walk' });
        [...alive].filter(o => o !== who).forEach((other, k) => {
          push(other, { t: t - 0.04, x: pos(other).x, y: pos(other).y, st: 'walk' });
          push(other, { t: t + 0.01, x: Math.max(30, sp[0] - 22 - k * 16), y: Math.min(74, sp[1] + 5 - k * 6), st: 'watch' });
        });
        const g = team[who].grade;
        let pid = null;
        if (first && R.first && R.first[it.a]) pid = R.first[it.a];
        else if (rnd() < 0.35 + 0.08 * g + 0.1 * S.up.cctv || (!foundAny && it.a === 'note')) pid = weighted(R.finds[it.a].filter(([p]) => !reserved.has(p)));
        if (pid) { reserved.add(pid); foundAny = true; finds.push({ t: t + 0.07, a: it.a, who, pid, x: sp[0], y: sp[1] }); }
        ev.push({ t, kind: 'act', a: it.a, who, pid });
        continue;
      }
      // 사건: 그 줄을 시험
      const L = it.L, st = lineState(r, L); states[L.id] = st;
      const here = [...alive];
      const hold = i => { push(i, { t: t - 0.02, x: pos(i).x, y: pos(i).y, st: 'walk' }); push(i, { t, x: pos(i).x, y: pos(i).y, st: 'tense' }); };
      if (L.exit) {
        for (const i of here) { push(i, { t: t - 0.02, x: pos(i).x, y: pos(i).y, st: 'walk' }); }
      } else here.forEach(hold);
      const dead = [];
      let why = 'rule';
      if (contamIdx >= 0 && alive.has(contamIdx) && !gone.has(contamIdx)) {
        const victim = [...alive].find(i => i !== contamIdx);
        if (victim !== undefined) dead.push(victim);
        gone.add(contamIdx); alive.delete(contamIdx); why = 'contam';
        push(contamIdx, { t: t + 0.03, x: pos(contamIdx).x, y: pos(contamIdx).y, st: 'smile' });
        push(contamIdx, { t: t + 0.07, x: pos(contamIdx).x + 30, y: 36, st: 'gone' });
      } else if (st === 'ok') {
        results[L.id] = 'pass';
      } else if (st === 'wrong') {
        dead.push(here.sort((a, b) => team[a].grade - team[b].grade)[0]);
        results[L.id] = 'dead';
      } else if (first) {
        // 첫 투입: 한 명만 잃고 남은 한 명은 탈출해 단서를 들고 온다
        dead.push(here.sort((a, b) => team[a].grade - team[b].grade)[0]);
        results[L.id] = 'dead';
      } else {
        for (const i of here) if (rnd() >= D.GRADES[team[i].grade].p) dead.push(i);
        results[L.id] = dead.length ? 'dead' : 'judged';
      }
      ev.push({ t, kind: L.exit ? 'exit' : 'ev', line: L.id, res: why === 'contam' ? 'contam' : results[L.id], dead: dead.slice() });
      for (const i of dead) {
        alive.delete(i);
        const missing = why !== 'contam' && (first || rnd() < 0.4 + 0.2 * S.up.med);
        deaths.push({ i, line: L.id, missing, t: t + 0.03 });
        push(i, { t: t + 0.03, x: pos(i).x, y: pos(i).y, st: missing ? 'vanish' : 'dead' });
      }
      if (dead.length && L.ev.clue && !owned(L.ev.clue, r) && !reserved.has(L.ev.clue)) {
        reserved.add(L.ev.clue);
        const d0 = kf[dead[0]][kf[dead[0]].length - 1];
        finds.push({ t: t + 0.02, a: 'death', who: dead[0], pid: L.ev.clue, x: d0.x, y: d0.y });
      }
      if (dead.length || why === 'contam') {
        // 남은 사람은 엘리베이터로 탈출 시도
        for (const i of [...alive]) {
          const ok = first || rnd() < 0.45 + 0.1 * team[i].grade + 0.15 * S.up.elev;
          if (ok) {
            push(i, { t: t + 0.04, x: pos(i).x, y: pos(i).y, st: 'run' });
            push(i, { t: t + 0.1, x: ELEV[0], y: ELEV[1], st: 'run' });
            push(i, { t: t + 0.11, x: ELEV[0], y: ELEV[1] - 2, st: 'in' });
            ev.push({ t: t + 0.04, kind: 'escape', who: i, ok: true });
          } else {
            const mx = (pos(i).x + ELEV[0]) / 2;
            push(i, { t: t + 0.04, x: pos(i).x, y: pos(i).y, st: 'run' });
            push(i, { t: t + 0.08, x: mx, y: 48, st: 'run' });
            push(i, { t: t + 0.085, x: mx, y: 48, st: 'dead' });
            alive.delete(i); deaths.push({ i, line: 'escape', missing: rnd() < 0.4, t: t + 0.085 });
            ev.push({ t: t + 0.04, kind: 'escape', who: i, ok: false });
          }
        }
        end = Math.min(1, t + 0.13); ended = true;
      } else if (L.exit) {
        for (const i of here) {
          push(i, { t: t + 0.02, x: pos(i).x, y: pos(i).y, st: 'back' });
          push(i, { t: 0.95, x: ELEV[0] + (i * 2 - (team.length - 1)) * 8 * (ELEV[0] > 160 ? -1 : 1), y: ELEV[1] + 2, st: 'back' });
          push(i, { t: 0.97, x: ELEV[0], y: ELEV[1] - 2, st: 'in' });
        }
        end = 1; ended = true;
      }
    }
    const survivors = [...alive];
    const cleared = R.lines.every(L => results[L.id] === 'pass');
    return { r, team: teamIds, start: now(), dur: DAY, kf, ev, finds, deaths, survivors, results, cleared, end,
      combos: Object.fromEntries(R.lines.map(L => [L.id, combo(r, L)])), states, wasContam: contamIdx >= 0 ? teamIds[contamIdx] : null };
  }

  function deploy(r, teamIds) {
    if (S.mission || teamIds.length < 2 || teamIds.length > (S.team || 2)) return false;
    for (const id of teamIds) { const s = S.staff.find(x => x.id === id); if (!s || s.status !== 'ready') return false; }
    S.day += 1; S.recruits = 0;
    const prevPass = Object.entries(S.rooms[r].verify).filter(([, v]) => v.res === 'pass').map(([k]) => k);
    const m = plan(r, teamIds); m.prevPass = prevPass;
    for (const id of teamIds) S.staff.find(x => x.id === id).status = 'out';
    S.rooms[r].tries = (S.rooms[r].tries || 0) + 1;
    S.mission = m; S.missions += 1; save();
    return m;
  }

  // 귀환 시각이 지나면 결과를 적용하고 보고서로 넘긴다
  function finish() {
    const m = S.mission; if (!m) return null;
    const R = room(m.r), RS = S.rooms[m.r];
    const team = m.team.map(id => S.staff.find(s => s.id === id));
    // 수칙서 검증 결과
    for (const L of R.lines) {
      const res = m.results[L.id]; if (!res) continue;
      RS.verify[L.id] = { combo: m.combos[L.id], res };
      if (res === 'dead' && m.states && (m.states[L.id] === 'wrong' || m.states[L.id] === 'blank')) {
        RS.stamps[L.id] = RS.stamps[L.id] || [];
        if (!RS.stamps[L.id].includes(m.combos[L.id])) RS.stamps[L.id].push(m.combos[L.id]);
      }
    }
    const out = { r: m.r, team: m.team, names: team.map(s => s.name), deaths: [], survivors: [], ups: [], cleared: false, pieces: m.finds.map(f => f.pid), mission: m, collected: [] };
    m.deaths.forEach(d => {
      const s = team[d.i];
      if (m.wasContam === s.id) return;
      if (d.missing) {
        s.status = 'missing'; s.room = m.r; s.returnAt = now() + (40000 + rnd() * 70000) * (1 - 0.3 * S.up.radio) / FAST;
        s.contam = rnd() < (mastery(m.r) >= 25 ? 0.45 : 0.7) - 0.15 * S.up.salt;
        const want = emptyBlanks(m.r).map(b => R.blanks[b].ans).filter(a => D.P[a] && !owned(a, m.r) && !m.finds.some(f => f.pid === a) && !S.staff.some(o => o.carry === a));
        s.carry = s.contam ? (owned(R.twisted, m.r) || S.staff.some(o => o !== s && o.carry === R.twisted) ? null : R.twisted) : (want.length ? pick(want) : null);
        out.deaths.push({ name: s.name, missing: true });
      } else {
        s.status = 'dead';
        S.wall.push({ name: s.name, grade: s.grade, room: m.r, day: S.day, face: s.face });
        out.deaths.push({ name: s.name, missing: false });
      }
    });
    if (m.wasContam) {
      const s = S.staff.find(x => x.id === m.wasContam);
      if (s) { s.status = 'gone'; out.vanished = s.name; }
    }
    m.survivors.forEach(i => {
      const s = team[i]; if (!s || s.status === 'gone') return;
      s.status = 'ready'; s.exp += 1 + S.up.train;
      if (s.exp >= 2 && s.grade < 3) { s.grade += 1; s.exp = 0; out.ups.push(s.name); }
      if (s.grade >= 3) s.exp = Math.min(s.exp, 2);
      out.survivors.push(s.name);
    });
    S.staff = S.staff.filter(s => s.status !== 'dead' && s.status !== 'gone');
    // 하루 정산
    const pay = [];
    if (out.survivors.length) pay.push(['생존 귀환 수당', 2 * out.survivors.length]);
    const newPass = R.lines.filter(L => L.ev && m.results[L.id] === 'pass' && !(m.prevPass || []).includes(L.id)).length;
    if (newPass && !RS.clear) pay.push(['새로 확인한 수칙', 3 * newPass]);
    if (RS.clear) pay.push(['안정화 방 근무', 6]);
    if (S.up.pay) pay.forEach(p => p[1] = Math.round(p[1] * (1 + 0.25 * S.up.pay)));
    out.pay = pay; out.day = S.day;
    for (const [, v] of pay) S.budget += v;
    // 한 번 통과한 줄은 남는다: 지금 수칙서 그대로 모든 줄이 통과 기록을 가지면 안정화
    m.cleared = R.lines.every(L => { const v = RS.verify[L.id]; return v && v.res === 'pass' && v.combo === m.combos[L.id]; });
    if (m.cleared && !RS.clear) {
      RS.clear = true; S.budget += R.reward; out.cleared = true; out.reward = R.reward;
      const nx = D.ROOM_ORDER[D.ROOM_ORDER.indexOf(m.r) + 1];
      if (nx) { S.rooms[nx].open = true; out.opened = nx; }
    }
    // 방 숙련: 죽은 판에도 쌓인다
    S.mast = S.mast || {}; const before = mastery(m.r);
    S.mast[m.r] = Math.min(100, before + 3 + 2 * out.deaths.length);
    out.mast = [before, mastery(m.r)];
    if (out.cleared && (S.team || 2) < 3) { S.team = 3; out.teamUp = true; S.teamUpAt = now(); }
    if (out.cleared) S.propNew = { k: 'room_' + m.r, at: now() };
    S.mission = null; S.report = out;
    S.tapes.unshift({ day: S.day, r: m.r, names: out.names, m, infos: team.map(s => ({ face: s.face, tag: D.GRADES[s.grade].col, grade: s.grade })), out: { deaths: out.deaths, survivors: out.survivors, cleared: out.cleared } });
    S.tapes = S.tapes.slice(0, 5);
    save();
    return out;
  }

  // 조각은 여러 번 주워야 한 장이 된다 (조건·행동 3번, 숫자 2번)
  const NEED = { c: 3, a: 3, n: 2 };
  function gather(pid, src, rm) {
    S.frag = S.frag || {};
    const k = pid + '@' + (rm || D.P[pid].room || 'lobby');
    S.frag[k] = (S.frag[k] || 0) + 1;
    const need = Math.max(1, NEED[D.P[pid].t] - S.up.archive);
    if (S.frag[k] >= need) { S.frag[k] = 0; return { done: true, it: collect(pid, src, rm), n: need, need }; }
    return { done: false, n: S.frag[k], need };
  }
  function collect(pid, src, rm) {
    const it = { u: uid(), pid, src, room: rm || D.P[pid].room, fade: 0, fresh: true };
    S.inv.push(it);
    const r = it.room;
    for (const b in room(r).blanks) { const bl = room(r).blanks[b]; if ((bl.t === 'n' ? D.P[pid].val === bl.ans : pid === bl.ans)) S.rooms[r].seenSrc[b] = true; }
    return it;
  }

  function place(r, b, u) {
    const bl = room(r).blanks[b], it = piece(u); if (!bl || !it) return 'none';
    if (D.P[it.pid].t !== bl.t) return 'shape';
    const prev = inSlot(u); if (prev) delete S.rooms[prev[0]].slots[prev[1]];
    S.rooms[r].slots[b] = u; it.fresh = false; save(); return 'ok';
  }
  function unplace(r, b) { delete S.rooms[r].slots[b]; save(); }

  function freeGap() { return FREE_RECRUIT * (1 - 0.25 * S.up.bed); }
  // 관리실 시설 10가지. 단계마다 효과가 한 번 더 붙는다
  const UPS = {
    bed: { name: '숙직실 침대', icon: 'bed', desc: '공짜 신입 25% 빨리', cost: [10, 25] },
    elev: { name: '엘리베이터 수리', icon: 'elev', desc: '탈출 성공 +15%', cost: [15, 30] },
    cctv: { name: 'CCTV 증설', icon: 'cam', desc: '조각 발견 +10%', cost: [15, 30] },
    train: { name: '훈련실', icon: 'up', desc: '귀환 경험 +1', cost: [20, 45] },
    pay: { name: '결재함', icon: 'coin', desc: '하루 정산 +25%', cost: [20, 40] },
    med: { name: '의무실', icon: 'med', desc: '사망 대신 실종 +20%', cost: [25, 50] },
    radio: { name: '무전 중계기', icon: 'radio', desc: '실종자 30% 빨리 귀환', cost: [25, 45] },
    salt: { name: '소금 창고', icon: 'salt', desc: '귀환자 오염 -15%', cost: [30, 55] },
    lounge: { name: '휴게실', icon: 'cup', desc: '직원 정원 +1', cost: [35, 70] },
    archive: { name: '기록 보관실', icon: 'box', desc: '조각 완성에 필요한 수 -1', cost: [80] },
  };
  for (const k in UPS) UPS[k].k = k;
  function upgrade(k) { const u = UPS[k], lv = S.up[k] || 0; if (lv >= u.cost.length) return 'max'; if (S.budget < u.cost[lv]) return 'money'; S.budget -= u.cost[lv]; S.up[k] = lv + 1; S.propNew = { k: k + S.up[k], at: now() }; save(); return 'ok'; }
  // 시설 단계: 산 시설 칸 수. 3칸부터 신입이 2급으로 온다
  function stage() { return Object.keys(UPS).reduce((a, k) => a + (S.up[k] || 0), 0); }
  function recruitGrade() { return stage() >= 3 ? 1 : 0; }
  function mastery(r) { return Math.min(100, (S.mast || {})[r] || 0); }
  function recruitCost() { return 5 * 2 ** S.recruits; }
  const living = () => S.staff.filter(s => s.status !== 'missing' && s.status !== 'knock').length;
  function recruit(paid) {
    if (living() >= cap()) return 'full';
    if (paid) { const c = recruitCost(); if (S.budget < c) return 'money'; S.budget -= c; S.recruits += 1; }
    const s = newStaff(recruitGrade()); S.staff.push(s); save(); return s;
  }

  // 매 틱: 공짜 충원, 실종자 노크, 귀환
  function tick() {
    const t = now(), out = {};
    if (S.mission && t >= S.mission.start + S.mission.dur * S.mission.end) out.returned = finish();
    // 안정화한 방 관리비: 하루마다 방 하나당 예산 +3 (켜 둔 동안 계속 쌓임)
    const stable = D.ROOM_ORDER.filter(r => S.rooms[r].clear).length;
    if (!S.nextIncome) S.nextIncome = t + DAY;
    if (t >= S.nextIncome) { if (stable) { S.budget += 3 * stable; out.income = 3 * stable; } S.nextIncome = t + DAY; save(); }
    // 안정화한 방 직원이 야간 일지를 우편함에 꽂는다(최대 3장)
    if (!S.nextMail) S.nextMail = t + DAY * 2;
    if (t >= S.nextMail) { if (stable && (S.mail || 0) < 3) { S.mail = (S.mail || 0) + 1; out.mail = true; save(); } S.nextMail = t + DAY * 2; }
    if (t >= S.nextFree) {
      if (living() < cap()) { const s = recruit(false); if (typeof s === 'object') out.freeRecruit = s; }
      S.nextFree = t + freeGap();
    }
    for (const s of S.staff) {
      if (s.status === 'missing' && t >= s.returnAt) { s.status = 'knock'; s.knockAt = t; out.knock = s; save(); }
      if (s.status === 'knock' && s.carry) s.fade = Math.min(0.55, (t - s.knockAt) / (DAY * 3));
    }
    return out;
  }

  function judge(id, keep) {
    const s = S.staff.find(x => x.id === id); if (!s) return null;
    const res = { name: s.name, contam: !!s.contam, keep, piece: null };
    if (keep) {
      if (s.carry) { const it = collect(s.carry, '실종자가 가져옴', s.room); it.fade = s.fade || 0; res.piece = s.carry; }
      if (living() >= cap()) { s.status = 'gone'; res.noRoom = true; }
      else s.status = 'ready';
    } else {
      s.status = 'gone';
      if (!s.contam) S.wall.push({ name: s.name, grade: s.grade, room: s.room, day: S.day, face: s.face, purged: true });
    }
    s.carry = null; s.fade = 0;
    S.staff = S.staff.filter(x => x.status !== 'gone');
    save(); return res;
  }

  // 꺼 둔 동안 쓰인 야간 근무 일지
  function nightLogs() {
    const away = now() - (S.seen || now());
    const stable = D.ROOM_ORDER.filter(r => S.rooms[r].clear);
    if (!stable.length || away < LOG_UNIT) return [];
    const n = Math.min(3 - (S.mail || 0), Math.floor(away / LOG_UNIT));
    if (n > 0) { S.mail = (S.mail || 0) + n; save(); }
    return [];
  }
  function takeMail() {
    const stable = D.ROOM_ORDER.filter(r => S.rooms[r].clear), n = S.mail || 0;
    if (!n || !stable.length) return [];
    const logs = [];
    for (let i = 0; i < n; i++) {
      const r = stable[i % stable.length];
      logs.push({ r, text: D.LOGS[r][(S.logsGot + i) % D.LOGS[r].length] });
    }
    S.logsGot += n; S.budget += 5 * n; S.mail = 0; save();
    return logs;
  }

  return { get S() { return S; }, FAST, DAY, CAP, cap, load, save, reset, deploy, tick, finish, collect, place, unplace, gather, recruit, recruitCost, judge, upgrade, UPS, freeGap, nightLogs, takeMail, stage, recruitGrade, mastery,
    room, blanksOf, slotPid, correct, lineState, lineView, inSlot, emptyBlanks, owned, piece, living, now };
})();
