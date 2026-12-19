// 수칙서 괴담 시험판 2: 게임 데이터 (괴이 10종)
// 방 하나 = 괴이 하나 = 수칙서 하나. 새 괴이는 ROOMS에 한 덩어리 + ROOM_ORDER에 이름 + art.js ROOMART + scene.js FX
// 조각 종류: c = 조건(둥근 칸), a = 행동(네모 칸), n = 숫자(한 자리 칸)
window.D = (() => {
  const ACTS = {
    look: { name: '둘러보기', icon: 'eye' },
    probe: { name: '조사하기', icon: 'hand' },
    chase: { name: '잔류물 쫓기', icon: 'torch' },
    note: { name: '기록하기', icon: 'pen' },
  };
  const ACT_ORDER = ['look', 'probe', 'chase', 'note'];

  // 숫자 조각은 어느 방에서나 나온다 (방은 주운 곳으로 기록)
  const P = {};
  for (let i = 0; i < 10; i++) P['n' + i] = { t: 'n', text: String(i), val: String(i) };
  const add = (room, list) => { for (const [id, t, text, twisted] of list) P[id] = { t, text, room, twisted: !!twisted }; };

  add('lobby', [
    ['flicker', 'c', '조명이 깜빡이면'], ['eyes', 'a', '석상에서 눈을 떼지 마시오'], ['back', 'a', '뒷걸음으로 나오시오'],
    ['run', 'a', '즉시 뛰어서 나오시오'], ['smile', 'c', '석상이 웃고 있으면'], ['tw_turn', 'a', '석상을 등지고 걸으시오', 1],
  ]);
  add('wait', [
    ['call', 'c', '빈 대기실에서 번호가 불리면'], ['silent', 'a', '대답도, 일어서지도 마시오'], ['goto', 'a', '창구로 가시오'],
    ['drop', 'a', '번호표를 바닥에 두고 나오시오'], ['tw_ans', 'a', '자기 번호가 아니어도 대답하시오', 1],
  ]);
  add('mirror', [
    ['late', 'c', '거울 속 내가 늦게 움직이면'], ['freeze', 'a', '거울 속 내가 먼저 돌아설 때까지 움직이지 마시오'],
    ['cover', 'a', '즉시 거울을 가리시오'], ['tw_look', 'a', '거울 속 나와 눈을 맞추시오', 1],
  ]);
  add('stairs', [
    ['st_same', 'c', '같은 층 번호를 두 번 보면'], ['st_rev', 'a', '반대 방향으로 한 층만 가시오'], ['st_keep', 'a', '계속 같은 방향으로 가시오'],
    ['st_count', 'a', '계단 수를 세며 걸으시오'], ['st_rail', 'a', '난간을 놓지 마시오'], ['tw_down', 'a', '끝까지 내려가면 출구가 나옵니다', 1],
  ]);
  add('duty', [
    ['du_new', 'c', '처음 보는 동료가 "교대합시다" 하면'], ['du_sheet', 'a', '대답하지 말고 근무표를 보여 주시오'], ['du_name', 'a', '이름을 물어보시오'],
    ['du_seat', 'a', '자리를 비켜 주시오'], ['du_sign', 'a', '근무표에 서명하고 나가시오'], ['du_take', 'a', '근무표를 들고 나가시오'],
    ['tw_shift', 'a', '교대자에게 열쇠를 넘기시오', 1],
  ]);
  add('hall', [
    ['ha_dark', 'c', '정각에 불이 꺼지면'], ['ha_sit', 'a', '그 자리에 앉아'], ['ha_torch', 'a', '손전등을 켜고'],
    ['ha_wall', 'a', '벽에 손을 대고 걸으시오'], ['ha_runl', 'a', '불 켜진 쪽으로 뛰시오'], ['tw_lamp', 'a', '서로 이름을 부르며', 1],
  ]);
  add('lost', [
    ['lo_mine', 'c', '분실물함에 내 물건이 있으면'], ['lo_log', 'a', '만지지 말고 대장에 적기만 하시오'], ['lo_give', 'a', '들고 나와 주인에게 돌려주시오'],
    ['lo_hands', 'a', '빈손인지 서로 확인하시오'], ['lo_umb', 'a', '우산을 챙겨 가시오'], ['tw_keep', 'a', '내 물건이면 가져가도 됩니다', 1],
  ]);
  add('lift', [
    ['li_scent', 'c', '엘리베이터 안에서 국화 향이 나면'], ['li_wait', 'a', '타지 말고 다음 것을 기다리시오'], ['li_air', 'a', '문을 잡고 환기시키시오'],
    ['li_back', 'a', '벽을 등지고 타시오'], ['li_btn', 'a', '닫힘 버튼을 누르시오'], ['tw_ride', 'a', '향이 나면 빨리 타고 내려가시오', 1],
  ]);
  add('counter', [
    ['cn_breath', 'c', '실내인데 입김이 보이면'], ['cn_hush', 'a', '말하지 마시오'], ['cn_heat', 'a', '난방기를 켜시오'],
    ['cn_memo', 'a', '"내일 오세요"라고 적어 보이시오'], ['cn_ask', 'a', '용건을 물어보시오'], ['tw_talk', 'a', '민원인에게 따뜻하게 인사하시오', 1],
  ]);
  add('desk', [
    ['dk_name', 'c', '다음 방문자 칸에 내 이름이 있으면'], ['dk_away', 'a', '줄 긋지 말고 아래에 "부재"라고 적으시오'], ['dk_erase', 'a', '이름을 지우시오'],
    ['dk_pen', 'a', '펜을 데스크에 두고 나오시오'], ['dk_pocket', 'a', '펜을 주머니에 넣으시오'], ['tw_sign', 'a', '그 칸에 서명하시오', 1],
  ]);

  // 줄 parts: 글자 또는 {b: 빈칸 id}. ev: 사건(그 줄을 시험하는 순간)
  // first: 그 방 첫 투입 때 반드시 줍는 조각 (기록하기 = 정답 하나, 둘러보기 = 그럴듯한 오답 하나)
  // contam: 실종됐다 돌아온 오염 직원의 외관 표식 (art.js가 그림)
  const ROOMS = {
    lobby: {
      name: '1층 로비', anomaly: '기증 석상', short: '로비', book: '로비 야간 수칙', reward: 30,
      blanks: {
        l2c: { t: 'c', ans: 'flicker', src: '바디캠' }, l2a: { t: 'a', ans: 'eyes', src: '기록하기' },
        l3a: { t: 'a', ans: 'back', src: '잔류물 쫓기' }, l4n: { t: 'n', ans: '4', src: '조사하기' },
      },
      lines: [
        { id: 'L1', group: '들어갈 때', parts: ['로비에는 반드시 2인 1조로 들어가시오.'] },
        { id: 'L2', group: '석상', parts: [{ b: 'l2c' }, ' 둘 중 한 명은 ', { b: 'l2a' }, '.'],
          ev: { sign: '천장 조명이 깜빡인다', death: '불이 다시 켜졌을 때 석상이 바로 앞에 있었다', pass: '한 명이 석상을 끝까지 바라봤다', clue: 'flicker' } },
        { id: 'L4', group: '석상', parts: ['석상과는 ', { b: 'l4n' }, '걸음 이상 떨어져 걸으시오.'],
          ev: { sign: '석상 그림자가 길어진다', death: '그림자를 밟은 순간 석상이 고개를 돌렸다', pass: '그림자 끝에서 멈춰 섰다' } },
        { id: 'L3', group: '나올 때', exit: true, parts: ['나갈 때는 ', { b: 'l3a' }, '.'],
          ev: { sign: '엘리베이터로 돌아간다', death: '등을 돌린 순간 돌 긁히는 소리가 났다', pass: '석상을 보며 한 걸음씩 물러났다' } },
      ],
      finds: {
        look: [['run', 5], ['smile', 4], ['n3', 2], ['goto', 1]],
        probe: [['n4', 4], ['smile', 3], ['n7', 3], ['flicker', 2]],
        chase: [['back', 5], ['run', 4], ['st_keep', 1]],
        note: [['eyes', 5], ['n7', 2], ['silent', 1]],
      },
      first: { note: 'eyes', look: 'run' },
      spots: { look: [150, 60], probe: [104, 56], chase: [78, 68], note: [50, 62] },
      elev: [198, 50], lamps: [[160, 6], [262, 6], [100, 18]], img: 'lobby',
      contam: { kind: 'noblink', hint: '눈을 한 번도 깜빡이지 않는다' }, twisted: 'tw_turn',
    },
    wait: {
      name: '민원 대기실', anomaly: '번호표 호출', short: '대기실', book: '대기실 야간 수칙', reward: 40,
      blanks: {
        w1c: { t: 'c', ans: 'call', src: '바디캠' }, w1a: { t: 'a', ans: 'silent', src: '기록하기' },
        w2n1: { t: 'n', ans: '4', src: '조사하기' }, w2n2: { t: 'n', ans: '4', src: '둘러보기' }, w2a: { t: 'a', ans: 'drop', src: '잔류물 쫓기' },
      },
      lines: [
        { id: 'W1', group: '호출', parts: [{ b: 'w1c' }, ' ', { b: 'w1a' }, '.'],
          ev: { sign: '빈 대기실에 "딩동, 0번 고객님"', death: '대답한 직원이 창구 안쪽으로 걸어 들어갔다', pass: '둘 다 앉은 채 입을 다물었다', clue: 'call' } },
        { id: 'W2', group: '나올 때', exit: true, parts: ['전광판에 ', { b: 'w2n1' }, { b: 'w2n2' }, '번이 뜨면 ', { b: 'w2a' }, '.'],
          ev: { sign: '전광판 숫자가 바뀐다', death: '번호표를 쥔 손이 펴지지 않았다', pass: '번호표를 내려놓자 숫자가 꺼졌다' } },
      ],
      finds: {
        look: [['n4', 5], ['n0', 3], ['run', 1]],
        probe: [['n4', 5], ['goto', 3], ['du_name', 1]],
        chase: [['drop', 6], ['goto', 2], ['cover', 1]],
        note: [['silent', 6], ['n0', 2], ['cn_ask', 1]],
      },
      first: { note: 'silent', look: 'goto' },
      spots: { look: [200, 44], probe: [60, 52], chase: [140, 68], note: [250, 58] },
      contam: { kind: 'ticket', hint: '번호표를 손에서 놓지 않는다' }, twisted: 'tw_ans',
    },
    mirror: {
      name: '2층 화장실', anomaly: '늦게 따라오는 거울', short: '화장실', book: '화장실 야간 수칙', reward: 50, floor: '2',
      blanks: { m1c: { t: 'c', ans: 'late', src: '바디캠' }, m1a: { t: 'a', ans: 'freeze', src: '기록하기' }, m2n: { t: 'n', ans: '7', src: '조사하기' } },
      lines: [
        { id: 'M1', group: '거울', parts: [{ b: 'm1c' }, ' ', { b: 'm1a' }, '.'],
          ev: { sign: '거울 속 내가 반 박자 늦다', death: '거울 속 내가 먼저 웃었다', pass: '가만히 섰다. 거울 속 내가 먼저 등을 돌렸다', clue: 'late' } },
        { id: 'M2', group: '나올 때', exit: true, parts: ['나온 뒤 ', { b: 'm2n' }, '초 동안은 거울을 보지 마시오.'],
          ev: { sign: '엘리베이터 문이 거울처럼 비친다', death: '엘리베이터 문에 비친 내가 따라 탔다', pass: '눈을 감고 숫자를 셌다' } },
      ],
      finds: {
        look: [['cover', 5], ['n3', 3], ['smile', 1]],
        probe: [['n7', 6], ['n3', 3], ['silent', 1]],
        chase: [['cover', 4], ['late', 2], ['back', 1]],
        note: [['freeze', 7], ['n7', 1], ['ha_wall', 1]],
      },
      first: { note: 'freeze', look: 'cover' },
      spots: { look: [100, 46], probe: [190, 54], chase: [150, 68], note: [250, 60] },
      contam: { kind: 'flip', hint: '명찰과 가르마가 반대쪽이다' }, twisted: 'tw_look',
    },
    stairs: {
      name: '비상계단', anomaly: '두 번 나오는 층', short: '계단', book: '비상계단 야간 수칙', reward: 55, floor: '3',
      blanks: { s1c: { t: 'c', ans: 'st_same', src: '바디캠' }, s1a: { t: 'a', ans: 'st_rev', src: '기록하기' }, s2a: { t: 'a', ans: 'st_rail', src: '잔류물 쫓기' }, s3n: { t: 'n', ans: '1', src: '조사하기' } },
      lines: [
        { id: 'S1', group: '층 표시', parts: [{ b: 's1c' }, ' ', { b: 's1a' }, '.'],
          ev: { sign: '문 위 숫자가 또 "3"이다', death: '내려가도 내려가도 3층이었다', pass: '한 층을 거꾸로 오르자 2층 문이 나왔다', clue: 'st_same' } },
        { id: 'S2', group: '계단', parts: ['비상등이 꺼져도 ', { b: 's2a' }, '.'],
          ev: { sign: '비상등이 한꺼번에 꺼진다', death: '난간을 놓은 손이 어둠 속에서 다른 손을 잡았다', pass: '난간을 쥔 채 불이 돌아오길 기다렸다' } },
        { id: 'S3', group: '나올 때', exit: true, parts: ['나갈 때는 문 위 숫자가 ', { b: 's3n' }, '인지 확인하시오.'],
          ev: { sign: '출구 문 위 숫자를 본다', death: '문을 열자 또 계단이었다', pass: '1층 문이었다. 바깥 공기가 들어왔다' } },
      ],
      finds: {
        look: [['st_keep', 5], ['n3', 3], ['n1', 2], ['st_same', 1]],
        probe: [['n1', 5], ['n3', 3], ['st_count', 2]],
        chase: [['st_rail', 5], ['st_keep', 3], ['back', 1]],
        note: [['st_rev', 6], ['st_count', 3], ['n1', 1]],
      },
      first: { note: 'st_rev', look: 'st_keep' },
      spots: { look: [120, 50], probe: [205, 56], chase: [160, 70], note: [262, 60] },
      contam: { kind: 'button', hint: '제복 단추가 하나 더 많다' }, twisted: 'tw_down',
    },
    duty: {
      name: '야간 당직실', anomaly: '근무표에 없는 교대자', short: '당직실', book: '당직실 야간 수칙', reward: 60, floor: '3',
      blanks: { d1c: { t: 'c', ans: 'du_new', src: '바디캠' }, d1a: { t: 'a', ans: 'du_sheet', src: '기록하기' }, d2n: { t: 'n', ans: '6', src: '조사하기' }, d3a: { t: 'a', ans: 'du_sign', src: '잔류물 쫓기' } },
      lines: [
        { id: 'D1', group: '교대', parts: [{ b: 'd1c' }, ' ', { b: 'd1a' }, '.'],
          ev: { sign: '처음 보는 직원이 "교대합시다"', death: '이름을 말한 직원의 명찰이 그것의 것으로 바뀌었다', pass: '근무표를 내밀자 그것은 뒷걸음으로 나갔다', clue: 'du_new' } },
        { id: 'D2', group: '교대', parts: ['진짜 교대는 ', { b: 'd2n' }, '시에만 온다.'],
          ev: { sign: '시계가 3시인데 노크 소리', death: '문을 열어 준 쪽이 돌아오지 않았다', pass: '6시가 아니라서 열지 않았다' } },
        { id: 'D3', group: '나올 때', exit: true, parts: ['나갈 때는 ', { b: 'd3a' }, '.'],
          ev: { sign: '근무표를 챙긴다', death: '근무표에서 내 이름이 지워져 있었다', pass: '서명을 남기고 문을 닫았다' } },
      ],
      finds: {
        look: [['du_name', 5], ['n3', 3], ['du_seat', 2]],
        probe: [['n6', 5], ['n3', 3], ['du_take', 2]],
        chase: [['du_sign', 5], ['du_take', 3], ['lo_hands', 1]],
        note: [['du_sheet', 6], ['du_name', 2], ['n6', 1]],
      },
      first: { note: 'du_sheet', look: 'du_name' },
      spots: { look: [118, 52], probe: [210, 50], chase: [160, 68], note: [262, 58] },
      contam: { kind: 'tag', hint: '명찰 색이 다른 직원 것이다' }, twisted: 'tw_shift',
    },
    hall: {
      name: '지하 복도', anomaly: '정각 7초', short: '복도', book: '지하 복도 야간 수칙', reward: 65, floor: 'B',
      blanks: { h1c: { t: 'c', ans: 'ha_dark', src: '바디캠' }, h1a: { t: 'a', ans: 'ha_sit', src: '기록하기' }, h1n: { t: 'n', ans: '7', src: '조사하기' }, h2a: { t: 'a', ans: 'ha_wall', src: '잔류물 쫓기' } },
      lines: [
        { id: 'H1', group: '정각', parts: [{ b: 'h1c' }, ' ', { b: 'h1a' }, ' ', { b: 'h1n' }, '까지 세시오.'],
          ev: { sign: '정각. 복도 불이 한꺼번에 꺼진다', death: '불이 켜졌을 때 그림자가 하나 모자랐다', pass: '앉아서 일곱까지 셌다. 불이 돌아왔다', clue: 'ha_dark' } },
        { id: 'H2', group: '나올 때', exit: true, parts: ['복도를 나올 때는 ', { b: 'h2a' }, '.'],
          ev: { sign: '복도가 조금 길어졌다', death: '불빛 쪽으로 뛴 발소리가 멈추지 않았다', pass: '벽을 짚으며 걸었다. 문이 그 자리에 있었다' } },
      ],
      finds: {
        look: [['ha_torch', 5], ['n7', 3], ['ha_runl', 2]],
        probe: [['n7', 5], ['n3', 3], ['ha_torch', 1]],
        chase: [['ha_wall', 5], ['ha_runl', 3], ['st_rail', 1]],
        note: [['ha_sit', 6], ['n6', 2], ['eyes', 1]],
      },
      first: { note: 'ha_sit', look: 'ha_torch' },
      spots: { look: [110, 50], probe: [180, 56], chase: [230, 70], note: [270, 60] },
      contam: { kind: 'noshadow', hint: '발밑에 그림자가 없다' }, twisted: 'tw_lamp',
    },
    lost: {
      name: '분실물 보관소', anomaly: '내 것이 든 분실물함', short: '분실물', book: '분실물 보관소 야간 수칙', reward: 70, floor: 'B',
      blanks: { o1c: { t: 'c', ans: 'lo_mine', src: '바디캠' }, o1a: { t: 'a', ans: 'lo_log', src: '기록하기' }, o2n: { t: 'n', ans: '9', src: '조사하기' }, o3a: { t: 'a', ans: 'lo_hands', src: '잔류물 쫓기' } },
      lines: [
        { id: 'O1', group: '분실물함', parts: [{ b: 'o1c' }, ' ', { b: 'o1a' }, '.'],
          ev: { sign: '분실물함 안에 내 사원증이 있다', death: '사원증을 집은 손이 함 안으로 끌려 들어갔다', pass: '대장에 적고 문을 닫았다. 함이 조용해졌다', clue: 'lo_mine' } },
        { id: 'O2', group: '선반', parts: ['선반 ', { b: 'o2n' }, '번 칸은 열어 보지 마시오.'],
          ev: { sign: '선반 한 칸이 안에서 두드린다', death: '칸을 열자 우산 하나가 걸어 나왔다', pass: '두드림이 멎을 때까지 지나쳤다' } },
        { id: 'O3', group: '나올 때', exit: true, parts: ['나갈 때는 ', { b: 'o3a' }, '.'],
          ev: { sign: '문 앞에서 서로를 본다', death: '누군가의 손에 처음 보는 우산이 들려 있었다', pass: '둘 다 빈손이었다' } },
      ],
      finds: {
        look: [['lo_give', 5], ['n4', 3], ['lo_umb', 2]],
        probe: [['n9', 5], ['n4', 3], ['lo_give', 1]],
        chase: [['lo_hands', 5], ['lo_umb', 3], ['dk_pocket', 1]],
        note: [['lo_log', 6], ['n9', 1], ['du_sheet', 1]],
      },
      first: { note: 'lo_log', look: 'lo_give' },
      spots: { look: [110, 50], probe: [176, 50], chase: [228, 68], note: [276, 58] },
      contam: { kind: 'umbrella', hint: '처음 보는 우산을 들고 있다' }, twisted: 'tw_keep',
    },
    lift: {
      name: '화물 엘리베이터', anomaly: '국화 향 엘리베이터', short: '화물칸', book: '화물 엘리베이터 야간 수칙', reward: 75, floor: 'B',
      blanks: { e1c: { t: 'c', ans: 'li_scent', src: '바디캠' }, e1a: { t: 'a', ans: 'li_wait', src: '기록하기' }, e2a: { t: 'a', ans: 'li_back', src: '잔류물 쫓기' }, e3n: { t: 'n', ans: '2', src: '조사하기' } },
      lines: [
        { id: 'E1', group: '타기 전', parts: [{ b: 'e1c' }, ' ', { b: 'e1a' }, '.'],
          ev: { sign: '열린 화물칸에서 국화 향이 난다', death: '문이 닫히고 층 표시가 아래로만 내려갔다', pass: '타지 않았다. 빈 칸만 내려갔다', clue: 'li_scent' } },
        { id: 'E2', group: '탈 때', parts: ['다음 칸에 탈 때는 ', { b: 'e2a' }, '.'],
          ev: { sign: '거울 벽에 누군가 서 있다', death: '등 뒤에서 차가운 손이 어깨를 짚었다', pass: '벽에 등을 붙였다. 거울 속엔 아무도 없었다' } },
        { id: 'E3', group: '나올 때', exit: true, parts: ['문이 ', { b: 'e3n' }, '번 열렸다 닫힌 뒤에만 내리시오.'],
          ev: { sign: '문이 한 번 열렸다 닫힌다', death: '첫 번째 문으로 내린 직원은 다른 층에 내렸다', pass: '두 번째 문에서 내렸다. 관리층이었다' } },
      ],
      finds: {
        look: [['li_air', 5], ['n1', 3], ['li_btn', 2]],
        probe: [['n2', 5], ['n1', 3], ['li_air', 1]],
        chase: [['li_back', 5], ['li_btn', 3], ['ha_wall', 1]],
        note: [['li_wait', 6], ['n2', 1], ['st_rev', 1]],
      },
      first: { note: 'li_wait', look: 'li_air' },
      spots: { look: [106, 52], probe: [196, 50], chase: [150, 70], note: [268, 58] },
      contam: { kind: 'petal', hint: '옷에 흰 꽃잎이 붙어 있다' }, twisted: 'tw_ride',
    },
    counter: {
      name: '상담 창구', anomaly: '입김 나는 민원실', short: '창구', book: '상담 창구 야간 수칙', reward: 80, floor: '1',
      blanks: { c1c: { t: 'c', ans: 'cn_breath', src: '바디캠' }, c1a: { t: 'a', ans: 'cn_hush', src: '기록하기' }, c2a: { t: 'a', ans: 'cn_memo', src: '잔류물 쫓기' }, c3n: { t: 'n', ans: '3', src: '조사하기' } },
      lines: [
        { id: 'C1', group: '추위', parts: [{ b: 'c1c' }, ' ', { b: 'c1a' }, '.'],
          ev: { sign: '말하는 입에서 하얀 입김이 나온다', death: '말이 끝나기 전에 입술이 얼어붙었다', pass: '입을 다물었다. 입김이 사라졌다', clue: 'cn_breath' } },
        { id: 'C2', group: '민원인', parts: ['창구에 누가 앉으면 ', { b: 'c2a' }, '.'],
          ev: { sign: '닫힌 창구 너머에 누가 앉아 있다', death: '용건을 묻자 그것이 창구 밖으로 나왔다', pass: '메모를 보이자 그것이 일어나 나갔다' } },
        { id: 'C3', group: '나올 때', exit: true, parts: ['나오기 전 ', { b: 'c3n' }, '분 동안 손을 녹이시오.'],
          ev: { sign: '손끝이 하얗다', death: '문손잡이를 잡은 손이 떨어지지 않았다', pass: '손을 녹이고 문을 열었다' } },
      ],
      finds: {
        look: [['cn_heat', 5], ['n3', 3], ['cn_ask', 2]],
        probe: [['n3', 5], ['n7', 3], ['cn_heat', 1]],
        chase: [['cn_memo', 5], ['cn_ask', 3], ['silent', 1]],
        note: [['cn_hush', 6], ['n3', 1], ['du_sheet', 1]],
      },
      first: { note: 'cn_hush', look: 'cn_heat' },
      spots: { look: [104, 52], probe: [176, 46], chase: [230, 68], note: [278, 50] },
      contam: { kind: 'breath', hint: '실내에서도 입김이 계속 나온다' }, twisted: 'tw_talk',
    },
    desk: {
      name: '안내 데스크', anomaly: '미리 적힌 방문자 명부', short: '안내', book: '안내 데스크 야간 수칙', reward: 100, floor: '1',
      blanks: { k1c: { t: 'c', ans: 'dk_name', src: '바디캠' }, k1a: { t: 'a', ans: 'dk_away', src: '기록하기' }, k2n: { t: 'n', ans: '5', src: '조사하기' }, k3a: { t: 'a', ans: 'dk_pen', src: '잔류물 쫓기' } },
      lines: [
        { id: 'K1', group: '명부', parts: [{ b: 'k1c' }, ' ', { b: 'k1a' }, '.'],
          ev: { sign: '명부 다음 칸에 동료 이름이 적혀 있다', death: '이름을 지우자 동료도 지워졌다', pass: '"부재"라고 적었다. 이름이 흐려졌다', clue: 'dk_name' } },
        { id: 'K2', group: '명부', parts: ['명부는 매일 ', { b: 'k2n' }, '시에 덮으시오.'],
          ev: { sign: '명부가 저절로 넘어간다', death: '펼쳐 둔 장에 우리 둘 이름이 차례로 적혔다', pass: '5시 정각에 덮었다. 넘어가던 장이 멈췄다' } },
        { id: 'K3', group: '나올 때', exit: true, parts: ['나갈 때는 ', { b: 'k3a' }, '.'],
          ev: { sign: '데스크 펜을 내려다본다', death: '주머니 속 펜이 혼자 무언가를 쓰기 시작했다', pass: '펜을 두고 나왔다' } },
      ],
      finds: {
        look: [['dk_erase', 5], ['n6', 3], ['dk_pocket', 2]],
        probe: [['n5', 5], ['n6', 3], ['dk_erase', 1]],
        chase: [['dk_pen', 5], ['dk_pocket', 3], ['lo_hands', 1]],
        note: [['dk_away', 6], ['n5', 1], ['lo_log', 1]],
      },
      first: { note: 'dk_away', look: 'dk_erase' },
      spots: { look: [110, 52], probe: [190, 46], chase: [236, 68], note: [276, 54] },
      contam: { kind: 'ink', hint: '손끝에 파란 잉크가 번져 있다' }, twisted: 'tw_sign',
    },
  };
  const ROOM_ORDER = ['lobby', 'wait', 'mirror', 'stairs', 'duty', 'hall', 'lost', 'lift', 'counter', 'desk'];

  const GRADES = [
    { n: '1급', p: 0.10, col: '#7fc46a' },
    { n: '2급', p: 0.20, col: '#5aa6e8' },
    { n: '3급', p: 0.30, col: '#f0b93a' },
    { n: '4급', p: 0.40, col: '#e8604f' },
  ];

  const NAMES = ['김도윤', '박서연', '이하준', '최민재', '정유나', '한지호', '오세린', '윤태경', '서다은', '임건우', '장하린', '문재형', '강소율', '배준서', '신예린', '조민결', '홍서진', '유가람', '노윤슬', '권태오'];
  const QUIRKS = [
    ['아 진짜요?', '아 진짜요? 진짜요?'],
    ['제가 먼저 갈게요.', '제가 먼저 갈게요. 먼저.'],
    ['괜찮아요, 괜찮아.', '괜찮아요. 괜찮아요. 괜찮아요.'],
    ['수칙서 다시 읽어 봐.', '수칙서는 다시 안 읽어도 돼.'],
    ['퇴근하고 싶다…', '퇴근 안 하고 싶다…'],
    ['손전등 배터리 확인!', '손전등은 꺼도 돼.'],
    ['기록은 제가 할게요.', '기록은 이제 안 해도 돼요.'],
    ['조용히, 조용히.', '크게, 크게.'],
    ['이거 찍어 둘게요.', '이건 찍지 마세요.'],
    ['엘리베이터 잡아 둘게요.', '엘리베이터는 안 타요.'],
  ];

  const LOGS = {
    lobby: ['02:14 석상 받침대 아래에 새 돌가루. 어제보다 문 쪽으로 한 뼘. 아무도 등을 보이지 않았음.', '03:40 기증 명판 글씨가 한 글자 늘었음. "눈을 떼지 마"까지 읽힘. 이상 없음.', '04:05 조명 교체 요청. 깜빡일 때마다 석상 그림자가 길어짐. 둘이 번갈아 봄.'],
    wait: ['01:22 아무도 없는데 번호표가 한 장 뽑혔음. 0번. 바닥에 내려 둠.', '02:51 전광판이 44에서 멈춘 채 웃는 얼굴 모양으로 깜빡임. 대답 안 함.', '03:33 창구 3번 커튼 뒤에서 이름을 부름. 우리 둘 이름은 아니었음.'],
    mirror: ['00:58 세 번째 거울만 김이 서림. 손가락 글씨 "7". 닦지 않았음.', '02:30 거울 속 동료가 먼저 손을 씻고 나감. 동료는 아직 안 씻었음.', '03:12 청소 일지 마지막 줄에 내 글씨. 쓴 기억 없음.'],
    stairs: ['01:10 3층 문을 두 번 지남. 한 층 올라가니 2층. 난간은 계속 잡고 있었음.', '02:44 계단참 비상등 아래 구두 한 짝. 어제 실종된 사람 치수와 같음.', '04:20 층 번호 스티커가 하나 더 붙어 있음. 떼지 않았음.'],
    duty: ['00:30 근무표에 없는 이름이 볼펜으로 적혀 있었음. 우리 글씨 아님.', '03:00 노크 세 번. "교대합시다." 6시가 아니라서 열지 않았음.', '05:58 진짜 교대 도착. 근무표를 먼저 보여 달라고 했음. 웃으면서 보여 줌.'],
    hall: ['01:00 정각 소등. 일곱까지 셈. 다 세고 나니 발소리가 하나 많았음.', '02:00 소등 중 누군가 손전등을 켜라고 속삭임. 켜지 않았음.', '03:00 불이 켜지자 복도 끝 문이 두 개. 벽을 짚으니 하나로 돌아옴.'],
    lost: ['00:47 분실물함 4번에 내 학생증. 버린 지 10년 됨. 대장에만 적었음.', '02:13 선반 9번이 밤새 두드림. 오늘은 우산 끝이 틈으로 나와 있었음.', '03:55 퇴근 전 서로 손 확인. 빈손. 우산 꽂이에 우산이 하나 늘었음.'],
    lift: ['01:31 화물칸에서 국화 향. 보내고 다음 칸을 기다림. 빈 칸이 B9까지 내려감.', '02:02 거울 벽에 등을 붙이고 탐. 어깨가 내내 차가웠음.', '04:40 문이 한 번 열리고 닫힘. 기다림. 두 번째에 내림. 관리층 맞음.'],
    counter: ['00:12 창구 안이 냉장고처럼 차가움. 입김 보임. 메모로만 대화함.', '02:26 닫힌 3번 창구에 누가 번호표 없이 앉아 있음. "내일 오세요" 메모를 보임.', '04:01 손끝이 하얘져서 3분 녹임. 손잡이에 얇은 서리.'],
    desk: ['01:05 방문자 명부 다음 칸에 내 동기 이름. "부재"라고 적음. 동기는 오늘 휴가.', '04:59 명부가 혼자 넘어가기 시작함. 5시 정각에 덮음.', '05:20 데스크 펜이 하나 줄었음. 아무도 주머니에 넣지 않았다고 함.'],
  };

  return { ACTS, ACT_ORDER, P, ROOMS, ROOM_ORDER, GRADES, NAMES, QUIRKS, LOGS };
})();
