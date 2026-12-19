// 수칙서 괴담 시험판: 화면 (관리실 창, 띠, 바디캠, 대화 상자)
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T0 = performance.now();
  const secs = () => (performance.now() - T0) / 1000;
  let S;
  const gradeOf = s => D.GRADES[s.grade];
  const ckind = s => [SIM.gearKind(s), s.contam && s.room ? D.ROOMS[s.room].contam.kind : null].filter(Boolean);
  const trDesc = k => { const T = SIM.TRAITS[k]; const n = { judge: '빈칸 대처', esc: '탈출', find: '조각 발견', miss: '사망 대신 실종', contam: '실종 시 오염', unst: '불안정' }[T[1]]; return `${n} ${T[2] > 0 ? '+' : ''}${Math.round(T[2] * 100)}%`; };
  const AWN = { sight: '내다봄', ward: '막아섬' }, AWT = { sight: '각성 전용 빈칸의 단서를 본다', ward: '한 근무에 한 번 죽음을 막는다' };

  // ---------- 그린 텍스처를 CSS 변수로 ----------
  function paintTextures() {
    const st = document.documentElement.style;
    for (const k of ['metal', 'paper', 'btn', 'btnHot', 'btnDark', 'ink', 'scrap', 'tab']) st.setProperty('--tx-' + k, `url(${ART.tex(k)})`);
    for (const k of ['paper', 'desk', 'wall']) st.setProperty('--bg-' + k, `url(${ART.bgTex(k)})`);
    st.setProperty('--stamp-red', `url(${ART.stampURL('#b8281c', '#e9dcc0')})`);
    st.setProperty('--stamp-blue', `url(${ART.stampURL('#2a5aa8', '#e9dcc0')})`);
    const icons = { med: ['#ff6a5a', '#f4efe2'], radio: ['#c9d2d4', '#ff6a5a'], salt: ['#f4f4f4', '#8a9aa8'], cup: ['#e8c890', '#f4efe2'], box: ['#c8a060', '#7a5a2a'], coin: ['#f0c040', '#b88a20'], clock: ['#e8e4d6'], person: ['#e8e4d6'], eye: ['#e8e4d6'], hand: ['#e8e4d6'], torch: ['#ffd54a'], pen: ['#e8e4d6'], cam: ['#ff6a5a'], elev: ['#c9d2d4'], book: ['#e8e4d6'], skull: ['#e8e4d6'], up: ['#7fc46a'], plus: ['#2a2a2a'], bed: ['#c9d2d4'], door: ['#e8e4d6'] };
    for (const [k, [a, b]] of Object.entries(icons)) st.setProperty('--ic-' + k, `url(${ART.iconURL(k, a, b)})`);
  }
  const faceCache = {};
  function face(s, opts = {}) {
    const k = s.id + JSON.stringify(opts) + s.grade;
    if (!faceCache[k + '|' + (s.lv || 1)]) faceCache[k + '|' + (s.lv || 1)] = ART.faceURL(s.face, { tag: gradeOf(s).col, lv: s.lv || 1, ...opts });
    return faceCache[k + '|' + (s.lv || 1)];
  }

  // ---------- 소리 (짧은 효과음) ----------
  let AC = null, mute = false;
  function snd(kind) {
    if (mute) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      const P = { knock: [90, 'square', 0.12, 2], ding: [880, 'sine', 0.5, 1], tick: [1400, 'square', 0.03, 1], bad: [110, 'sawtooth', 0.4, 1], ok: [660, 'triangle', 0.18, 1], paper: [300, 'triangle', 0.05, 1] }[kind];
      if (!P) return;
      o.type = P[1]; o.frequency.value = P[0];
      g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < P[3]; i++) { g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.18 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + P[2]); }
      if (kind === 'ding') { o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(660, t + 0.25); }
      o.start(t); o.stop(t + P[3] * 0.18 + P[2] + 0.05);
    } catch (e) { }
  }

  // ---------- 알림 ----------
  let flashT = null;
  function notify(title, body) {
    toast(`${title} · ${body}`);
    if (document.hidden) {
      try { if (window.Notification && Notification.permission === 'granted') new Notification(title, { body }); } catch (e) { }
      let on = false; clearInterval(flashT);
      flashT = setInterval(() => { document.title = (on = !on) ? '● ' + title : '수칙서 괴담 시험판 2'; }, 900);
    }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clearInterval(flashT); document.title = '수칙서 괴담 시험판 2'; } });
  function askNotify() { try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission().catch(() => { }); } catch (e) { } }
  function toast(msg, kind) {
    return; // 알림 상자는 쓰지 않는다 (띠와 화면이 상태를 보여 줌)
    const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = msg;
    $('#toasts').appendChild(el); setTimeout(() => el.classList.add('out'), 3800); setTimeout(() => el.remove(), 4400);
  }

  // ---------- 상단 ----------
  function renderTop() {
    $('#budget').textContent = S.budget;
    $('#day').textContent = S.day;
    const cleared = D.ROOM_ORDER.filter(r => S.rooms[r].clear).length;
    $('#prog').innerHTML = D.ROOM_ORDER.map(r => {
      const RS = S.rooms[r], R = D.ROOMS[r];
      const evl = R.lines.filter(L => L.ev), ok = evl.filter(L => SIM.lineView(r, L).res === 'pass').length;
      const cls = RS.clear ? 'done' : RS.open ? 'open' : 'lock';
      return `<span class="pg ${cls}" title="${esc(R.name)}">${esc(R.short)} <b>${RS.open ? ok + '/' + evl.length : '잠김'}</b></span>`;
    }).join('<i class="arr"></i>') ;
  }

  // ---------- 직원 ----------
  function statusText(s) {
    return { ready: '대기', out: '투입 중', missing: '실종', knock: '문 앞에 누가 있다' }[s.status] || s.status;
  }
  function renderStaff() {
    const list = S.staff.map(s => {
      const g = gradeOf(s), sel = S.pick.includes(s.id), busy = s.status !== 'ready';
      const opts = { ck: ckind(s) };
      if (s.status === 'knock') return `<div class="card knock"><span class="face unknown"></span><span class="who"><b>${esc(s.name)}?</b><small>똑똑…</small></span><button class="btn talk hint" data-talk="${s.id}">확인</button></div>`;
      if (s.status === 'missing') return `<div class="card off"><span class="face" style="background-image:url(${face(s, opts)})"></span><span class="who"><b>${esc(s.name)}</b><small>실종</small></span></div>`;
      return `<div class="card ${s.status === 'out' ? 'sel' : ''}">
        <span class="face" style="background-image:url(${face(s, opts)})"></span>
        <span class="who"><b>${esc(s.name)} <i class="lv">Lv${s.lv || 1}</i></b><small>"${esc(D.QUIRKS[s.q][0])}"</small>${(s.traits || []).length ? `<small class="trs">${s.traits.map(k => `<i title="${esc(trDesc(k))}">${esc(SIM.TRAITS[k][0])}</i>`).join('')}</small>` : ''}${SIM.gearOf(s) ? `<small class="gearn">${esc(SIM.GEAR_NAME[SIM.gearOf(s).r])}</small>` : ''}${s.aw ? `<small class="awn" title="${AWT[s.aw]}">${AWN[s.aw]} <i class="unst"><i style="width:${Math.round(s.unst || 0)}%"></i></i></small>` : ''}</span>
        <span class="grade" style="--g:${g.col}">${g.n}<small>대처 ${Math.round(g.p * 100)}%</small></span>
        ${s.status === 'out' ? '<span class="st">투입 중</span>' : ''}</div>`;
    }).join('');
    $('#staffList').innerHTML = list;
    const full = SIM.living() >= SIM.cap();
    const left = Math.max(0, Math.ceil((S.nextFree - SIM.now()) / 1000));
    $('#freeHire').textContent = full ? '' : `무료 신입 ${mmss(left)}`;
    $('#cap').textContent = `${SIM.living()}/${SIM.cap()}`;
    // 시설
    $('#ups').innerHTML = Object.entries(SIM.UPS).map(([k, u]) => {
      const lv = S.up[k], max = lv >= u.cost.length, c = u.cost[lv];
      const can = !max && S.budget >= c;
      if (!lv && k !== SIM.nextUp()) return `<div class="ucard"><div class="up lockd"><i class="ic" style="background-image:var(--ic-${u.icon})"></i><span><b>?</b></span></div></div>`;
      const F = SIM.FORK[k], fk = S.fork[k];
      const main = `<button class="up ${max ? 'max' : ''}${can ? ' can' : ''}" data-up="${k}" ${can ? '' : 'disabled'}><i class="ic" style="background-image:var(--ic-${u.icon})"></i><span><b>${esc(u.name)}</b> <em>${'■'.repeat(lv)}${'□'.repeat(u.cost.length - lv)}${F ? (fk ? '◆' : '◇') : ''}</em><small>${esc(u.desc)}</small></span><span class="price">${max ? '완료' : '<i class="ic coin"></i>' + c}</span></button>`;
      if (!F) return `<div class="ucard">${main}</div>`;
      const fp = SIM.forkPrice(k);
      const forks = [1, 2].map(i => { const on = fk === i, ok = max && !on && S.budget >= fp;
        return `<button class="fk${on ? ' on' : ''}${ok ? ' can' : ''}${max ? '' : ' far'}" data-fork="${k}:${i}" ${ok ? '' : 'disabled'}><span>${esc(F[i].d)}</span>${on ? '' : max ? `<span class="price"><i class="ic coin"></i>${fp}</span>` : ''}</button>`; }).join('');
      return `<div class="ucard">${main}<div class="forks">${forks}</div></div>`;
    }).join('');
    $('#tros').innerHTML = D.ROOM_ORDER.map(r => { const T = SIM.TROPHY[r], RS = S.rooms[r];
      if (!RS || !RS.clear) return `<div class="tro lock"><b>${esc(D.ROOMS[r].short)}</b><span>?</span></div>`;
      const own = S.troph[r], c = SIM.trophyPrice(r), ok = !own && S.budget >= c;
      return `<button class="tro${own ? ' on' : ''}${ok ? ' can' : ''}" data-tro="${r}" ${ok ? '' : 'disabled'}><b>${esc(T.name)}</b><span class="g">${esc(T.good)}</span><span class="x">${esc(T.bad)}</span>${own ? '' : `<span class="price"><i class="ic coin"></i>${c}</span>`}</button>`; }).join('');
    $('#wall').innerHTML = S.wall.length ? S.wall.slice(-12).map(w => `<span class="plate" style="--g:${D.GRADES[w.grade].col}" title="${esc(D.ROOMS[w.room] ? D.ROOMS[w.room].name : '')} · ${w.day}일차${w.purged ? ' · 폐기' : ''}">${(w.lv || 1) >= 3 ? `<em class="wl">Lv${w.lv}</em> ` : ''}${esc(w.name)}${w.purged ? '<s>폐기</s>' : ''}</span>`).join('') : '';
  }
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // ---------- 수칙서 ----------
  let armed = null; // 클릭으로 고른 조각
  function renderBook() {
    const r = S.sel, R = D.ROOMS[r], RS = S.rooms[r];
    const firstLock = D.ROOM_ORDER.find(k => !S.rooms[k].open);
    $('#roomTabs').innerHTML = D.ROOM_ORDER.filter(k => S.rooms[k].open || k === firstLock).map(k => {
      const o = S.rooms[k].open, c = S.rooms[k].clear;
      const n = S.inv.filter(it => !SIM.inSlot(it.u) && roomOf(it) === k).length;
      return `<button class="tab ${k === r ? 'on' : ''}" data-room="${k}" ${o ? '' : 'disabled'} aria-pressed="${k === r}">${o ? esc(D.ROOMS[k].name) : '잠긴 방'}${c ? '<i class="ok">안정화</i>' : ''}</button>`;
    }).join('');
    let n = 0, lastGroup = '';
    const rows = R.lines.map(L => {
      n++;
      const v = SIM.lineView(r, L);
      const parts = L.parts.map(p => {
        if (typeof p === 'string') return esc(p);
        const bl = R.blanks[p.b], u = RS.slots[p.b], it = u && SIM.piece(u);
        const src = '';
        if (it) return `<span class="blank t-${bl.t} filled"><span class="txt" style="opacity:${1 - (it.fade || 0)}">${esc(D.P[it.pid].text)}</span>${cfDots(it)}${RS.clear ? '' : `<button class="bdel" data-del="${it.u}" aria-label="${esc(D.P[it.pid].text)} 버리기">✕</button>`}</span>`;
        return `<span class="blank t-${bl.t}${SIM.awBlank(r) === p.b ? ' aw' : ''}"><span class="txt">${bl.t === 'n' ? '　' : '　'.repeat(bl.t === 'c' ? 5 : 7)}</span>${src}</span>`;
      }).join('');
      const g = L.group !== lastGroup ? `<h4>${esc(L.group)}</h4>` : ''; lastGroup = L.group;
      const mark = v.res === 'pass' ? '<i class="mk ok" title="이 줄대로 하고 살아남음">✓</i>' : v.res === 'dead' ? '<i class="mk dead" title="이 줄에서 죽음">✗</i>' : v.res === 'judged' ? '<i class="mk judged" title="빈칸이 있었지만 직원이 스스로 넘김">?</i>' : '';
      return `${g}<div class="line ${v.res || ''} ${v.stamped ? 'stamped' : ''}"><span class="no">${n}.</span><span class="body">${parts}</span>${mark}${v.stamped ? '<span class="wrong">틀림</span>' : ''}</div>`;
    }).join('');
    const empty = SIM.emptyBlanks(r).length;
    $('#book').innerHTML = `<header><h3>${esc(R.book)} ${S.adopt && S.adopt[r] ? `<span class="ver big">${esc(S.adopt[r])}</span>` : ''}</h3><span class="anom">괴이: ${esc(R.anomaly)}</span></header>${rows}
      ${RS.clear ? '<div class="clearStamp">안정화</div>' : ''}
`;
    renderDeploy();
  }
  function renderDeploy() { }

  // ---------- 조각함 ----------
  const roomOf = it => it.room || D.P[it.pid].room;
  // ---------- 후보 수칙서: 조각을 자동으로 조합하고 고르게 한다 ----------
  function judgeP() {
    const g = S.staff.filter(s => s.status === 'ready' || s.status === 'out').map(s => D.GRADES[s.grade].p).sort((a, b) => b - a);
    return Math.max(0.02, (g.length ? (g[0] + (g[1] || g[0])) / 2 : 0.1) + SIM.E('judge'));
  }
  function escapeP() {
    const g = S.staff.filter(s => s.status === 'ready' || s.status === 'out').map(s => s.grade).sort((a, b) => b - a);
    return Math.min(0.95, 0.45 + 0.1 * (g[0] || 0) + 0.15 * S.up.elev + SIM.E('esc'));
  }
  const cfDots = it => it && it.conf ? `<i class="cf c${it.conf}">${'●'.repeat(it.conf)}${'○'.repeat(3 - it.conf)}</i>` : '';
  function estPiece(bl, it) {
    if (SIM.mastery(S.sel) >= 95) return it.pid === bl.ans ? 0.9 : 0.15;
    if (it.conf === 3) return 0.85; if (it.conf === 1) return 0.2;
    if (it.src === '실종자가 가져옴') return 0.7;
    const act = bl.src.split(' · ')[0], from = it.src.startsWith('바디캠') ? '바디캠' : it.src.replace('에서', '');
    return from === act ? (act === '바디캠' ? 0.85 : 0.7) : 0.35;
  }
  function lineOptions(r, L) {
    const R = D.ROOMS[r], RS = S.rooms[r], bs = SIM.blanksOf(L);
    const v = SIM.lineView(r, L);
    const curKey = bs.map(b => SIM.slotPid(r, b) || '_').join('|');
    if (v.res === 'pass') return [{ key: curKey, est: 1, pids: bs.map(b => SIM.slotPid(r, b)) }];
    const pool = S.inv.filter(it => roomOf(it) === r);
    const per = bs.map(b => {
      const bl = R.blanks[b], seen = {}, out = [{ pid: null, est: judgeP() }];
      for (const it of pool) if (D.P[it.pid].t === bl.t) { const e = estPiece(bl, it); if (!seen[it.pid] || seen[it.pid] < e) seen[it.pid] = e; }
      for (const pid in seen) out.push({ pid, est: seen[pid] });
      return out;
    });
    let combos = [[]];
    for (const opts of per) { const nx = []; for (const c of combos) for (const o of opts) nx.push(c.concat([o])); combos = nx.slice(0, 200); }
    const stamps = RS.stamps[L.id] || [];
    const res = [];
    for (const c of combos) {
      const pids = c.map(o => o.pid), key = pids.map(p => p || '_').join('|');
      if (stamps.includes(key)) continue;
      const need = {}; let ok = true;
      for (const p of pids) if (p) { need[p] = (need[p] || 0) + 1; if (need[p] > pool.filter(it => it.pid === p).length) ok = false; }
      if (!ok) continue;
      const blanks = pids.filter(p => !p).length;
      // 빈칸 하나마다 직원 대처 확률을 곱한다 (빈칸이 많을수록 위험)
      const est = c.reduce((a, o) => a * (o.pid ? o.est : judgeP() * 0.8), 1);
      res.push({ key, est, pids });
    }
    res.sort((a, b) => b.est - a.est);
    return res.length ? res : [{ key: bs.map(() => '_').join('|'), est: judgeP(), pids: bs.map(() => null) }];
  }
  function drafts(r) {
    const R = D.ROOMS[r], lines = R.lines.filter(L => SIM.blanksOf(L).length);
    const opts = lines.map(L => lineOptions(r, L));
    // 하루에 모든 줄이 시험되지는 않는다(줄마다 45%, 나갈 때 줄은 항상): 줄 생존 = 1 - 시험될 확률 × 틀릴 확률
    const q = L => L.exit ? 1 : r === 'lobby' ? 0.65 : 0.45;
    const mk = pick => ({ pick, surv: R.lines.filter(L => L.ev).reduce((a, L) => { const k = lines.indexOf(L); return a * (k < 0 ? 1 : 1 - q(L) * (1 - opts[k][pick[k]].est)); }, 1) });
    const list = [mk(lines.map(() => 0))];
    lines.forEach((L, k) => { if (opts[k].length > 1) { const p = lines.map(() => 0); p[k] = 1; list.push(mk(p)); } });
    lines.forEach((L, k) => { for (let j = 2; j < Math.min(5, opts[k].length); j++) { const p = lines.map(() => 0); p[k] = j; list.push(mk(p)); } });
    lines.forEach((L, k) => lines.forEach((L2, k2) => { if (k2 <= k || opts[k].length < 2 || opts[k2].length < 2) return; const p = lines.map(() => 0); p[k] = 1; p[k2] = 1; list.push(mk(p)); }));
    const seen = new Set(), out = [];
    const pool = S.inv.filter(it => roomOf(it) === r);
    const fits = d => { const need = {}; d.pick.forEach((p, k) => opts[k][p].pids.forEach(x => { if (x) need[x] = (need[x] || 0) + 1; })); return Object.entries(need).every(([x, n]) => pool.filter(it => it.pid === x).length >= n); };
    for (const d of list.sort((a, b) => b.surv - a.surv)) { if (!fits(d)) continue; const key = d.pick.map((p, k) => opts[k][p].key).join('/'); if (seen.has(key)) continue; seen.add(key); d.key = key; d.lines = lines; d.opts = opts; out.push(d); if (out.length >= (SIM.mastery(r) >= 50 ? 7 : 6)) break; }
    return out;
  }
  function currentKey(r) { return D.ROOMS[r].lines.filter(L => SIM.blanksOf(L).length).map(L => SIM.blanksOf(L).map(b => SIM.slotPid(r, b) || '_').join('|')).join('/'); }
  let shownDrafts = [];
  function renderTray() {
    const r = S.sel, R = D.ROOMS[r], cur = currentKey(r);
    shownDrafts = S.inv.some(it => roomOf(it) === r) ? drafts(r) : [];
    // 후보 묶음이 바뀔 때마다 판 번호가 올라간다
    S.ver = S.ver || {}; S.sig = S.sig || {}; S.adopt = S.adopt || {};
    const sig = shownDrafts.map(d => d.key).join(';');
    S.manual = S.manual || {};
    if (S.sig[r] !== sig) { S.sig[r] = sig; S.ver[r] = (S.ver[r] || 0) + 1; SIM.save(); }
    const ver = S.ver[r];
    // 가장 확률 높은 후보를 자동으로 적용 (플레이어가 폴더에서 직접 고르면 그 선택을 유지)
    if (!S.manual[r] && shownDrafts.length && shownDrafts[0].key !== cur && !S.rooms[r].clear) { applyDraft(0, `v${ver}a`, true); return; }
    const esc2 = escapeP();
    const cards = shownDrafts.map((d, i) => {
      const on = d.key === cur;
      const body = d.lines.map((L, k) => {
        const o = d.opts[k][d.pick[k]]; let bi = 0;
        const no = R.lines.indexOf(L) + 1;
        const txt2 = L.parts.map(p => { if (typeof p === 'string') return esc(p); const pid = o.pids[bi++], bl = R.blanks[p.b]; if (!pid) return `<i class="fb t-${bl.t}"></i>`; const it0 = S.inv.filter(x => x.pid === pid && roomOf(x) === r).sort((a, b) => (b.conf || 2) - (a.conf || 2))[0]; return `<b class="fp t-${bl.t}">${esc(D.P[pid].text)}${cfDots(it0)}</b>`; }).join('');
        return `<li><span class="no">${no}.</span>${txt2}</li>`;
      }).join('');
      const sv = Math.round(d.surv * 100), ep = Math.round(esc2 * 100);
      return `<button class="draft ${on ? 'on' : ''}" data-draft="${i}" data-label="v${ver}${'abcdefgh'[i]}" aria-pressed="${on}"><span class="ver">v${ver}${'abcdefgh'[i]}</span><ol>${body}</ol>
        <span class="meter"><span class="m"><i class="ic" style="background-image:var(--ic-person)"></i>생존 <b style="color:${sv >= 60 ? '#2a7a1a' : sv >= 30 ? '#9a7a20' : '#b8281c'}">${sv}%</b></span><span class="m"><i class="ic" style="background-image:var(--ic-elev)"></i>탈출 <b>${ep}%</b></span></span>
        ${on ? '<span class="adopt">채택</span>' : ''}</button>`;
    });
    const onIdx = shownDrafts.findIndex(d => d.key === cur);
    const n = shownDrafts.length, open = folderOpen === r;
    const better = S.manual[r] && n && !RSclear(r) && (onIdx < 0 || shownDrafts[0].surv > shownDrafts[onIdx].surv + 0.001) && shownDrafts[0].key !== cur;
    const folder = n ? `<button class="folder${open ? ' open' : ''}${better && !open ? ' hint' : ''}" data-folder aria-expanded="${open}"><i class="ftab"></i><span class="fname">v${ver}</span><span class="fcount">${n}</span></button>` : '';
    const shown = open ? cards.join('') : (onIdx >= 0 ? cards[onIdx] : '');
    $('#drafts').innerHTML = folder + `<div class="fbody${open ? ' open' : ''}">${shown}</div>`;
    $('#trayRoom').textContent = R.short;
  }
  const RSclear = r => S.rooms[r] && S.rooms[r].clear;
  let folderOpen = null;
  function applyDraft(i, label, auto) {
    const d = shownDrafts[i]; if (!d) return;
    S.manual = S.manual || {}; if (!auto) S.manual[S.sel] = true;
    S.adopt = S.adopt || {}; S.adopt[S.sel] = label;
    const r = S.sel, R = D.ROOMS[r];
    for (const b in R.blanks) SIM.unplace(r, b);
    const used = new Set();
    d.lines.forEach((L, k) => {
      const o = d.opts[k][d.pick[k]]; const bs = SIM.blanksOf(L);
      bs.forEach((b, j) => { const pid = o.pids[j]; if (!pid) return; const it = S.inv.find(x => x.pid === pid && roomOf(x) === r && !used.has(x.u) && !SIM.inSlot(x.u)); if (it) { used.add(it.u); SIM.place(r, b, it.u); } });
    });
    S.inv.forEach(it => { if (roomOf(it) === r) it.fresh = false; });
    SIM.save(); snd('paper'); renderBook(); renderTray(); renderTop();
  }



  // 기록 영상: 방 키 → art/cg-<방>.mp4 (원본 GIF visual/flow-art/anomalies-gpt, 교체는 파일만 바꾸면 됨)
  const CG = Object.fromEntries(D.ROOM_ORDER.map(r => [r, `art/cg-${r}.mp4`]));
  function cgOpen(r) { return CG[r] && S.rooms[r] && S.rooms[r].clear; }
  function renderCG() {
    S.cgSeen = S.cgSeen || {};
    const h = D.ROOM_ORDER.map(r => cgOpen(r)
      ? `<button class="cg${S.cgSeen[r] ? '' : ' hint'}" data-cg="${r}" aria-label="${D.ROOMS[r].name} 기록 영상"><video src="${CG[r]}#t=2" muted playsinline preload="metadata"></video><b>${D.ROOMS[r].name}</b></button>`
      : `<div class="cg lock" aria-label="잠김"></div>`).join('')
      + (S.variants || []).map(v => `<div class="cg var"><img alt="" src="${ART.faceURL(v.face, { bg: '#1a0a0e', smile: true, ck: ['noblink'] })}"><b>${esc(v.name)}의 얼굴을 한 ${esc(D.ROOMS[v.r].anomaly)}</b></div>`).join('');
    if ($('#cgs').dataset.h !== h) { $('#cgs').dataset.h = h; $('#cgs').innerHTML = h; }
    $('#winToggle').classList.toggle('hint', S.firstClue === 'tip' || (S.newUnl || []).length > 0 || (S.mail || 0) > 0 || Object.keys(CG).some(r => cgOpen(r) && !S.cgSeen[r]));
  }
  // 조각함: 방마다 모은 조각과 모으는 중인 조각. 의심스러운 조각은 버릴 수 있다
  function srcIcon(src) { src = src || ''; return src.includes('실종') ? 'door' : src.includes('바디캠') ? 'cam' : src.includes('둘러') ? 'eye' : src.includes('조사') ? 'hand' : src.includes('잔류') ? 'torch' : src.includes('기록') ? 'pen' : 'eye'; }
  function renderPieces() {
    const r = S.sel, box = $('#pieces'); if (!box) return;
    $('#pieceRoom').textContent = D.ROOMS[r].short || '';
    const own = S.inv.filter(it => roomOf(it) === r);
    const NEEDS = { c: 3, a: 3, n: 2 };
    const parts = Object.entries(S.frag || {}).filter(([k, n]) => n > 0 && k.split('@')[1] === r).map(([k, n]) => { const pid = k.split('@')[0]; return { pid, n, need: NEEDS[D.P[pid].t] || 3 }; });
    box.innerHTML = own.map(it => { const P = D.P[it.pid], used = !!SIM.inSlot(it.u);
      return `<span class="pc"><span class="scrap t-${P.t} mini${it.fresh ? ' fresh' : ''}" style="--f:${1 - (it.fade || 0)}"><i class="shape"></i><span class="txt">${esc(P.text)}</span></span><i class="src" style="background-image:var(--ic-${srcIcon(it.src)})"></i>${used ? '<i class="pin"></i>' : ''}<button class="del" data-del="${it.u}" aria-label="${esc(P.text)} 버리기">✕</button></span>`; }).join('')
      + parts.map(p => { const P = D.P[p.pid];
      return `<span class="pc part"><span class="scrap t-${P.t} mini"><i class="shape"></i><span class="txt">?</span><span class="dots">${Array.from({ length: p.need }, (_, i) => `<i class="${i < p.n ? 'on' : ''}"></i>`).join('')}</span></span></span>`; }).join('');
  }
  function discardPiece(u) {
    const it = S.inv.find(x => x.u === u); if (!it) return;
    const at = SIM.inSlot(u); if (at) SIM.unplace(at[0], at[1]);
    S.inv = S.inv.filter(x => x.u !== u);
    S.manual = S.manual || {}; S.manual[S.sel] = false;
    SIM.save(); snd('paper'); renderBook(); renderTray(); renderPieces(); renderTop();
  }
  let openSect = null;
  function fitSect() {
    const c = document.querySelector('#cctv'), k = document.querySelector('#console'); if (!c || !k) return;
    const a = c.getBoundingClientRect(), b = k.getBoundingClientRect();
    document.querySelectorAll('.sect').forEach(el => { el.style.top = Math.max(8, a.top) + 'px'; el.style.width = Math.max(a.width, Math.min(1180, innerWidth * .96)) + 'px'; el.style.maxHeight = Math.max(240, b.top - Math.max(8, a.top) - 10) + 'px'; });
  }
  addEventListener('resize', fitSect); addEventListener('scroll', fitSect, { passive: true });
  let bflash = null;
  function flash(d, why) { bflash = { d, why, at: secs() }; }
  // 잔향: 재료로 장비를 만들고, 다시 뽑고, 직원에게 채운다
  function renderGear() {
    const box = $('#gears'); if (!box) return;
    const mats = Object.entries(S.mats || {}).filter(([, n]) => n > 0);
    const ready = S.staff.filter(s => s.status === 'ready');
    const full = S.gear.length >= SIM.gearCap();
    $('#gearCap').textContent = `${S.gear.length}/${SIM.gearCap()}`;
    $('#mats').innerHTML = mats.map(([r, n]) => `<button class="mat${r === 'rare' ? ' rare' : ''}" data-craft="${r}" ${full ? 'disabled' : ''}><b>${esc(r === 'rare' ? '희귀 잔향' : D.ROOMS[r].short)}</b><span>×${n}</span><em>만들기</em></button>`).join('') || '<span class="none">—</span>';
    box.innerHTML = S.gear.map(g => {
      const w = g.who && S.staff.find(s => s.id === g.who);
      const chips = ready.map(s => `<button class="chip${g.who === s.id ? ' on' : ''}" data-equip="${g.u}:${s.id}">${esc(s.name)}</button>`).join('');
      return `<div class="gear${g.r === 'rare' ? ' rare' : ''}"><span class="gface" style="background-image:url(${ART.faceURL(w ? w.face : { skin: '#8a8a8a', hc: '#3a3a3a' }, { ck: [SIM.gearKind({ id: g.who }) || (g.r === 'rare' ? 'tag' : D.ROOMS[g.r].contam.kind)], bg: '#1a1d20' })})"></span>
        <div class="gb"><b>${esc(SIM.GEAR_NAME[g.r])}</b>${g.g.map(k => `<span class="g">${esc(SIM.GOOD[k][0])}</span>`).join('')}<span class="x">${esc(SIM.BAD[g.b][0])}</span>
        <div class="chips">${w && w.status !== 'ready' ? `<button class="chip on" disabled>${esc(w.name)}</button>` : ''}${chips}</div></div>
        <span class="gbtn"><button class="rr" data-reroll="${g.u}" ${S.budget >= SIM.REROLL ? '' : 'disabled'} title="다시 뽑기"><i class="ic coin"></i>${SIM.REROLL}</button><button class="rr sc" data-scrap="${g.u}" title="분해 +4">분해</button></span></div>`;
    }).join('');
  }
  // 기능은 진행에 따라 하나씩 열린다. 열리는 순간 띠에 한 번 알림
  const UNL_NAME = { book: '수칙서', staff: '직원', ups: '시설', cg: '기록 영상', gear: '잔향' };
  const UNL_IF = {
    book: () => !!S.firstClue || S.inv.length > 0,
    staff: () => S.unl.book && (S.staff.some(s => s.status === 'knock') || S.day >= 3),
    ups: () => S.unl.staff && S.day >= 4 && (S.budget >= SIM.UPS.bed.cost[0] || Object.values(S.up).some(v => v > 0)),
    cg: () => D.ROOM_ORDER.some(r => S.rooms[r].clear),
    gear: () => false, // 정리(12-20): 잔향은 뺌
  };
  function checkUnlocks(silent) {
    S.unl = S.unl || {}; S.newUnl = S.newUnl || []; let ch = false;
    for (const k in UNL_IF) if (!S.unl[k] && UNL_IF[k]()) { S.unl[k] = true; ch = true; if (!silent && k !== 'book') { S.newUnl.push(k); snd('ding'); } }
    if (ch) { SIM.save(); applyUnlocks(); renderCG(); }
  }
  function applyUnlocks() {
    S.unl = S.unl || {};
    document.querySelectorAll('#dock [data-sect]').forEach(b => { b.hidden = !S.unl[b.dataset.sect]; });
    const any = false; ['.troh', '#tros'].forEach(q => { const el = document.querySelector(q); if (el) el.hidden = !any; });
    if (openSect && !S.unl[openSect]) { openSect = null; }
  }
  function showSect() {
    fitSect();
    document.querySelectorAll('.sect').forEach(el => el.classList.toggle('on', el.id === 's-' + openSect));
    document.querySelectorAll('[data-sect]').forEach(el => { const on = el.dataset.sect === openSect; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); });
    const cgNew = Object.keys(CG).some(r => cgOpen(r) && !(S.cgSeen || {})[r]);
    const cgb = document.querySelector('[data-sect="cg"]'); if (cgb) cgb.classList.toggle('hint', cgNew && openSect !== 'cg');
    const gb = document.querySelector('[data-sect="gear"]'); if (gb) gb.classList.toggle('hint', openSect !== 'gear' && S.gear.length < SIM.gearCap() && Object.values(S.mats || {}).some(n => n > 0));
    const sb = document.querySelector('[data-sect="staff"]'); if (sb) sb.classList.toggle('hint', openSect !== 'staff' && S.staff.some(s => s.status === 'knock'));
    const ubn = document.querySelector('[data-sect="ups"]'); if (ubn) ubn.classList.toggle('hint', openSect !== 'ups' && (Object.entries(SIM.UPS).some(([k, u]) => (S.up[k] || k === SIM.nextUp()) && u.cost[S.up[k]] != null && S.budget >= u.cost[S.up[k]]) || Object.keys(SIM.FORK).some(k => S.up[k] >= SIM.UPS[k].cost.length && !S.fork[k] && S.budget >= SIM.forkPrice(k))));
    const pb = document.querySelector('[data-sect="pieces"]'); if (pb) pb.classList.toggle('hint', S.inv.some(it => it.fresh && roomOf(it) === S.sel) && openSect !== 'pieces');
  }
  function renderAll() { renderTop(); renderStaff(); renderBook(); renderTray(); renderCG(); renderPieces(); renderGear(); showSect(); }

  // ---------- 조각 끌어 넣기 ----------
  function tryPlace(b, u) {
    const r = S.sel, res = SIM.place(r, b, u);
    if (res === 'shape') { snd('bad'); const el = document.querySelector(`[data-blank="${b}"]`); el && (el.classList.add('shake'), setTimeout(() => el.classList.remove('shake'), 400)); return false; }
    if (res === 'ok') { snd('paper'); armed = null; renderBook(); renderTray(); renderTop(); return true; }
    return false;
  }
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const sc = e.target.closest('.scrap'); if (!sc) return;
    drag = { u: sc.dataset.u, x: e.clientX, y: e.clientY, el: sc, ghost: null, moved: false };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
      drag.moved = true; drag.ghost = drag.el.cloneNode(true); drag.ghost.classList.add('ghost'); document.body.appendChild(drag.ghost);
      armed = drag.u; markCan();
    }
    if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
  });
  document.addEventListener('pointerup', e => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved) return; // 클릭은 click에서 처리
    d.ghost && d.ghost.remove();
    const el = document.elementFromPoint(e.clientX, e.clientY), bl = el && el.closest('.blank');
    if (bl) tryPlace(bl.dataset.blank, d.u); else { armed = null; markCan(); }
    suppressClick = true; setTimeout(() => suppressClick = false, 0);
  });
  let suppressClick = false;
  function markCan() {
    const t = armed && SIM.piece(armed) ? D.P[SIM.piece(armed).pid].t : null;
    document.querySelectorAll('.blank').forEach(b => b.classList.toggle('can', !!t && b.classList.contains('t-' + t) && !b.classList.contains('filled')));
    document.querySelectorAll('.scrap').forEach(s => s.classList.toggle('armed', s.dataset.u === armed));
  }

  // ---------- 클릭 ----------
  document.addEventListener('click', e => {
    if (suppressClick) return;
    const t = e.target;
    const fl = t.closest('[data-flag]'); if (fl) { fl.classList.toggle('flag'); snd('tick'); return; }
    const tk = t.closest('[data-talk]'); if (tk) { openKnock(tk.dataset.talk); return; }
    const cr = t.closest('[data-craft]'); if (cr) { if (typeof SIM.craft(cr.dataset.craft) === 'object') { snd('ok'); renderAll(); } else snd('bad'); return; }
    const sp = t.closest('[data-scrap]'); if (sp) { if (SIM.scrap(sp.dataset.scrap) === 'ok') { flash(4, '분해'); snd('paper'); renderAll(); } return; }
    const rr = t.closest('[data-reroll]'); if (rr) { if (SIM.reroll(rr.dataset.reroll) === 'ok') { flash(-SIM.REROLL, '다시 뽑기'); snd('paper'); renderAll(); } else snd('bad'); return; }
    const eq = t.closest('[data-equip]'); if (eq) { const [u, id] = eq.dataset.equip.split(':'); if (SIM.equip(u, id) === 'ok') { snd('tick'); renderAll(); } else snd('bad'); return; }
    const sc = t.closest('.scrap'); if (sc && !sc.classList.contains('ghost')) { armed = armed === sc.dataset.u ? null : sc.dataset.u; snd('tick'); markCan(); return; }
    const fkb = t.closest('[data-fork]'); if (fkb) { const [k, i] = fkb.dataset.fork.split(':'); if (SIM.fork(k, +i) === 'ok') { snd('ok'); renderAll(); } else snd('bad'); return; }
    const trb = t.closest('[data-tro]'); if (trb) { if (SIM.trophy(trb.dataset.tro) === 'ok') { snd('ok'); renderAll(); } else snd('bad'); return; }
    const ub = t.closest('[data-up]'); if (ub) { if (SIM.upgrade(ub.dataset.up) === 'ok') { snd('ok'); renderAll(); } else snd('bad'); return; }
    const dl = t.closest('[data-del]'); if (dl) { discardPiece(dl.dataset.del); return; }
    const bl = t.closest('.blank');
    if (bl) {
      if (armed) { tryPlace(bl.dataset.blank, armed); return; }
      return;
    }
    const dk = t.closest('[data-sect]'); if (dk) { openSect = openSect === dk.dataset.sect ? null : dk.dataset.sect; snd('paper'); showSect(); return; }
    if (t.closest('[data-folder]')) { folderOpen = folderOpen === S.sel ? null : S.sel; snd('paper'); renderTray(); return; }
    const df = t.closest('[data-draft]'); if (df) { applyDraft(+df.dataset.draft, df.dataset.label); folderOpen = null; renderTray(); return; }
    const tb = t.closest('[data-room]'); if (tb) { S.sel = tb.dataset.room; armed = null; SIM.save(); renderBook(); renderTray(); renderTop(); renderPieces(); return; }
    const tp = t.closest('[data-tape]'); if (tp) { const x = S.tapes[+tp.dataset.tape]; x && playCam(x, null); return; }
    if (t.closest('#muteBtn')) { mute = !mute; $('#muteBtn').setAttribute('aria-pressed', !mute); $('#muteBtn .lbl').textContent = mute ? '소리 OFF' : '소리 ON'; return; }
    if (t.closest('#resetBtn')) { openReset(); return; }
    const cgb = t.closest('[data-cg]');
    if (cgb) { const r = cgb.dataset.cg; S.cgSeen = S.cgSeen || {}; S.cgSeen[r] = true; SIM.save(); renderCG(); dialog(`<video class="cgview" src="${CG[r]}" autoplay loop muted playsinline></video><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-act="close">닫기</button></div>`, 'camDlg'); return; }
    if (t.closest('#strip') && !replay) { const rc = strip.getBoundingClientRect(); const kn = S.staff.find(s => s.status === 'knock'); if ((e.clientX - rc.left) / rc.width * SW > 922 && kn) { openKnock(kn.id); return; } }
    if (t.closest('#strip') && S.tapes[0] && !replay) { const rc = strip.getBoundingClientRect(); if ((e.clientX - rc.left) / rc.width * SW > 922) { const tp = S.tapes[0]; replay = { tape: tp, cuts: cutsOf(tp.m, tp.infos, tp.r), t0: secs(), gathered: [] }; snd('tick'); return; } }
    if (t.closest('#strip') || t.closest('#winToggle')) { const o = $('#office').classList.toggle('closed'); $('#winToggle').setAttribute('aria-expanded', !o); $('#winToggle').classList.toggle('on', !o); if (!o) { if (S.firstClue === 'tip') { S.firstClue = 'done'; openSect = 'book'; SIM.save(); } else if ((S.newUnl || []).length) { openSect = S.newUnl.shift(); SIM.save(); } else if (S.staff.some(s => s.status === 'knock')) openSect = 'staff'; renderAll(); const ml = SIM.takeMail(); if (ml.length) { openLogs(ml); renderTop(); } renderCG(); } return; }
  });
  const SECTS = ['book', 'staff', 'ups', 'cg']; let kbi = 0;
  document.addEventListener('keydown', e => {
    if ($('#office').classList.contains('closed') || openDlg) return;
    if (e.target.closest && e.target.closest('input,textarea')) return;
    const n = SECTS.indexOf(SECTS[+e.key - 1]);
    let go = null;
    if (n >= 0) go = SECTS[n];
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { kbi = (kbi + (e.key === 'ArrowRight' ? 1 : SECTS.length - 1)) % SECTS.length; document.querySelectorAll('#dock .dk').forEach((b, i) => b.classList.toggle('kb', i === kbi)); e.preventDefault(); return; }
    else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) go = SECTS[kbi];
    else if (e.key === 'Escape' && openSect) { openSect = null; showSect(); return; }
    if (go && !(S.unl || {})[go]) go = null;
    if (go) { kbi = SECTS.indexOf(go); openSect = openSect === go ? null : go; snd('paper'); showSect(); e.preventDefault(); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('blank')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Escape') { armed = null; markCan(); }
  });

  function goDeploy(room) {
    if (S.mission || S.pick.length < 2) return;
    askNotify();
    const r = room || S.sel;
    const m = SIM.deploy(r, S.pick);
    if (m) { S.lastBook = S.lastBook || {}; S.lastBook[r] = bookKey(r); SIM.save(); snd('ding'); toast(`${S.day}일차 근무 시작 · ${D.ROOMS[r].name}`); S.pick = []; renderAll(); }
  }
  // 자동 근무: 수칙서를 고쳤으면 그 방으로, 안 고쳤으면 안정화한 방에서 안전 근무
  let autoAt = 0, autoWhy = '';
  function bookKey(r) { return D.ROOMS[r].lines.map(L => SIM.blanksOf(L).map(b => SIM.slotPid(r, b) || '_').join('|')).join('/'); }
  function autoTarget() {
    // 고른 방이 안정화됐으면 아직 못 푼 가장 앞 방으로 넘어간다
    if (S.rooms[S.sel].clear) { const nx = D.ROOM_ORDER.find(k => S.rooms[k].open && !S.rooms[k].clear); if (nx) { S.sel = nx; renderBook(); renderTop(); } }
    return [S.sel, ''];
  }
  // 자동 관리: 실종자 복귀, 충원, 시설 구입
  function autoManage() {
    let changed = false;
    for (const s of S.staff) if (s.status === 'knock' && s.id !== knockId && SIM.now() - s.knockAt > 6000 / SIM.FAST) { SIM.judge(s.id, true, true); changed = true; }
    const ready = S.staff.filter(s => s.status === 'ready').length;
    if (!S.mission && ready < 2 && SIM.living() < SIM.cap() && S.budget >= SIM.recruitCost()) { const c0 = SIM.recruitCost(); const n = SIM.recruit(true); if (typeof n === 'object') flash(-c0, '신입'); if (typeof n === 'object') { toast(`신입 ${n.name} 출근`); changed = true; } }
    if (changed) renderAll();
  }
  function autoDeploy() {
    const busy = armed || drag || replay;
    if (!S.auto || S.mission || busy) { autoAt = 0; autoWhy = ''; return; }
    const ready = S.staff.filter(s => s.status === 'ready');
    if (ready.length < 2) { autoAt = 0; autoWhy = '대기 직원 2명 필요'; return; }
    const [r, why] = autoTarget(); autoWhy = why;
    if (!r) { autoAt = 0; return; }
    if (!autoAt) { autoAt = SIM.now() + 10000 / Math.max(1, SIM.FAST / 2); return; }
    if (SIM.now() < autoAt) return;
    autoAt = 0;
    let team = S.pick.filter(id => ready.some(s => s.id === id));
    const size = S.team || 2;
    // 팀장 1명(지난 근무에 안 나간 사람 중 가장 고참) + 나머지는 경력 낮은 순. 고참은 번갈아 쉰다
    const vet = s => (s.lv || 1) * 10 + s.grade * 5 + s.exp;
    const last = new Set((S.tapes[0] && S.tapes[0].m.team) || []);
    if (!team.length) { const lead = ready.filter(s => !last.has(s.id)).sort((a, b) => vet(b) - vet(a))[0] || ready.slice().sort((a, b) => vet(b) - vet(a))[0]; if (lead) team.push(lead.id); }
    for (const s of ready.slice().sort((a, b) => vet(a) - vet(b))) { if (team.length >= size) break; if (!team.includes(s.id)) team.push(s.id); }
    S.pick = team.slice(0, size);
    goDeploy(r);
  }

  // ---------- 대화 상자 ----------
  let openDlg = null;
  function dialog(html, cls, onClose) {
    const d = $('#dlg'); d.className = 'dlg show ' + (cls || ''); d.innerHTML = `<div class="sheet">${html}</div>`;
    openDlg = { onClose };
    const f = d.querySelector('button'); f && f.focus({ preventScroll: true });
  }
  function closeDlg() { const d = $('#dlg'); d.className = 'dlg'; d.innerHTML = ''; const c = openDlg && openDlg.onClose; openDlg = null; c && c(); }
  $('#dlg').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'close') closeDlg(); else if (handlers[a]) handlers[a](b); });
  const handlers = {};

  function openIntro() {
    dialog(`<h2>인수인계 메모</h2>
      <p class="memo">오늘부터 야간 관리를 맡게 되었습니다. 이 건물 방마다 <b>야간 수칙서</b>가 있는데, 군데군데 지워져 있습니다.</p>
      <ol class="steps">
        <li><b>직원 2명을 골라 방에 투입</b>하세요. 하루 근무는 90초입니다. 아래 띠에서 지켜볼 수 있어요.</li>
        <li>근무 중 사건이 터지면 직원은 <b>수칙서를 줄 순서대로</b> 따릅니다. 빈칸이면 스스로 판단합니다(등급별 10~40%). 한 명이 죽으면 남은 한 명은 <b>엘리베이터로 탈출</b>을 시도합니다.</li>
        <li>돌아오면(또는 영상만 돌아오면) <b>바디캠</b>을 확인하세요. 찍혀 온 <b>단서 조각</b>을 수칙서 빈칸에 끌어 넣고 다시 보내세요.</li>
      </ol>
      <p class="memo small">조각이 다 맞는 건 아닙니다. 다른 방에서 흘러온 조각도 섞입니다. 실종된 직원이 돌아와 문을 두드리면… 잘 보고 판단하세요.</p>
      <div class="row"><button class="btn hot" data-act="close">근무 시작</button></div>`, 'intro', () => { S.intro = false; SIM.save(); });
  }
  function openReset() {
    dialog(`<h2>처음부터?</h2><div class="row"><button class="btn" data-act="close">취소</button><button class="btn hot" data-act="reset">전부 지우기</button></div>`, 'small');
  }
  handlers.reset = () => { armed = null; S = SIM.reset(); closeDlg(); renderAll(); };

  function openLogs(logs) {
    dialog(`<h2>야간 근무 일지</h2>
      ${logs.map(l => `<div class="log"><b>${esc(D.ROOMS[l.r].name)}</b><p>${esc(l.text)}</p></div>`).join('')}
      <div class="row"><button class="btn hot" data-act="close"><i class="ic coin"></i>+${logs.length * 5}</button></div>`, 'logs');
  }

  // 실종자 노크
  let knockId = null;
  function openKnock(id) {
    const s = S.staff.find(x => x.id === id); if (!s) return;
    knockId = id; snd('knock');
    const R = D.ROOMS[s.room]; s.iv = s.iv || { said: 0, no: s.no, band: false };
    const iv = s.iv, said = D.QUIRKS[s.q][iv.said];
    const P = s.carry ? D.P[s.carry] : null, hint = SIM.mastery(s.room) >= 25;
    const f = (k, a, b) => `<div class="f" data-flag="${k}"><span>${a}</span><b>${b}</b></div>`;
    dialog(`<h2>똑똑… ${esc(s.name)}?</h2>
      <div class="iv">
        <div class="doc old"><h5>출근 기록</h5><img alt="" src="${face(s, { bg: '#1a1d20', ck: s.photo ? [s.photo] : [] })}">
          ${f('n0', '이름', esc(s.name))}${f('no0', '사번', esc(s.no || '----'))}${f('q0', '말버릇', '"' + esc(D.QUIRKS[s.q][0]) + '"')}</div>
        <div class="doc now"><h5>지금</h5><canvas id="knockFace" width="96" height="96" data-flag="ph"></canvas>
          ${f('n1', '이름', esc(s.name))}${f('no1', '사번', esc(iv.no || '----'))}${f('q1', '대답', '"' + esc(said) + '"')}</div>
      </div>
      ${hint ? `<p class="ivhint">${esc(R.contam.hint)}</p>` : ''}
      ${s.revealed ? `<p class="stampv ${s.contam ? 'bad' : 'good'}">${s.contam ? '오염' : '정상'}</p>` : ''}
      ${P ? `<p class="carry"><span class="scrap t-${P.t} mini" style="--f:${1 - (s.fade || 0)}"><i class="shape"></i><span class="txt">${esc(P.text)}</span></span></p>` : ''}
      <div class="row"><button class="btn" data-act="keep">복귀</button><button class="btn hot" data-act="purge">폐기</button></div>`, 'knockDlg', () => { knockId = null; });
  }
  handlers.keep = () => judgeKnock(true);
  handlers.purge = () => judgeKnock(false);
  handlers.hold = () => { const s = S.staff.find(x => x.id === knockId); if (s && SIM.hold(s.id) === 'ok') { snd('paper'); closeDlg(); renderAll(); } };
  function judgeKnock(keep) {
    const s = S.staff.find(x => x.id === knockId); if (!s) return closeDlg();
    const res = SIM.judge(s.id, keep);
    const msg = res.contam ? '오염 개체였다' : '진짜였다';
    dialog(`<h2 class="${res.contam ? 'bad' : 'good'}">${esc(res.name)} · ${esc(msg)}</h2>${res.aw ? `<p class="awgot" title="${AWT[res.aw]}">각성 · ${AWN[res.aw]}</p>` : ''}${res.piece ? `<p><span class="scrap t-${D.P[res.piece].t} mini"><i class="shape"></i><span class="txt">${esc(D.P[res.piece].text)}</span></span></p>` : ''}<div class="row"><button class="btn hot" data-act="close">확인</button></div>`, 'small');
    snd(keep ? 'ok' : 'bad'); renderAll();
  }

  // ---------- 바디캠 ----------
  let cam = null;
  function cutsOf(m, infos, r) {
    const R = D.ROOMS[r], cuts = [];
    const names = m.team.map((id, i) => (S.staff.find(s => s.id === id) || {}).name || (S.tapes.find(t => t.m === m) || {}).names?.[i] || ('직원 ' + 'AB'[i]));
    const quirk = i => { const s = S.staff.find(x => x.id === m.team[i]); return s ? D.QUIRKS[s.q][0] : ''; };
    cuts.push({ tau: 0.04, cx: 60, cap: `${names[0]}: "${quirk(0) || '들어갑니다.'}"` });
    const acts = m.finds.filter(f => f.a !== 'death').slice(0, 2);
    for (const f of acts) cuts.push({ tau: f.t, cx: f.x, cap: `${names[f.who]} · ${D.ACTS[f.a].name}`, piece: f.pid });
    const evs = m.ev.filter(e => e.kind === 'ev' || e.kind === 'exit');
    const hit = evs.find(e => e.dead && e.dead.length) || null;
    const lineNo = id => R.lines.findIndex(L => L.id === id) + 1;
    const passed = evs.filter(e => e.res === 'pass' && e !== hit && e.kind !== 'exit').slice(0, hit ? 0 : 1);
    for (const e of passed) { const L = R.lines.find(x => x.id === e.line); cuts.push({ tau: e.t + 0.02, cx: SCENE.staffAt(m, 0, e.t).x, cap: `수칙 ${lineNo(e.line)}번을 따르는 중 · ${L.ev.sign}`, sub: L.ev.pass, ok: true }); }
    if (hit) {
      const L = R.lines.find(x => x.id === hit.line);
      const v = hit.dead[0], dx = SCENE.staffAt(m, v, hit.t).x;
      cuts.push({ tau: hit.t + 0.005, cx: dx, cap: hit.res === 'contam' ? `${names[1 - v]}이(가) 웃고 있다` : `수칙 ${lineNo(hit.line)}번을 따르는 중 · ${L.ev.sign}`, sub: hit.res === 'judged' ? '' : '', warn: true });
      const clue = m.finds.find(f => f.a === 'death');
      cuts.push({ tau: hit.t + 0.035, cx: dx, cap: hit.res === 'contam' ? '동료가 쓰러졌다. 그것은 어둠 속으로 걸어갔다' : L.ev.death, piece: clue && clue.pid, red: true, line: hit.res === 'contam' ? null : lineNo(hit.line) });
      const esc2 = m.ev.find(e => e.kind === 'escape');
      if (esc2) cuts.push({ tau: Math.min(m.end - 0.005, esc2.t + 0.05), cx: 60, cap: esc2.ok ? `${names[esc2.who]}: 엘리베이터로 탈출` : `${names[esc2.who]}: 엘리베이터까지 못 갔다`, sub: '', red: !esc2.ok });
    } else {
      cuts.push({ tau: 0.93, cx: 60, cap: '엘리베이터로 귀환', ok: true });
    }
    return cuts.slice(0, 5);
  }
  function playCam(tape, report) {
    const infos = tape.infos;
    const cuts = cutsOf(tape.m, infos, tape.r);
    cam = { tape, report, cuts, i: 0, t0: secs() };
    dialog(`<div class="cam"><canvas id="camCv" width="640" height="320"></canvas>
      <div class="hud"><span class="rec">● REC</span><span id="camTitle"></span><span id="camNo"></span></div>
      <div class="cap"><b id="camCap"></b><span id="camSub"></span></div>
      <div id="camPiece" class="campiece"></div></div>
      <div class="row"><button class="btn dark" data-act="camPrev">◀ 이전 컷</button><button class="btn hot" data-act="camNext">다음 컷 ▶</button></div>`, 'camDlg', () => { cam = null; });
    showCut();
  }
  function showCut() {
    if (!cam) return;
    const c = cam.cuts[cam.i], R = D.ROOMS[cam.tape.r];
    $('#camTitle').textContent = `CAM-${'AB'[0]} · ${R.name} · ${cam.tape.day}일차`;
    $('#camNo').textContent = `컷 ${cam.i + 1}/${cam.cuts.length}`;
    $('#camCap').textContent = c.cap; $('#camSub').textContent = c.sub || '';
    $('#camCap').className = c.red ? 'red' : c.ok ? 'ok' : '';
    $('#camPiece').innerHTML = c.piece ? `<span class="scrap t-${D.P[c.piece].t} mini"><i class="shape"></i><span class="txt">${esc(D.P[c.piece].text)}</span></span>` : '';
    if (c.piece) snd('paper'); if (c.red) snd('bad');
    const nx = document.querySelector('[data-act="camNext"]'); if (nx) nx.textContent = cam.i === cam.cuts.length - 1 ? (cam.report ? '보고서 ▶' : '닫기') : '다음 컷 ▶';
    cam.t0 = secs();
  }
  handlers.camNext = () => { if (!cam) return; if (cam.i < cam.cuts.length - 1) { cam.i++; showCut(); } else { const rep = cam.report; cam = null; rep ? openReport(rep) : closeDlg(); } };
  handlers.camPrev = () => { if (cam && cam.i > 0) { cam.i--; showCut(); } };
  function drawCam() {
    if (!cam) return; const cvs = $('#camCv'); if (!cvs) return;
    const c = cam.cuts[cam.i], tp = cam.tape;
    const sc = SCENE.draw('cam', tp.r, { mission: tp.m, tau: c.tau, t: 10 + (cam.i * 3.1), left: Math.ceil((1 - c.tau) * tp.m.dur / 1000), staffInfo: tp.infos.map((f, i) => ({ face: f.face, tag: f.tag, gk: f.gk, lv: f.lv, contam: tp.m.wasContam === tp.m.team[i], contamKind: D.ROOMS[tp.r].contam.kind })) });
    const x0 = Math.max(0, Math.min(160, Math.round(c.cx - 80)));
    SCENE.vhs(sc.c, x0, 0, 160, 80, cvs, secs() - cam.t0, c.red);
    const d = cvs.getContext('2d');
    d.font = '16px Galmuri11, monospace'; d.fillStyle = '#f2f2e8'; d.textAlign = 'right';
    const ts = 2 * 3600 + 13 * 60 + Math.round(c.tau * 5400); d.fillText(`0${Math.floor(ts / 3600)}:${String(Math.floor(ts / 60) % 60).padStart(2, '0')}:${String(ts % 60).padStart(2, '0')}`, 628, 310);
    if (c.line && Math.floor(secs() * 2) % 2) { d.fillStyle = 'rgba(255,60,40,.9)'; d.textAlign = 'left'; d.fillText(`수칙 ${c.line}번에서 기록 끊김`, 12, 310); }
  }

  // 하루 정산 보고서
  function openReport(rep) {
    const R = D.ROOMS[rep.r], m = rep.mission;
    const lines = R.lines.map((L, i) => { const res = m.results[L.id]; return `<li class="${res || 'none'}">수칙 ${i + 1}번 · ${res === 'pass' ? '따르고 살아남음 ✓' : res === 'dead' ? '이 줄에서 사고 ✗' : res === 'judged' ? '빈칸, 직원이 스스로 넘김' : '확인 못 함'}</li>`; }).join('');
    const total = (rep.pay || []).reduce((a, [, v]) => a + v, 0) + (rep.reward || 0);
    dialog(`<div class="report"><h2>일일 근무 보고서 <small>${rep.day}일차 · ${esc(R.name)}</small></h2>
      <div class="cols"><div><h4>인원</h4><ul>
        ${rep.survivors.map(n => `<li class="pass">${esc(n)} · 귀환 (경험 +1)</li>`).join('')}
        ${rep.deaths.map(d => `<li class="dead">${esc(d.name)} · ${d.missing ? '실종' : '사망'}</li>`).join('')}
        ${rep.vanished ? `<li class="dead">${esc(rep.vanished)} · 오염 개체, 어둠 속으로 사라짐</li>` : ''}
        ${rep.ups.map(n => `<li class="up">${esc(n)} · 승급!</li>`).join('')}
      </ul></div>
      <div><h4>수칙서 확인</h4><ul>${lines}</ul></div></div>
      <h4>회수한 조각 ${rep.pieces.length}개</h4>
      <div class="pcs">${rep.pieces.map(pid => `<span class="scrap t-${D.P[pid].t} mini"><i class="shape"></i><span class="txt">${esc(D.P[pid].text)}</span></span>`).join('') || '<small>없음</small>'}</div>
      <h4>예산 정산</h4><ul class="pay">${(rep.pay || []).map(([k, v]) => `<li>${esc(k)}<b>+${v}</b></li>`).join('')}${rep.reward ? `<li>방 안정화 보상<b>+${rep.reward}</b></li>` : ''}${total ? '' : '<li>없음<b>0</b></li>'}</ul>
      ${rep.cleared ? `<div class="bigStamp">안정화</div><p class="opened">${rep.opened ? `새 방이 열렸어요: ${esc(D.ROOMS[rep.opened].name)}` : '모든 방을 안정화했어요!'}</p>` : ''}
      <div class="row"><button class="btn hot" data-act="close">결재</button></div></div>`, 'repDlg', () => { S.report = null; SIM.save(); renderAll(); });
  }

  // 귀환 처리
  function onReturn(rep) {
    const finderG = pid => { const f = rep.mission.finds.find(x => x.pid === pid); if (!f) return 1; if (f.a === 'death') return 2; const s = S.staff.find(x => x.id === rep.mission.team[f.who]); return s ? s.grade : 0; };
    rep.gathered = rep.pieces.map(pid => ({ pid, ...SIM.gather(pid, srcLabel(rep, pid), rep.r, finderG(pid)) }));
    // 게임 첫 귀환: 첫 단서 하나는 바로 완성시키고 한 번만 알려 준다
    if (!S.firstClue && rep.pieces.length) {
      const pid = rep.pieces.find(p => p === (D.ROOMS[rep.r].first || {}).note) || rep.pieces[0];
      const g = rep.gathered.find(x => x.pid === pid);
      if (g && !g.done) { SIM.collect(pid, srcLabel(rep, pid), rep.r, finderG(pid)); g.done = true; g.n = g.need; S.frag[pid + '@' + rep.r] = 0; }
      S.firstClue = 'tip';
    }
    // 띠에 남는 "지난 근무" 한 줄
    const who = rep.deaths.map(d => `${(d.lv || 1) >= 3 ? 'Lv' + d.lv + ' ' : ''}${d.name} ${d.missing ? '실종' : '사망'}`).concat(rep.vanished ? [`${rep.vanished} 사라짐`] : []).concat((rep.lost || []).map(n => `${n} 사라짐`));
    { const tot = (rep.pay || []).reduce((a, [, v]) => a + v, 0) + (rep.reward || 0); if (tot) flash(tot, '정산'); }
    S.lastSum = { day: rep.day, r: rep.r, text: (who.length ? who.join(' · ') : '전원 귀환') + (rep.pieces.length ? ` · 조각 ${rep.pieces.length}` : '') + (rep.cleared ? ' · 안정화!' : ''), bad: who.length > 0, at: SIM.now() };
    SIM.save();
    const R = D.ROOMS[rep.r];
    const all = rep.survivors.length === 0;
    notify(all ? '바디캠 신호만 돌아왔다' : '직원 귀환', `${R.name} · 생존 ${rep.survivors.length} · 조각 ${rep.pieces.length}`);
    snd('ding');
    renderAll();
    if (rep.opened) toast(`새 방이 열렸어요: ${D.ROOMS[rep.opened].name}`);
    // 처음 몇 번은 바디캠을 바로 보여 주고, 이후엔 자동 근무를 막지 않는다
    S.report = null; SIM.save();
    const tp = S.tapes[0]; replay = { tape: tp, cuts: cutsOf(tp.m, tp.infos, tp.r), t0: secs(), gathered: rep.gathered };
  }
  function srcLabel(rep, pid) {
    const f = rep.mission.finds.find(x => x.pid === pid);
    return f ? (f.a === 'death' ? '바디캠 · 마지막 장면' : D.ACTS[f.a].name + '에서') : '';
  }
  let replay = null;
  const CUT = SIM.FAST > 15 ? 0.15 : 1.6;

  // ---------- 띠 ----------
  const strip = $('#strip'), sx = strip.getContext('2d');
  const SW = 1200, SH = 160;
  function txt(s, x, y, col, size, al, bold) { sx.font = `${bold ? '700 ' : ''}${size}px Galmuri11, monospace`; sx.textAlign = al || 'left'; sx.fillStyle = 'rgba(0,0,0,.6)'; sx.fillText(s, x + 2, y + 2); sx.fillStyle = col; sx.fillText(s, x, y); }
  function drawStrip() {
    const t = secs(), m = S.mission;
    const r = m ? m.r : S.sel;
    const knock = S.staff.find(s => s.status === 'knock');
    let tau = 0, infos = [];
    if (m) {
      tau = Math.min(m.end, (SIM.now() - m.start) / m.dur);
      infos = m.team.map(id => { const s = S.staff.find(x => x.id === id) || {}; return { face: s.face, grade: s.grade || 0, tag: s.grade != null ? D.GRADES[s.grade].col : '#888', contam: s.contam, contamKind: s.room ? D.ROOMS[s.room].contam.kind : null, gk: SIM.gearKind(s), lv: s.lv || 1 }; });
    }
    if (replay && secs() - replay.t0 >= replay.cuts.length * CUT) replay = null;
    if (replay) { drawReplay(t); return; }
    const sc = SCENE.draw('strip', r, { mission: m, tau, t, staffInfo: infos, idle: !m, knock: !!knock, left: m ? Math.ceil((m.start + m.dur * m.end - SIM.now()) / 1000) : null });
    sx.setTransform(1, 0, 0, 1, 0, 0);
    // 바탕(그린 금속 판)
    sx.fillStyle = '#121519'; sx.fillRect(0, 0, SW, SH);
    sx.imageSmoothingEnabled = false; sx.drawImage(sc.c, 280, 0, 640, 160);
    const ph = sc.ph.st, col = ph === 'event' ? '#ff4a3a' : ph === 'tense' ? '#e0b43c' : '#8aa3b3';
    // 왼쪽 판
    const R = D.ROOMS[r];
    txt(R.name, 20, 40, '#ebe6db', 26, 'left', true);
    if (m) {
      const left = Math.max(0, Math.ceil((m.start + m.dur * m.end - SIM.now()) / 1000));
      ART.R(sx, 20, 54, 16, 16, 'rgba(0,0,0,0)'); sx.drawImage(iconImg('clock'), 18, 52, 21, 21);
      txt(`귀환까지 ${mmss(left)}`, 46, 70, '#c9c4b4', 18);
      m.team.forEach((id, i) => {
        const s = S.staff.find(x => x.id === id), a = SCENE.staffAt(m, i, tau);
        const word = { search: D.ACTS[a.a] ? D.ACTS[a.a].name : '조사', watch: '비추는 중', tense: '위험!', run: '탈출!', dead: '사망', vanish: '실종', in: '엘리베이터', back: '뒷걸음', walk: '이동', smile: '…', gone: '사라짐' }[a.st] || '';
        const hot = ['tense', 'run', 'dead', 'vanish'].includes(a.st);
        const gap = m.team.length > 2 ? 24 : 32, fs = m.team.length > 2 ? 16 : 18;
        ART.R(sx, 20, 86 + i * gap, 13, 13, s ? D.GRADES[s.grade].col : '#666');
        txt(`${s ? s.name : '?'} ${word}`, 42, 98 + i * gap, hot ? '#ff7a6a' : '#ebe6db', fs);
      });
    } else {
      txt(S.day ? `${S.day}일차 · 대기` : '대기', 20, 70, '#c9c4b4', 18);
      if (S.auto && autoAt) txt(`자동 출발 ${Math.max(0, Math.ceil((autoAt - SIM.now()) / 1000))}`, 20, 96, '#8aa3b3', 18);
      drawSlots(t);
    }
    drawMastery(r, t);
    drawUpsRow(t);
    // 오른쪽 판
    drawRight(t, knock);
    sx.strokeStyle = ph === 'event' ? `rgba(255,74,58,${.55 + .45 * Math.abs(Math.sin(t * 6))})` : col;
    sx.lineWidth = ph === 'event' ? 8 : ph === 'tense' ? 6 : 3; sx.strokeRect(sx.lineWidth / 2, sx.lineWidth / 2, SW - sx.lineWidth, SH - sx.lineWidth);
    ART.R(sx, 278, 0, 2, 160, '#2a2f30'); ART.R(sx, 920, 0, 2, 160, '#2a2f30');
  }
  // ---------- 관리실 뒷배경 (자라는 방) ----------
  const obg = document.createElement('canvas'), obx = obg.getContext('2d');
  function propsList() {
    const L = [];
    for (const r of D.ROOM_ORDER) if (S.rooms[r].clear) L.push('room_' + r);
    for (const k of Object.keys(SIM.UPS)) for (let lv = 1; lv <= S.up[k]; lv++) L.push(k + lv);
    return L;
  }
  function drawProp(x, k, px, fy, t) {
    const R = (a, b, c, d, e) => ART.R(x, a, b, c, d, e);
    if (k === 'room_lobby') { R(px + 4, fy - 17, 5, 4, '#9a9f98'); R(px + 3, fy - 13, 7, 10, '#868b84'); R(px + 2, fy - 3, 9, 3, '#4a4d48'); R(px + 5, fy - 15, 1, 1, '#1a1a1a'); }
    else if (k === 'room_wait') { R(px + 1, fy - 18, 10, 18, '#7a2a24'); R(px + 3, fy - 16, 6, 4, '#ff5a3a'); R(px + 4, fy - 9, 4, 2, '#f4efe2'); }
    else if (k === 'room_mirror') { R(px + 2, fy - 20, 9, 13, '#9aa6ae'); R(px + 3, fy - 19, 7, 11, '#2e3c46'); R(px + 5, fy - 7, 3, 7, '#4a4038'); }
    else if (k === 'elev1') { R(px, fy - 7, 13, 7, '#a83228'); R(px + 4, fy - 9, 5, 2, '#6a2018'); R(px, fy - 4, 13, 1, '#7a2018'); }
    else if (k === 'elev2') { R(px + 2, fy - 44, 9, 16, '#5a6068'); R(px + 4, fy - 41, 5, 4, '#e0c060'); R(px + 4, fy - 35, 5, 4, '#e0c060'); }
    else if (k === 'cctv1') { R(px, fy - 12, 15, 12, '#2a2e34'); R(px + 1, fy - 11, 13, 8, '#163226'); R(px + 2, fy - 10 + (Math.floor(t * 3) % 6), 11, 1, '#4aa070'); }
    else if (k === 'cctv2') { R(px + 1, fy - 52, 10, 5, '#d0d4d8'); R(px + 10, fy - 51, 2, 3, '#2a2a2a'); R(px + 4, fy - 47, 2, 4, '#9aa0a6'); if (Math.floor(t * 2) % 2) R(px + 2, fy - 51, 1, 1, '#ff3a2a'); }
    else if (k === 'bed1') { R(px - 2, fy - 7, 20, 3, '#8a8478'); R(px - 2, fy - 4, 2, 4, '#4a4038'); R(px + 16, fy - 4, 2, 4, '#4a4038'); R(px - 1, fy - 9, 6, 2, '#e8e4d6'); }
    else if (k === 'bed2') { R(px + 1, fy - 16, 10, 16, '#3a3e44'); R(px + 3, fy - 14, 6, 4, '#16191c'); R(px + 4, fy - 6, 4, 4, '#f4efe2'); R(px + 6, fy - 10, 1, 1, '#ff5a3a'); }
  }
  let lastBg = 0, bgKey = '';
  // 플로우 그림 두 장(빈 방 / 소품 가득)을 겹쳐서, 가진 소품 자리만 가득 판에서 잘라 얹는다
  const OIMG = {}; for (const k of ['empty', 'full']) { const im = new Image(); im.src = `art/office-${k}.jpg`; OIMG[k] = im; }
  const OREG = { cctv2: [[80, 38, 70, 95], [200, 238, 90, 60]], cctv1: [[10, 203, 180, 185]], mail: [[232, 338, 52, 40]], room_lobby: [[288, 350, 92, 142]], bed1: [[636, 398, 202, 155]],
    bed2: [[826, 358, 96, 122]], elev2: [[993, 340, 26, 64], [936, 260, 44, 26]], room_wait: [[952, 402, 58, 140]], room_mirror: [[1020, 296, 66, 206]], elev1: [[990, 505, 102, 82]] };
  const bgC = document.createElement('canvas'), bgX = bgC.getContext('2d');
  let geo = { sc: 1, ox: 0, oy: 0 };
  function drawRoomBg(t) {
    const of = $('#office'); if (of.classList.contains('closed')) return;
    if (!OIMG.empty.complete || !OIMG.full.complete || !OIMG.empty.naturalWidth) return;
    const W = of.clientWidth, H = of.clientHeight, pn = S.propNew, glowing = pn && Date.now() - pn.at < 30000;
    const L = propsList(), key = [W, H, L.join(','), S.mail || 0, glowing ? Math.floor(t * 3) % 2 : '-', SIM.stage()].join('|');
    if (key !== bgKey) {
      bgKey = key;
      if (bgC.width !== W || bgC.height !== H) { bgC.width = W; bgC.height = H; }
      const x = bgX; x.imageSmoothingEnabled = true;
      const visH = Math.min(H, Math.max(300, innerHeight - 170)), sc = Math.max(W / 1101, visH / 619);
      const dw = 1101 * sc, dh = 619 * sc, ox = (W - dw) / 2, oy = 0; geo = { sc, ox, oy };
      x.fillStyle = '#1e1812'; x.fillRect(0, 0, W, H);
      x.drawImage(OIMG.empty, ox, oy, dw, dh);
      const put = (k, glow) => { for (const r of OREG[k] || []) { x.drawImage(OIMG.full, r[0], r[1], r[2], r[3], ox + r[0] * sc, oy + r[1] * sc, r[2] * sc, r[3] * sc);
        if (glow) { x.strokeStyle = 'rgba(255,213,74,.9)'; x.lineWidth = 4; x.strokeRect(ox + r[0] * sc - 4, oy + r[1] * sc - 4, r[2] * sc + 8, r[3] * sc + 8); } } };
      for (const k of L) put(k, glowing && pn.k === k && Math.floor(t * 3) % 2);
      if ((S.mail || 0) > 0) put('mail', false);
    }
    if (obg.width !== W || obg.height !== H) { obg.width = W; obg.height = H; obg.style.imageRendering = 'auto'; }
    const x = obx; x.drawImage(bgC, 0, 0);
    drawCrew(x, t);
    // 시설 단계가 낮을수록 방 가장자리가 어둡다 (넓어지는 느낌)
    const dark = 0.75 * (1 - Math.min(6, SIM.stage()) / 6);
    if (dark > 0.01) for (const side of [0, 1]) {
      const g = x.createLinearGradient(side ? W : 0, 0, side ? W * 0.62 : W * 0.38, 0);
      g.addColorStop(0, `rgba(4,6,8,${dark})`); g.addColorStop(1, 'rgba(4,6,8,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    x.fillStyle = 'rgba(6,8,10,.22)'; x.fillRect(0, 0, W, H);
  }
  // 대기 중인 직원들이 관리실을 돌아다닌다 (그림 좌표 1101×619 기준)
  const crew = {}, pcv = document.createElement('canvas'); pcv.width = 16; pcv.height = 28; const pcx = pcv.getContext('2d');
  function crewSpots() {
    const L = new Set(propsList()), sp = [{ x: 170, y: 540, st: 'watch', k: 'desk' }, { x: 250, y: 468, st: 'search', k: 'tray' }];
    if (L.has('room_lobby')) sp.push({ x: 335, y: 512, st: 'watch' });
    if (L.has('bed1')) sp.push({ x: 735, y: 510, st: 'search' });
    if (L.has('bed2')) sp.push({ x: 870, y: 488, st: 'search' });
    if (L.has('cctv1')) sp.push({ x: 120, y: 470, st: 'watch' });
    if (L.has('room_wait')) sp.push({ x: 940, y: 545, st: 'search' });
    for (let i = 0; i < 4; i++) sp.push({ x: 430 + i * 90, y: 495 + (i % 2) * 45, st: 'watch' });
    return sp;
  }
  let lastCrew = Date.now();
  function drawCrew(x, t) {
    const now = Date.now(), dt = Math.min(0.2, (now - lastCrew) / 1000); lastCrew = now;
    const here = S.staff.filter(s => s.status === 'ready' || s.status === 'knock');
    for (const id in crew) if (!here.some(s => s.id === id)) delete crew[id];
    const spots = crewSpots();
    const list = here.map((s, i) => {
      let a = crew[s.id];
      if (!a) { const p = spots[Math.floor(Math.random() * spots.length)]; a = crew[s.id] = { x: 960, y: 520, tx: p.x, ty: p.y, st: 'walk', act: p.st, wait: 0, dir: -1 }; }
      if (s.status === 'knock') { a.tx = 965; a.ty = 505; a.act = 'tense'; }
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d > 3) { const v = 70 * dt; a.x += dx / d * Math.min(v, d); a.y += dy / d * Math.min(v, d); a.st = 'walk'; a.dir = dx < 0 ? -1 : 1; }
      else { a.st = a.act; a.wait += dt; if (a.wait > 4 + (s.id.charCodeAt(0) % 5) && s.status !== 'knock') { const p = spots[Math.floor(Math.random() * spots.length)]; a.tx = p.x + (Math.random() - .5) * 30; a.ty = p.y + (Math.random() - .5) * 12; a.act = p.st; a.wait = 0; } }
      return [s, a];
    }).sort((p, q) => p[1].y - q[1].y);
    const { sc, ox, oy } = geo;
    for (const [s, a] of list) {
      pcx.setTransform(1, 0, 0, 1, 0, 0); pcx.clearRect(0, 0, 16, 28);
      if (a.dir < 0) { pcx.setTransform(-1, 0, 0, 1, 16, 0); }
      ART.drawPerson(pcx, { face: s.face, tag: D.GRADES[s.grade].col, grade: s.grade, st: a.st, t: t + s.id.length, seed: s.id.charCodeAt(1), item: s.grade === 0 ? 'torch' : 'clip', lv: s.lv || 1, ck: s.status === 'knock' ? [] : ckind(s) });
      const k = (2.9 + (a.y - 460) / 70) * sc, w = 16 * k, h = 28 * k;
      x.imageSmoothingEnabled = false;
      x.drawImage(pcv, ox + a.x * sc - w / 2, oy + a.y * sc - h + 2 * k, w, h);
    }
    x.imageSmoothingEnabled = true;
  }
  // 관제 모니터 벽: 큰 화면 = 띠의 방 화면, 작은 화면 = 방마다
  let lastMon = 0;
  // 안정화한 방에 상주하는 직원(방마다 고정된 얼굴 2명)
  const wkCache = {};
  function WORKERS(k) {
    if (wkCache[k]) return wkCache[k];
    const i = D.ROOM_ORDER.indexOf(k), SK = ['#e8bf98', '#d9a87e', '#f0cca8', '#c99a72'], HC = ['#2a211c', '#4a3020', '#1c1c24', '#6a4a2a', '#3a2a3a'];
    return (wkCache[k] = [0, 1].map(j => { const n = i * 7 + j * 3; return { face: { hair: n % 4, hc: HC[n % 5], skin: SK[(n + 1) % 4], gl: n % 3 === 0 }, grade: (i + j) % 3, tag: D.GRADES[(i + j) % 3].col }; }));
  }
  function drawMonitors(t) {
    const of = $('#office'); if (of.classList.contains('closed')) return;
    const live = $('#monLive'); if (!live) return;
    const lx = live.getContext('2d'); lx.imageSmoothingEnabled = false; lx.drawImage(strip, 280, 0, 640, 160, 0, 0, 640, 160);
    if (Date.now() - lastMon < 400) return; lastMon = Date.now();
    const box = $('#monRooms');
    if (box.children.length !== D.ROOM_ORDER.length) box.innerHTML = D.ROOM_ORDER.map(k => `<button class="mon" data-room="${k}"><canvas width="320" height="160"></canvas></button>`).join('');
    D.ROOM_ORDER.forEach((k, i) => {
      const b = box.children[i], c = b.querySelector('canvas'), x = c.getContext('2d'), RS = S.rooms[k];
      b.disabled = !RS.open; b.classList.toggle('on', k === S.sel); b.setAttribute('aria-label', RS.open ? D.ROOMS[k].name : '잠긴 방');
      x.imageSmoothingEnabled = false;
      if (!RS.open) { const id = x.createImageData(320, 160); for (let p = 0; p < id.data.length; p += 4) { const v = Math.random() * 70; id.data[p] = id.data[p + 1] = id.data[p + 2] = v; id.data[p + 3] = 255; } x.putImageData(id, 0, 0); return; }
      const m = S.mission && S.mission.r === k ? S.mission : null;
      if (m) x.drawImage(strip, 440, 0, 320, 160, 0, 0, 320, 160);
      else { const sc = SCENE.draw('mon_' + k, k, { mission: null, tau: 0, t, idle: true, workers: RS.clear ? WORKERS(k) : null }); x.drawImage(sc.c, 160, 0, 320, 160, 0, 0, 320, 160); }
      x.fillStyle = 'rgba(0,30,30,.18)'; x.fillRect(0, 0, 320, 160);
      for (let y = 0; y < 160; y += 4) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, y, 320, 1); }
      // 상태 표시: 근무 중 빨간 점, 안정화 초록 테, 숙련 막대
      if (m && Math.floor(t * 2) % 2) { x.fillStyle = '#ff3a2a'; x.beginPath(); x.arc(14, 14, 6, 0, 7); x.fill(); }
      if (RS.clear) { x.strokeStyle = '#7fc46a'; x.lineWidth = 6; x.strokeRect(3, 3, 314, 154); }
      x.font = '700 22px Galmuri11, monospace'; x.textAlign = 'left'; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillText(D.ROOMS[k].short, 30, 30); x.fillStyle = '#d8f0e8'; x.fillText(D.ROOMS[k].short, 28, 28);
      const v = SIM.mastery(k); x.fillStyle = '#07090b'; x.fillRect(0, 150, 320, 10); x.fillStyle = v >= 95 ? '#7fc46a' : '#d8a83a'; x.fillRect(0, 152, Math.round(320 * v / 100), 6);
    });
  }
  // 띠 위 시설 줄: 산 시설은 또렷하게(단계 점), 다음 목표는 흐린 아이콘 + 예산 채움 막대(살 수 있으면 반짝)
  function drawUpsRow(t) {
    const keys = Object.keys(SIM.UPS), nx = SIM.nextUp(), own = keys.filter(k => S.up[k] > 0);
    const list = own.concat(nx ? [nx] : []); if (!list.length) return;
    const x0 = 288, y0 = 6, w = list.length * 22 + 6;
    sx.fillStyle = 'rgba(8,10,12,.72)'; sx.fillRect(x0 - 3, y0 - 3, w, 26);
    list.forEach((k, i) => {
      const x = x0 + i * 22, lv = S.up[k] || 0, im = iconImg(SIM.UPS[k].icon);
      if (lv) { sx.globalAlpha = 1; sx.drawImage(im, x, y0, 18, 18); for (let j = 0; j < lv; j++) ART.R(sx, x + j * 5, y0 + 19, 3, 2, S.fork[k] && j === lv - 1 ? '#ffd54a' : '#7fc46a'); }
      else {
        const c = SIM.UPS[k].cost[0], f = Math.min(1, S.budget / c), can = f >= 1, glow = can && Math.floor(t * 3) % 2;
        sx.globalAlpha = can ? 1 : 0.35; if (glow) { sx.shadowColor = '#ffd54a'; sx.shadowBlur = 10; } sx.drawImage(im, x, y0, 18, 18); sx.shadowBlur = 0; sx.globalAlpha = 1;
        ART.R(sx, x, y0 + 19, 18, 2, '#2a2f30'); ART.R(sx, x, y0 + 19, Math.round(18 * f), 2, can ? '#ffd54a' : '#8a7a40');
      }
    });
    sx.globalAlpha = 1;
  }
  function drawRight(t, knock) {
    const RS = S.rooms[S.sel], RR = D.ROOMS[S.sel];
    const evl = RR.lines.filter(L => L.ev), ok = evl.filter(L => SIM.lineView(S.sel, L).res === 'pass').length;
    sx.drawImage(iconImg('book'), 944, 18, 24, 24);
    txt(`확인한 수칙 ${ok}/${evl.length}`, 976, 38, '#ebe6db', 20);
    sx.drawImage(iconImg('coin'), 944, 54, 24, 24);
    txt(`예산 ${S.budget}`, 976, 74, '#f0c040', 20);
    if (bflash && secs() - bflash.at < 7) { sx.font = '20px Galmuri11, monospace'; const w = sx.measureText(`예산 ${S.budget}`).width; txt(`${bflash.d > 0 ? '+' : ''}${bflash.d} ${bflash.why}`, 976 + w + 10, 74, bflash.d > 0 ? '#7fc46a' : '#ff8a7a', 15); }
    const empty = SIM.emptyBlanks(S.sel);
    if (knock) { if (Math.floor(t * 2) % 2) txt('똑똑…', 944, 110, '#ff8a7a', 24, 'left', true); }
    else if (S.firstClue === 'tip') { if (Math.floor(t * 2) % 2) txt('첫 단서 도착 → 수칙서', 944, 108, '#ffd54a', 17, 'left', true); }
    else if ((S.newUnl || []).length) { if (Math.floor(t * 2) % 2) txt(`새 기능 → ${UNL_NAME[S.newUnl[0]]}`, 944, 108, '#7fe0c8', 17, 'left', true); }
    else if (empty.length === 1 && !RS.clear) {
      const b = RR.blanks[empty[0]];
      if (Math.floor(t * 2) % 2) { sx.fillStyle = '#0d0b09'; const w = b.t === 'n' ? 20 : 90; sx.beginPath(); sx.roundRect(944, 92, w, 20, b.t === 'c' ? 10 : 2); sx.fill(); sx.strokeStyle = '#ffd54a'; sx.lineWidth = 2; sx.stroke(); }
      txt('마지막 빈칸', 1044, 108, '#ffd54a', 16);
    } else if (RS.clear) txt('안정화', 944, 108, '#7fc46a', 17);
    else txt(`빈칸 ${empty.length}`, 944, 108, '#a9a596', 17);
    // 지난 근무 한 줄 (누르면 그 장면 다시 보기)
    const ls = S.lastSum;
    if (ls) {
      const fresh = SIM.now() - ls.at < 20000 && Math.floor(t * 2) % 2;
      sx.font = '15px Galmuri11, monospace'; let s = `${ls.day}일차 ${ls.text}`; while (sx.measureText(s).width > 240 && s.length > 4) s = s.slice(0, -2) + '…';
      txt('▶', 944, 140, '#8aa3b3', 15); txt(s, 962, 140, fresh ? '#ffd54a' : ls.bad ? '#ff8a7a' : '#c9c4b4', 15);
    }
  }
  // 방 숙련 막대 (25·50·95에서 조각 질이 오른다)
  function drawMastery(r, t) {
    const v = SIM.mastery(r), W = 238;
    ART.R(sx, 20, 47, W, 5, '#07090b'); ART.R(sx, 21, 48, Math.round((W - 2) * v / 100), 3, v >= 95 ? '#7fc46a' : '#d8a83a');
    for (const k of [25, 50, 95]) ART.R(sx, 20 + Math.round(W * k / 100), 46, 2, 7, v >= k ? '#ffd54a' : '#4a525c');
  }
  // 투입 칸 (2인 → 3인 1조)
  function drawSlots(t) {
    const n = S.team || 2, fresh = S.teamUpAt && Date.now() - S.teamUpAt < 60000;
    for (let i = 0; i < n; i++) {
      const px = 20 + i * 30, glow = fresh && i === n - 1 && Math.floor(t * 3) % 2;
      if (glow) ART.R(sx, px - 4, 112, 28, 44, 'rgba(255,213,74,.35)');
      const c = glow ? '#ffd54a' : '#5a6670';
      ART.R(sx, px + 6, 118, 8, 8, c); ART.R(sx, px + 3, 128, 14, 14, c); ART.R(sx, px + 5, 142, 4, 8, c); ART.R(sx, px + 11, 142, 4, 8, c);
    }
  }
  const rpCv = document.createElement('canvas'); rpCv.width = 640; rpCv.height = 160;
  function drawReplay(t) {
    const tp = replay.tape, k = Math.min(replay.cuts.length - 1, Math.floor((secs() - replay.t0) / CUT)), c = replay.cuts[k];
    const sc = SCENE.draw('cam', tp.r, { mission: tp.m, tau: c.tau, t: 10 + k * 3.1, left: Math.ceil((1 - c.tau) * tp.m.dur / 1000), staffInfo: tp.infos.map((f, i) => ({ face: f.face, tag: f.tag, gk: f.gk, lv: f.lv, contam: tp.m.wasContam === tp.m.team[i], contamKind: D.ROOMS[tp.r].contam.kind })) });
    SCENE.vhs(sc.c, 0, 0, 320, 80, rpCv, secs() - replay.t0 - k * CUT, c.red);
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.fillStyle = '#121519'; sx.fillRect(0, 0, SW, SH);
    sx.imageSmoothingEnabled = false; sx.drawImage(rpCv, 280, 0, 640, 160);
    txt('● REC', 296, 30, Math.floor(t * 2) % 2 ? '#ff4a3a' : '#7a2a20', 16, 'left', true);
    txt(`${k + 1}/${replay.cuts.length}`, 904, 30, '#f2f2e8', 16, 'right');
    txt(`${D.ROOMS[tp.r].name} · ${tp.day}일차`, 20, 40, '#ebe6db', 22, 'left', true);
    const cap = c.cap.length > 14 ? [c.cap.slice(0, 14), c.cap.slice(14, 28)] : [c.cap];
    cap.forEach((l, i) => txt(l, 20, 80 + i * 26, c.red ? '#ff7a6a' : c.ok ? '#7fc46a' : '#ebe6db', 18));
    if (c.piece) { const g = (replay.gathered || []).find(x => x.pid === c.piece); txt(`${D.P[c.piece].text}`.slice(0, 18), 944, 80, '#ffd54a', 16); if (g) txt(g.done ? '조각 완성!' : `조각 ${g.n}/${g.need}`, 944, 108, g.done ? '#7fc46a' : '#c9c4b4', 16); }
    sx.strokeStyle = c.red ? '#ff4a3a' : '#8aa3b3'; sx.lineWidth = 3; sx.strokeRect(1.5, 1.5, SW - 3, SH - 3);
    ART.R(sx, 278, 0, 2, 160, '#2a2f30'); ART.R(sx, 920, 0, 2, 160, '#2a2f30');
  }
  const iconCache = {};
  function iconImg(name) {
    if (!iconCache[name]) { const im = new Image(); im.src = ART.iconURL(name, { coin: '#f0c040', clock: '#e8e4d6', book: '#e8e4d6' }[name] || '#e8e4d6', '#b88a20'); iconCache[name] = im; }
    return iconCache[name];
  }

  // 노크 대화 상자 속 얼굴 (눈 깜빡임)
  function drawKnockFace() {
    if (!knockId) return; const cvs = $('#knockFace'); if (!cvs) return;
    const s = S.staff.find(x => x.id === knockId); if (!s) return;
    const [c, x] = ART.cv('kf', 16, 16);
    const iv = s.iv || {};
    ART.portrait(x, s.face, { t: secs(), tag: gradeOf(s).col, ck: [s.photo, s.contam ? D.ROOMS[s.room].contam.kind : null, iv.band ? 'band' : null].filter(Boolean), bg: '#1a1d20' });
    const d = cvs.getContext('2d'); d.imageSmoothingEnabled = false; d.drawImage(c, 0, 0, cvs.width, cvs.height);
  }

  // ---------- 루프 ----------
  let lastSec = -1;
  function loop() {
    requestAnimationFrame(loop);
    const ev = SIM.tick();
    checkUnlocks();
    if (ev.returned) onReturn(ev.returned);
    if (ev.knock) { snd('knock'); notify('똑똑', '실종됐던 직원이 엘리베이터 앞에 서 있어요'); renderStaff(); }
    if (ev.mail) renderCG();
    if (ev.autoJudged) { if (knockId && !S.staff.some(s => s.id === knockId && s.status === 'knock')) closeDlg(); renderAll(); }
    drawMonitors(secs());
    if (ev.income) { flash(ev.income, '관리비'); toast(`안정화한 방 관리비 +${ev.income}`); renderTop(); renderStaff(); showSect(); }
    if (ev.freeRecruit) { toast(`신입 ${ev.freeRecruit.name} 출근`); renderStaff(); renderDeploy(); }
    autoManage();
    autoDeploy();
    try { drawStrip(); } catch (e) { console.error(e); }
    try { drawCam(); } catch (e) { console.error(e); }
    try { drawKnockFace(); } catch (e) { console.error(e); }
    const sNow = Math.floor(SIM.now() / 1000);
    if (sNow !== lastSec) { lastSec = sNow; if (!S.mission) { const c = $('#freeHire'); if (c) { const left = Math.max(0, Math.ceil((S.nextFree - SIM.now()) / 1000)); if (SIM.living() < SIM.cap()) c.textContent = `무료 신입 ${mmss(left)}`; } } }
  }

  function start(data) {
    paintTextures();
    S = SIM.load(data && data.v ? data : null); S.auto = true; if (!S.unl) { S.unl = {}; if (S.day > 0) checkUnlocks(true); } applyUnlocks();
    const q = new URLSearchParams(location.search), jump = q.get('room');
    if (jump && D.ROOMS[jump]) { for (const k of D.ROOM_ORDER) { S.rooms[k].open = true; if (k === jump) break; S.rooms[k].clear = true; } S.sel = jump; SIM.save(); }
    try { window.claude && window.claude.hot && window.claude.hot.snapshot(() => SIM.S); } catch (e) { }
    // 꺼 둔 동안 끝난 근무가 있으면 먼저 처리
    const logs = SIM.nightLogs();
    renderAll();
    const ev = SIM.tick();
    if (ev.returned) onReturn(ev.returned);
    if (document.fonts) document.fonts.ready.then(() => drawStrip());
    requestAnimationFrame(loop);
    window.GAME = { get S() { return SIM.S; }, openReport, playCam, renderAll };
    // 개발자 창: F2 또는 ` 키, 주소에 ?dev
    const dev = document.createElement('div'); dev.id = 'dev'; document.body.appendChild(dev);
    const devHtml = () => { const q = new URLSearchParams(location.search), f = Number(q.get('fast')) || 1;
      dev.innerHTML = `<b>DEV</b><span>속도</span>${[1, 5, 20, 60].map(n => `<button data-dv="fast:${n}" class="${n === f ? 'on' : ''}">×${n}</button>`).join('')}
        <button data-dv="next">다음 방 ▶</button><button data-dv="money">예산 +100</button><button data-dv="back">실종자 귀환</button><button data-dv="mats">잔향 재료 +3</button><button data-dv="reset">처음부터</button><button data-dv="close">✕</button>`; };
    const devToggle = on => { if (on) devHtml(); dev.classList.toggle('on', on); };
    if (new URLSearchParams(location.search).has('dev')) devToggle(true);
    document.addEventListener('keydown', e => { if (e.key === 'F2' || e.key === '`') { devToggle(!dev.classList.contains('on')); e.preventDefault(); } });
    dev.addEventListener('click', e => {
      const b = e.target.closest('[data-dv]'); if (!b) return; const [k, v] = b.dataset.dv.split(':'); const S = SIM.S;
      if (k === 'fast') { SIM.save(); const q = new URLSearchParams(location.search); q.set('fast', v); q.set('dev', ''); q.delete('room'); location.search = q.toString().replace('dev=', 'dev'); return; }
      if (k === 'next') {
        const r = D.ROOM_ORDER.find(x => S.rooms[x].open && !S.rooms[x].clear) || S.sel, R = D.ROOMS[r], RS = S.rooms[r];
        RS.clear = true; S.budget += R.reward; S.mats[r] = (S.mats[r] || 0) + 1; S.mast = S.mast || {}; S.mast[r] = Math.max(S.mast[r] || 0, 50);
        R.lines.forEach(L => { RS.verify[L.id] = { combo: 'dev', res: 'pass' }; });
        const nx = D.ROOM_ORDER[D.ROOM_ORDER.indexOf(r) + 1]; if (nx) { S.rooms[nx].open = true; S.sel = nx; }
        if ((S.team || 2) < 3) S.team = 3;
        toast(nx ? `${D.ROOMS[nx].name} 열림` : '모든 방 안정화');
      }
      if (k === 'money') S.budget += 100;
      if (k === 'back') S.staff.forEach(s => { if (s.status === 'missing') s.returnAt = 0; });
      if (k === 'mats') D.ROOM_ORDER.filter(x => S.rooms[x].clear).forEach(x => { S.mats[x] = (S.mats[x] || 0) + 3; });
      if (k === 'reset') { localStorage.removeItem('suchik-trial2-v1'); location.reload(); return; }
      if (k === 'close') { devToggle(false); return; }
      SIM.save(); renderAll(); snd('tick');
    });
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
