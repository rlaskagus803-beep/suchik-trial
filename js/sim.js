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
  const cap = () => CAP + ((S && S.up.lounge) || 0) + (S ? E('cap') : 0);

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
    return { id: uid(), name: name || (free.length ? pick(free) : '신입' + Math.floor(rnd() * 99)), face: face(), grade, lv: grade * 2 + 1, exp: 0, q: qi, status: 'ready', no: String(1000 + Math.floor(rnd() * 9000)) };
  }

  function fresh() {
    S = { v: 1, budget: 20, day: 0, recruits: 0, nextFree: now() + FREE_RECRUIT, staff: [], wall: [], inv: [], rooms: {}, sel: 'lobby', mission: null, report: null, seen: now(), intro: true, logsGot: 0, missions: 0, up: {}, auto: true, pick: [], tapes: [] };
    const base = [['김도윤', 0, 0], ['박서연', 0, 1], ['이하준', 0, 2], ['최민재', 2, 3]];
    for (const [n, g, qi] of base) { const s = newStaff(g, n); s.q = qi; S.staff.push(s); }
    for (const r of D.ROOM_ORDER) S.rooms[r] = { open: r === 'lobby', clear: false, tries: 0, slots: {}, verify: {}, stamps: {}, seenSrc: {} };
    for (const k in UPS) S.up[k] = S.up[k] || 0;
    S.fork = {}; S.troph = {}; S.mats = {}; S.gear = []; S.variants = [];
    return S;
  }
  function load(data) {
    try {
      const raw = data && data.v ? data : JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && raw.v === 1) { S = raw; S.up = S.up || {}; S.team = S.team || 2; S.mast = S.mast || {}; S.mail = S.mail || 0; S.tapes = S.tapes || []; S.pick = S.pick || []; if (S.auto == null) S.auto = true; for (const k in UPS) S.up[k] = S.up[k] || 0; S.fork = S.fork || {}; S.troph = S.troph || {}; S.mats = S.mats || {}; S.gear = S.gear || []; S.variants = S.variants || []; for (const s of S.staff) s.no = s.no || String(1000 + Math.floor(rnd() * 9000)); } else fresh();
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
      return !owned(pid, wr) && pid !== awAns(wr);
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
    let today = evLines.filter(() => first || rnd() < (r === 'lobby' ? 0.65 : 0.45));
    if (!today.length && evLines.length) today = [pick(evLines)];
    today.forEach((L, i) => items.push({ kind: 'ev', L, t: slots[i % slots.length] + (rnd() - 0.5) * 0.05 }));
    const exitL = R.lines.find(L => L.exit);
    if (exitL) items.push({ kind: 'ev', L: exitL, t: 0.86 });
    items.sort((a, b) => a.t - b.t);

    const contamIdx = team.findIndex(s => s.contam);
    let foundAny = false;
    const used = [];
    // 각성(내다봄): 각성 직원만 볼 수 있는 빈칸의 단서를 찾아낸다
    const seer = team.findIndex(s => s.aw === 'sight' && !s.contam), aA = awAns(r);
    if (seer >= 0 && aA && !owned(aA, r) && S.rooms[r].slots[awBlank(r)] == null) {
      const sp = R.spots.look; reserved.add(aA); used.push(team[seer].id);
      finds.push({ t: 0.5, a: 'look', who: seer, pid: aA, x: sp[0], y: sp[1] }); ev.push({ t: 0.5, kind: 'sight', who: seer, pid: aA });
    }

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
        if (first && R.first && R.first[it.a] && R.first[it.a] !== awAns(r)) pid = R.first[it.a];
        else if (rnd() < 0.35 + 0.08 * g + 0.1 * S.up.cctv + E('find') + G(team[who], 'find') + (team[who].aw === 'sight' ? 0.1 : 0) + (it.a === 'chase' ? E('chase') : 0) || (!foundAny && it.a === 'note')) pid = weighted(R.finds[it.a].filter(([p]) => !reserved.has(p)));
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
        for (const i of here) if (rnd() >= D.GRADES[team[i].grade].p + E('judge') + G(team[i], 'judge')) dead.push(i);
        results[L.id] = dead.length ? 'dead' : 'judged';
      }
      if (dead.length && why !== 'contam') {
        const w = [...alive].find(i => team[i].aw === 'ward' && !used.includes(team[i].id));
        if (w !== undefined) { used.push(team[w].id); dead.length = 0; results[L.id] = 'judged'; ev.push({ t: t + 0.01, kind: 'ward', who: w }); }
      }
      ev.push({ t, kind: L.exit ? 'exit' : 'ev', line: L.id, res: why === 'contam' ? 'contam' : results[L.id], dead: dead.slice() });
      for (const i of dead) {
        alive.delete(i);
        const missing = why !== 'contam' && (first || rnd() < 0.4 + 0.2 * S.up.med + E('miss') + G(team[i], 'miss') + Math.min(0.25, 0.03 * ((team[i].lv || 1) - 1)));
        deaths.push({ i, line: L.id, missing, t: t + 0.03 });
        push(i, { t: t + 0.03, x: pos(i).x, y: pos(i).y, st: missing ? 'vanish' : 'dead' });
      }
      // 빈칸 줄에서 죽으면 마지막 장면에 그 빈칸의 단서가 남기도 한다
      if (dead.length && !first && why !== 'contam' && rnd() < 0.5) {
        const eb = blanksOf(L).filter(b => !S.rooms[r].slots[b]).map(b => { const bl = R.blanks[b]; return bl.t === 'n' ? 'n' + bl.ans : bl.ans; }).filter(p => D.P[p] && !reserved.has(p) && !owned(p, r) && p !== awAns(r));
        if (eb.length) { const p0 = pick(eb); reserved.add(p0); const d0 = kf[dead[0]][kf[dead[0]].length - 1]; finds.push({ t: t + 0.02, a: 'death', who: dead[0], pid: p0, x: d0.x, y: d0.y }); }
      }
      if (dead.length && L.ev.clue && L.ev.clue !== awAns(r) && !owned(L.ev.clue, r) && !reserved.has(L.ev.clue)) {
        reserved.add(L.ev.clue);
        const d0 = kf[dead[0]][kf[dead[0]].length - 1];
        finds.push({ t: t + 0.02, a: 'death', who: dead[0], pid: L.ev.clue, x: d0.x, y: d0.y });
      }
      if (dead.length || why === 'contam') {
        // 남은 사람은 엘리베이터로 탈출 시도
        for (const i of [...alive]) {
          const ok = first || rnd() < 0.45 + 0.1 * team[i].grade + 0.15 * S.up.elev + E('esc') + G(team[i], 'esc') + Math.min(0.25, 0.03 * ((team[i].lv || 1) - 1));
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
      combos: Object.fromEntries(R.lines.map(L => [L.id, combo(r, L)])), states, used, wasContam: contamIdx >= 0 ? teamIds[contamIdx] : null };
  }

  function deploy(r, teamIds) {
    if (S.mission || teamIds.length < 2 || teamIds.length > (S.team || 2)) return false;
    for (const id of teamIds) { const s = S.staff.find(x => x.id === id); if (!s || s.status !== 'ready') return false; }
    S.day += 1; S.recruits = 0;
    const prevPass = Object.entries(S.rooms[r].verify).filter(([, v]) => v.res === 'pass').map(([k]) => k);
    const m = plan(r, teamIds); m.prevPass = prevPass;
    for (const id of teamIds) { const s = S.staff.find(x => x.id === id); s.status = 'out'; s.photo = gearKind(s); }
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
        s.status = 'missing'; s.room = m.r; s.returnAt = now() + (40000 + rnd() * 70000) * Math.max(0.2, 1 - 0.3 * S.up.radio - E('ret')) / FAST;
        s.contam = rnd() < (mastery(m.r) >= 25 ? 0.45 : 0.7) - 0.15 * S.up.salt + E('contam') + G(s, 'contam');
        // 각성 전용 빈칸이 있는 방의 첫 실종자는 깨끗하게 돌아온다 (각성할 사람이 꼭 한 명은 생기게)
        if (awAns(m.r) && !S.staff.some(o => o.aw === 'sight') && !S.staff.some(o => o !== s && (o.status === 'missing' || o.status === 'knock') && !o.contam)) s.contam = false;
        const want = emptyBlanks(m.r).map(b => R.blanks[b].ans).filter(a => D.P[a] && !owned(a, m.r) && !m.finds.some(f => f.pid === a) && !S.staff.some(o => o.carry === a));
        s.carry = s.contam ? (owned(R.twisted, m.r) || S.staff.some(o => o !== s && o.carry === R.twisted) ? null : R.twisted) : (want.length ? pick(want) : null);
        out.deaths.push({ name: s.name, missing: true, lv: s.lv || 1 });
      } else {
        s.status = 'dead';
        S.wall.push({ name: s.name, grade: s.grade, room: m.r, day: S.day, face: s.face, lv: s.lv || 1 });
        out.deaths.push({ name: s.name, missing: false, lv: s.lv || 1 });
      }
    });
    if (m.wasContam) {
      const s = S.staff.find(x => x.id === m.wasContam);
      if (s) { s.status = 'gone'; out.vanished = s.name; }
    }
    m.survivors.forEach(i => {
      const s = team[i]; if (!s || s.status === 'gone') return;
      s.status = 'ready'; s.exp += 1 + S.up.train + E('exp') + G(s, 'exp');
      s.lv = (s.lv || 1) + 1; s.traits = s.traits || [];
      // 성장 하나로: Lv이 오르면 등급도 따라 오른다 (Lv3 2급 · Lv5 3급 · Lv7 4급)
      { const g2 = Math.min(3, Math.floor((s.lv - 1) / 2)); if (g2 > s.grade) { s.grade = g2; out.ups.push(s.name); } }
      if (s.lv % 2 === 1 && s.traits.length < 4) { const left = Object.keys(TRAITS).filter(k => !s.traits.includes(k)); const k = pick(left); s.traits.push(k); (out.traitUps = out.traitUps || []).push([s.name, k]); }

      out.survivors.push(s.name);
    });
    // 각성 불안정: 능력을 쓸 때만 오르고, 쉬면 내린다. 가득 차면 혼자 사라진다
    out.lost = [];
    for (const id of m.used || []) { const s = S.staff.find(x => x.id === id); if (s && s.aw) s.unst = Math.min(100, (s.unst || 0) + 25 * Math.max(0.2, 1 - 0.15 * S.up.salt + G(s, 'unst') - G(s, 'calm'))); }
    for (const s of S.staff) {
      if (!s.aw) continue;
      if (s.status === 'ready' && !m.team.includes(s.id)) s.unst = Math.max(0, (s.unst || 0) - 10);
      if ((s.unst || 0) >= 100 && (s.status === 'ready' || s.status === 'out')) {
        s.status = 'gone'; out.lost.push(s.name);
        S.mats.rare = (S.mats.rare || 0) + 1;
        S.variants.push({ name: s.name, face: s.face, r: m.r, day: S.day });
        S.gear.forEach(g => { if (g.who === s.id) g.who = null; });
      }
    }
    S.staff = S.staff.filter(s => s.status !== 'dead' && s.status !== 'gone');
    S.gear.forEach(g => { if (g.who && !S.staff.some(s => s.id === g.who)) g.who = null; });
    // 하루 정산
    const pay = [['출동 수당', 2]];
    if (out.survivors.length) pay.push(['생존 귀환 수당', (2 + E('survPay')) * out.survivors.length]);
    if (out.deaths.length) pay.push(['사망 기록', 3 * out.deaths.length]);
    const dn = out.deaths.filter(d => !d.missing).length; if (dn && E('deathPay')) pay.push(['사망 보험금', E('deathPay') * dn]);
    const newPass = R.lines.filter(L => L.ev && m.results[L.id] === 'pass' && !(m.prevPass || []).includes(L.id)).length;
    if (newPass && !RS.clear) pay.push(['새로 확인한 수칙', 3 * newPass]);
    if (RS.clear) pay.push(['안정화 방 근무', 6]);
    const pm = Math.max(0.2, 1 + 0.25 * S.up.pay + E('pay')); pay.forEach(p => p[1] = Math.round(p[1] * pm));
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
    S.mast[m.r] = Math.min(100, before + 3 + 2 * out.deaths.length + E('mast'));
    out.mast = [before, mastery(m.r)];
    if (out.cleared && (S.team || 2) < 3) { S.team = 3; out.teamUp = true; S.teamUpAt = now(); }
    if (out.cleared) S.propNew = { k: 'room_' + m.r, at: now() };
    S.mission = null; S.report = out;
    S.tapes.unshift({ day: S.day, r: m.r, names: out.names, m, infos: team.map(s => ({ face: s.face, tag: D.GRADES[s.grade].col, grade: s.grade, gk: s.photo || null, lv: s.lv || 1 })), out: { deaths: out.deaths, survivors: out.survivors, cleared: out.cleared } });
    S.tapes = S.tapes.slice(0, 5);
    save();
    return out;
  }

  // 조각은 여러 번 주워야 한 장이 된다 (조건·행동 3번, 숫자 2번)
  const NEED = { c: 3, a: 3, n: 2 };
  function gather(pid, src, rm, g) {
    S.frag = S.frag || {};
    const k = pid + '@' + (rm || D.P[pid].room || 'lobby');
    S.frag[k] = (S.frag[k] || 0) + 1;
    const need = pid === awAns(rm) ? 1 : Math.max(1, NEED[D.P[pid].t] - S.up.archive - ((rm || 'lobby') === 'lobby' ? 1 : 0));
    if (S.frag[k] >= need) { S.frag[k] = 0; return { done: true, it: collect(pid, src, rm, g), n: need, need }; }
    return { done: false, n: S.frag[k], need };
  }
  // 확신도(●1~3): 찾은 직원 등급이 높을수록 정답 조각엔 ●●●, 틀린 조각엔 ●가 붙을 확률이 높다
  function isAns(pid, r) { return Object.values(room(r).blanks).some(bl => bl.t === 'n' ? D.P[pid].val === bl.ans : pid === bl.ans); }
  function collect(pid, src, rm, g) {
    const it = { u: uid(), pid, src, room: rm || D.P[pid].room, fade: 0, fresh: true };
    const sharp = rnd() < 0.35 + 0.15 * (g == null ? 1 : g) + 0.002 * mastery(it.room);
    it.conf = sharp ? (isAns(pid, it.room) ? 3 : 1) : 2;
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

  function freeGap() { return FREE_RECRUIT * (1 - 0.25 * S.up.bed) * Math.max(0.3, 1 - E('free')); }
  // 관리실 시설 10가지. 단계마다 효과가 한 번 더 붙는다
  const UPS = {
    bed: { name: '숙직실 침대', icon: 'bed', desc: '공짜 신입 25% 빨리', cost: [15, 45] },
    elev: { name: '엘리베이터 수리', icon: 'elev', desc: '탈출 성공 +15%', cost: [25, 60] },
    cctv: { name: 'CCTV 증설', icon: 'cam', desc: '조각 발견 +10%', cost: [35, 75] },
    train: { name: '훈련실', icon: 'up', desc: '귀환 경험 +1', cost: [45, 90] },
    pay: { name: '결재함', icon: 'coin', desc: '하루 정산 +25%', cost: [55, 110] },
    med: { name: '의무실', icon: 'med', desc: '사망 대신 실종 +20%', cost: [70, 130] },
    radio: { name: '무전 중계기', icon: 'radio', desc: '실종자 30% 빨리 귀환', cost: [85, 150] },
    salt: { name: '소금 창고', icon: 'salt', desc: '귀환자 오염 -15%', cost: [100, 180] },
    lounge: { name: '휴게실', icon: 'cup', desc: '직원 정원 +1', cost: [120, 220] },
    archive: { name: '기록 보관실', icon: 'box', desc: '조각 완성에 필요한 수 -1', cost: [200] },
  };
  for (const k in UPS) UPS[k].k = k;
  // 3단계 갈림길: 두 효과 중 하나. 바꾸려면 반값
  const FORK = {
    bed: [60, { d: '공짜 신입 25% 더 빨리', e: { free: 0.25 } }, { d: '신입 30%가 2급', e: { rec2: 0.3 } }],
    elev: [55, { d: '탈출 +15% 더', e: { esc: 0.15 } }, { d: '사망 대신 실종 +15%', e: { miss: 0.15 } }],
    cctv: [55, { d: '조각 발견 +10% 더', e: { find: 0.1 } }, { d: '방 숙련 +2 더', e: { mast: 2 } }],
    train: [75, { d: '귀환 경험 +1 더', e: { exp: 1 } }, { d: '빈칸 대처 +5%', e: { judge: 0.05 } }],
    pay: [70, { d: '하루 정산 +25% 더', e: { pay: 0.25 } }, { d: '실종자 받으면 예산 +4', e: { retPay: 4 } }],
    med: [85, { d: '사망 대신 실종 +20% 더', e: { miss: 0.2 } }, { d: '사망 보험금 +5', e: { deathPay: 5 } }],
    radio: [75, { d: '실종자 30% 더 빨리', e: { ret: 0.3 } }, { d: '귀환자 오염 -15%', e: { contam: -0.15 } }],
    salt: [90, { d: '귀환자 오염 -15% 더', e: { contam: -0.15 } }, { d: '잔류물 쫓기 조각 +20%', e: { chase: 0.2 } }],
    lounge: [110, { d: '직원 정원 +1 더', e: { cap: 1 } }, { d: '생존 수당 2배', e: { survPay: 2 } }],
  };
  // 괴이 전리품: 안정화한 방의 괴이로 만든 시설. 효과와 부작용이 함께 온다
  const TROPHY = {
    lobby: { name: '석상 받침대', good: '조각 발견 +15%', bad: '귀환자 오염 +10%', e: { find: 0.15, contam: 0.1 } },
    wait: { name: '번호표 발권기', good: '공짜 신입 2배 빨리', bad: '신입은 늘 1급', e: { free: 0.5, rec1: 1 } },
    mirror: { name: '금 간 거울', good: '귀환 경험 +1', bad: '탈출 -10%', e: { exp: 1, esc: -0.1 } },
    stairs: { name: '층 표지판', good: '실종자 50% 빨리 귀환', bad: '사망 대신 실종 -15%', e: { ret: 0.5, miss: -0.15 } },
    duty: { name: '빈 근무표', good: '빈칸 대처 +8%', bad: '하루 정산 -20%', e: { judge: 0.08, pay: -0.2 } },
    hall: { name: '멈춘 벽시계', good: '탈출 +20%', bad: '조각 발견 -10%', e: { esc: 0.2, find: -0.1 } },
    lost: { name: '주인 없는 우산', good: '하루 정산 +40%', bad: '귀환자 오염 +10%', e: { pay: 0.4, contam: 0.1 } },
    lift: { name: '국화 화병', good: '방 숙련 +4', bad: '빈칸 대처 -4%', e: { mast: 4, judge: -0.04 } },
    counter: { name: '얼어붙은 창구 유리', good: '귀환자 오염 -25%', bad: '공짜 신입 50% 느리게', e: { contam: -0.25, free: -0.5 } },
    desk: { name: '미리 적힌 명부', good: '사망 대신 실종 +25%', bad: '실종자 50% 느리게 귀환', e: { miss: 0.25, ret: -0.5 } },
  };
  function E(k) {
    if (!S) return 0; let v = 0;
    for (const f in S.fork || {}) { const o = FORK[f] && FORK[f][S.fork[f]]; if (o && o.e[k]) v += o.e[k]; }
    for (const r in S.troph || {}) if (S.troph[r] && TROPHY[r].e[k]) v += TROPHY[r].e[k];
    return v;
  }
  const forkPrice = k => S.fork[k] ? Math.round(FORK[k][0] / 2) : FORK[k][0];
  function fork(k, side) {
    const F = FORK[k]; if (!F || (S.up[k] || 0) < UPS[k].cost.length || S.fork[k] === side) return 'no';
    const c = forkPrice(k); if (S.budget < c) return 'money';
    const first = !S.fork[k]; S.budget -= c; S.fork[k] = side; if (first) S.propNew = { k: k + 3, at: now() }; save(); return 'ok';
  }
  const trophyPrice = r => Math.round(D.ROOMS[r].reward * 0.8);
  function trophy(r) {
    if (!TROPHY[r] || !S.rooms[r] || !S.rooms[r].clear || S.troph[r]) return 'no';
    const c = trophyPrice(r); if (S.budget < c) return 'money';
    S.budget -= c; S.troph[r] = true; S.propNew = { k: 'tro_' + r, at: now() }; save(); return 'ok';
  }
  // 시설은 하나씩 열린다: 앞 시설을 사야 다음 시설이 보인다
  const nextUp = () => Object.keys(UPS).find(k => !S.up[k]) || null;
  function upgrade(k) { const u = UPS[k], lv = S.up[k] || 0; if (lv >= u.cost.length) return 'max'; if (!lv && k !== nextUp()) return 'locked'; if (S.budget < u.cost[lv]) return 'money'; S.budget -= u.cost[lv]; S.up[k] = lv + 1; S.propNew = { k: k + S.up[k], at: now() }; save(); return 'ok'; }
  // 시설 단계: 산 시설 칸 수. 3칸부터 신입이 2급으로 온다
  function stage() { return Object.keys(UPS).reduce((a, k) => a + (S.up[k] || 0) + (S.fork && S.fork[k] ? 1 : 0), 0) + Object.keys(S.troph || {}).length; }
  function recruitGrade() { if (E('rec1')) return 0; return Math.max(stage() >= 3 ? 1 : 0, rnd() < E('rec2') ? 1 : 0); }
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
      if (s.status === 'missing' && t >= s.returnAt) { s.status = 'knock'; s.knockAt = t; s.iv = interview(s); out.knock = s; save(); }
      if (s.status === 'knock' && s.hold != null && S.day > s.hold) s.revealed = true;
      if (s.status === 'knock' && s.carry) s.fade = Math.min(0.55, (t - s.knockAt) / (DAY * 3));
    }
    // 격리실은 2칸. 넘치거나 하루 넘게 둔 귀환자는 정체대로 자동 처리(각성은 면담해야만)
    const held = S.staff.filter(s => s.status === 'knock').sort((a, b) => a.knockAt - b.knockAt);
    held.forEach((s, i) => {
      if (i < held.length - 2 || (s.hold == null && t - s.knockAt > DAY * 1.5)) { const res = judge(s.id, !s.contam, true); (out.autoJudged = out.autoJudged || []).push(res); }
    });
    return out;
  }

  function judge(id, keep, auto) {
    const s = S.staff.find(x => x.id === id); if (!s) return null;
    const res = { name: s.name, contam: !!s.contam, keep, piece: null };
    if (keep) {
      S.budget += E('retPay');
      if (s.carry) { const it = collect(s.carry, '실종자가 가져옴', s.room); it.fade = s.fade || 0; res.piece = s.carry; }
      if (living() >= cap()) { s.status = 'gone'; res.noRoom = true; }
      else { s.status = 'ready'; if (false && !auto && !s.contam && !s.aw) { s.aw = awPick(); s.unst = 0; res.aw = s.aw; } }
    } else {
      s.status = 'gone';
      if (!s.contam) S.wall.push({ name: s.name, grade: s.grade, room: s.room, day: S.day, face: s.face, purged: true });
    }
    s.carry = null; s.fade = 0; s.iv = null; s.hold = null; s.revealed = false;
    S.staff = S.staff.filter(x => x.status !== 'gone');
    save(); return res;
  }

  // 격리실 면담: 출근 기록과 지금 모습·대답을 대조
  function interview(s) {
    const ck = s.contam ? room(s.room).contam.kind : null, gk = s.photo || null;
    const iv = { said: 0, no: s.no, band: false };
    if (s.contam) {
      const hidden = ck === gk;
      if (hidden || rnd() < 0.45) iv.said = 1;
      if (ck === 'ticket' || rnd() < 0.3) iv.no = s.no.slice(0, 3) + ((+s.no[3] + 1 + Math.floor(rnd() * 8)) % 10);
    } else iv.band = rnd() < 0.4;
    return iv;
  }
  function hold(id) { const s = S.staff.find(x => x.id === id); if (!s || s.status !== 'knock' || s.hold != null) return 'no'; s.hold = S.day; save(); return 'ok'; }
  // 각성: 내다봄(각성 전용 빈칸 단서) · 막아섬(한 근무에 한 번 죽음을 막음)
  function awPick() {
    const need = D.ROOM_ORDER.some(r => S.rooms[r].open && !S.rooms[r].clear && awAns(r) && !owned(awAns(r), r));
    const sight = S.staff.filter(s => s.aw === 'sight').length;
    return need && !sight ? 'sight' : rnd() < (need ? 0.6 : 0.4) ? 'sight' : 'ward';
  }
  // 후반 방(7번째부터)은 빈칸 하나를 각성 직원만 채울 수 있다
  function awBlank(r) {
    return null; // 정리(12-20): 각성 전용 빈칸은 뺌
    if (D.ROOM_ORDER.indexOf(r) < 6) return null;
    const bs = Object.entries(room(r).blanks).filter(([, b]) => b.t !== 'n'); return bs.length ? bs[bs.length - 1][0] : null;
  }
  function awAns(r) { const b = r && awBlank(r); return b ? room(r).blanks[b].ans : null; }

  // 잔향 장비: 안정화한 방의 잔향 재료로 만든다. 효과 하나 + 부작용 하나, 겉모습에 그 방 표식이 생김
  const GEAR_NAME = { lobby: '석상 손전등', wait: '번호표 부적', mirror: '거울 조각', stairs: '층수 열쇠', duty: '교대 완장', hall: '멈춘 손목시계', lost: '주인 없는 우산', lift: '국화 배지', counter: '입김 장갑', desk: '명부 만년필', rare: '잔향 결정' };
  const GOOD = { judge: ['빈칸 대처 +10%', 0.1], esc: ['탈출 +20%', 0.2], miss: ['사망 대신 실종 +30%', 0.3], find: ['조각 발견 +15%', 0.15], exp: ['귀환 경험 +1', 1], calm: ['불안정 절반', 0.5] };
  const BAD = { judge: ['빈칸 대처 -6%', -0.06], esc: ['탈출 -15%', -0.15], contam: ['실종되면 오염 +20%', 0.2], miss: ['사망 대신 실종 -20%', -0.2], find: ['조각 발견 -10%', -0.1], unst: ['불안정 +50%', 0.5] };
  const gearOf = s => s && S.gear.find(g => g.who === s.id);
  function gearKind(s) { const g = gearOf(s); if (!g) return null; return g.r === 'rare' ? 'tag' : room(g.r).contam.kind; }
  // 직원 특성: 살아 돌아올 때마다 레벨이 오르고, 홀수 레벨(3·5·7·9)마다 하나씩
  const TRAITS = { calm: ['침착', 'judge', 0.06], quick: ['빠른 발', 'esc', 0.12], eye: ['눈썰미', 'find', 0.1], tough: ['질긴 목숨', 'miss', 0.2], clean: ['맑은 정신', 'contam', -0.15], steady: ['버팀', 'unst', -0.3] };
  function G(s, k) { let v = 0; for (const t of (s && s.traits) || []) if (TRAITS[t] && TRAITS[t][1] === k) v += TRAITS[t][2]; const g = gearOf(s); if (!g) return v; for (const x of g.g) if (x === k) v += GOOD[x][1]; if (g.b === k) v += BAD[g.b][1]; return v; }
  function rollGear(g) {
    const gk = Object.keys(GOOD), bk = Object.keys(BAD);
    g.g = [pick(gk)]; if (g.r === 'rare') { let k2 = pick(gk); while (k2 === g.g[0]) k2 = pick(gk); g.g.push(k2); }
    let b = pick(bk); while (g.g.includes(b)) b = pick(bk); g.b = b;
  }
  const gearCap = () => Math.max(2, living());
  function craft(r) { if (!(S.mats[r] > 0)) return 'no'; if (S.gear.length >= gearCap()) return 'full'; S.mats[r] -= 1; const g = { u: uid(), r, who: null }; rollGear(g); S.gear.push(g); save(); return g; }
  const REROLL = 12;
  function reroll(u) { const g = S.gear.find(x => x.u === u); if (!g) return 'no'; if (S.budget < REROLL) return 'money'; S.budget -= REROLL; rollGear(g); save(); return 'ok'; }
  // 분해: 장비를 없애고 예산 4를 돌려받는다
  function scrap(u) { const g = S.gear.find(x => x.u === u); if (!g) return 'no'; S.gear = S.gear.filter(x => x !== g); S.budget += 4; save(); return 'ok'; }
  function equip(u, id) {
    const g = S.gear.find(x => x.u === u); if (!g) return 'no';
    const s = id && S.staff.find(x => x.id === id); if (id && (!s || s.status !== 'ready')) return 'busy';
    if (g.who) { const o = S.staff.find(x => x.id === g.who); if (o && o.status !== 'ready') return 'busy'; }
    S.gear.forEach(x => { if (id && x.who === id) x.who = null; });
    g.who = g.who === id ? null : id; save(); return 'ok';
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

  return { get S() { return S; }, FAST, DAY, CAP, cap, load, save, reset, deploy, tick, finish, collect, place, unplace, gather, recruit, recruitCost, judge, upgrade, nextUp, UPS, FORK, TROPHY, GEAR_NAME, GOOD, BAD, TRAITS, REROLL, craft, reroll, equip, scrap, gearCap, gearOf, gearKind, hold, awBlank, awAns, fork, forkPrice, trophy, trophyPrice, E, freeGap, nightLogs, takeMail, stage, recruitGrade, mastery,
    room, blanksOf, slotPid, correct, lineState, lineView, inSlot, emptyBlanks, owned, piece, living, now };
})();
