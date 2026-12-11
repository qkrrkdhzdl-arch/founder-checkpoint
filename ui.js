/* Founder Checkpoint — UI wiring. Plain DOM, no framework, no network except the optional free model. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  const state = { units: [], actions: [], decisions: [] };

  const SAMPLE = [
    '12/15까지 투자자 업데이트 보내기로 함. 11월 지표와 다음 분기 계획 포함.',
    '지난주 아웃바운드 리드 42건 중 9건이 회신 없음 — 첫 문장이 길다는 피드백을 3명에게 받음.',
    '경쟁사 Loopnote가 월 $19 플랜을 출시했다는 이야기. 무료 플랜 축소.',
    '다음 주 화요일 팀 회의에서 가격 인상 여부 결정하기로.',
    '김서연 님(리드 3건)이 화요일 오후에 통화 가능하다고 함.',
    '결제 페이지 이탈률이 12%에서 19%로 올라감. 원인 확인 필요.',
    '약속: 이번 주 금요일까지 온보딩 메일 초안 송부.'
  ].join('\n');

  function fmtTime(ms) { return ms < 1 ? '<1ms' : Math.round(ms) + 'ms'; }

  function log(action, what) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).formatToParts(new Date());
    const get = function (t) { const p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
    const at = (get('hour') === '24' ? '00' : get('hour')) + ':' + get('minute') + ':' + get('second');
    state.decisions.push({ at: at, action: action, what: what });
    const li = document.createElement('li');
    li.textContent = at + ' · ' + action + ' · ' + what;
    $('log').appendChild(li);
    renderMemo();
  }

  function renderMeta(res) {
    const c = res.counts;
    $('meta').hidden = false;
    $('m-units').textContent = res.units.length;
    $('m-ask').textContent = c.ask;
    $('m-decision').textContent = c.decision;
    $('m-risk').textContent = c.risk;
    $('m-money').textContent = c.money;
    $('m-ms').textContent = fmtTime(res.elapsedMs);
    const ranked = res.ranked.filter(function (t) { return t.score > 0; }).slice(0, 3)
      .map(function (t) { return t.label + ' ' + t.score; }).join(' · ');
    $('m-tasks').textContent = ranked ? '우선 작업: ' + ranked : '뚜렷한 작업 신호가 없습니다. 메모를 조금 더 넣어 보세요.';
  }

  function renderCard(a, res) {
    const node = document.createElement('article');
    node.className = 'card';
    node.dataset.id = a.id;

    const head = document.createElement('div');
    head.className = 'card-head';
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = a.task === 'meeting' ? '회의 정리'
      : a.task === 'leads' ? '리드'
      : a.task === 'market' ? '시장'
      : a.task === 'competitor' ? '경쟁사' : '초안';
    const h2 = document.createElement('h2');
    h2.className = 'title';
    h2.textContent = a.title;
    const conf = document.createElement('span');
    conf.className = 'conf';
    conf.textContent = '신뢰도 ' + Math.round(a.confidence * 100) + '%';
    const left = document.createElement('div');
    left.appendChild(tag); left.appendChild(h2);
    head.appendChild(left); head.appendChild(conf);

    const why = document.createElement('p');
    why.className = 'why';
    why.textContent = a.why;

    const evidence = document.createElement('ul');
    evidence.className = 'evidence';
    a.evidence.forEach(function (e) {
      const li = document.createElement('li');
      li.innerHTML = '<span class="idx">' + (e.i + 1) + '</span> ';
      li.appendChild(document.createTextNode(e.text));
      evidence.appendChild(li);
    });
    if (!a.evidence.length) {
      const li = document.createElement('li');
      li.textContent = '근거 줄을 찾지 못했습니다 — 이 항목은 승인하지 않는 편이 좋습니다.';
      evidence.appendChild(li);
    }

    const judgment = document.createElement('div');
    judgment.className = 'judgment';
    judgment.hidden = !a.needsJudgment;
    judgment.innerHTML = '돈·일정·대외 발언이 걸린 항목입니다. <strong>결정은 대표님 몫</strong>이고 에이전트는 초안까지만 만듭니다.';

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const ok = document.createElement('button');
    ok.className = 'ok'; ok.type = 'button'; ok.textContent = '승인';
    const no = document.createElement('button');
    no.className = 'no'; no.type = 'button'; no.textContent = '거절';
    const edit = document.createElement('button');
    edit.className = 'edit ghost'; edit.type = 'button'; edit.textContent = '메모 달기';
    const free = document.createElement('button');
    free.className = 'free ghost'; free.type = 'button'; free.textContent = '문장 다듬기';
    actions.appendChild(ok); actions.appendChild(no); actions.appendChild(edit); actions.appendChild(free);

    const noteRow = document.createElement('div');
    noteRow.className = 'note-row'; noteRow.hidden = true;
    const note = document.createElement('input');
    note.className = 'note'; note.type = 'text'; note.placeholder = '메모(선택) — 예: 이번 주는 투자자 업데이트만';
    const noteSave = document.createElement('button');
    noteSave.className = 'note-save'; noteSave.type = 'button'; noteSave.textContent = '저장';
    noteRow.appendChild(note); noteRow.appendChild(noteSave);

    const stateLine = document.createElement('p');
    stateLine.className = 'state';

    const rephrase = document.createElement('div');
    rephrase.className = 'rephrase'; rephrase.hidden = true;
    const reHint = document.createElement('p');
    reHint.className = 'hint';
    reHint.textContent = '모델 제안 문장 — 채택하려면 누르세요.';
    const alt = document.createElement('button');
    alt.className = 'alt'; alt.type = 'button';
    rephrase.appendChild(reHint); rephrase.appendChild(alt);

    node.appendChild(head); node.appendChild(why); node.appendChild(rephrase);
    node.appendChild(evidence); node.appendChild(judgment);
    node.appendChild(actions); node.appendChild(noteRow); node.appendChild(stateLine);

    ok.addEventListener('click', function () {
      a.state = 'approved';
      stateLine.textContent = '승인됨 — 메모에 포함됩니다.';
      node.classList.add('is-approved');
      log('승인', a.title);
    });
    no.addEventListener('click', function () {
      a.state = 'rejected';
      stateLine.textContent = '거절됨 — 메모의 거절 목록에만 남습니다.';
      node.classList.add('is-rejected');
      log('거절', a.title);
    });
    edit.addEventListener('click', function () { noteRow.hidden = !noteRow.hidden; note.focus(); });
    noteSave.addEventListener('click', function () {
      a.note = note.value.trim();
      noteRow.hidden = true;
      log('메모', a.title + (a.note ? ' — ' + a.note : ' (빈 메모)'));
    });
    alt.addEventListener('click', function () {
      a.why = alt.textContent;
      why.textContent = a.why;
      rephrase.hidden = true;
      log('모델 문장 채택', a.title);
    });
    free.addEventListener('click', async function () {
      const key = sessionStorage.getItem('fc_key');
      if (!key) { reHint.textContent = '먼저 아래에서 무료 티어 키를 넣어 주세요. 키 없이도 결정론 모드로 충분히 동작합니다.'; rephrase.hidden = false; alt.hidden = true; return; }
      alt.hidden = false;
      reHint.textContent = '모델 호출 중…';
      rephrase.hidden = false;
      try {
        const text = await window.FounderCheckpoint.rephraseWithFreeModel(a, key, sessionStorage.getItem('fc_model') || 'gemini-2.0-flash');
        reHint.textContent = '모델 제안 문장 — 채택하려면 누르세요. (원문은 위에 그대로 남아 있습니다)';
        alt.textContent = text;
        log('모델 호출', a.title);
      } catch (err) {
        reHint.textContent = '모델 호출 실패(' + err.message + ') — 원문을 그대로 쓰시면 됩니다.';
        alt.hidden = true;
      }
    });

    return node;
  }

  function renderMemo() {
    const text = window.FounderCheckpoint.memo(state);
    $('memo').textContent = text;
    $('memoPanel').hidden = false;
  }

  function runAgent() {
    const text = $('notes').value;
    if (!text.trim()) { $('notes').focus(); return; }
    const res = window.FounderCheckpoint.run(text);
    state.units = res.units;
    state.actions = res.actions;
    state.decisions = [];
    $('log').innerHTML = '';
    renderMeta(res);
    const box = $('actions');
    box.innerHTML = '';
    if (!res.actions.length) {
      const p = document.createElement('p');
      p.className = 'hint';
      p.textContent = '제안할 행동이 없습니다. 요청·결정·약속이 들어간 메모일수록 잘 동작합니다.';
      box.appendChild(p);
    }
    res.actions.forEach(function (a) { box.appendChild(renderCard(a, res)); });
    renderMemo();
  }

  $('run').addEventListener('click', runAgent);
  $('sample').addEventListener('click', function () { $('notes').value = SAMPLE; $('notes').focus(); });
  $('clear').addEventListener('click', function () { $('notes').value = ''; $('actions').innerHTML = ''; $('meta').hidden = true; $('memoPanel').hidden = true; });
  $('copy').addEventListener('click', async function () {
    try { await navigator.clipboard.writeText($('memo').textContent); $('copy').textContent = '복사됨'; setTimeout(function () { $('copy').textContent = '복사'; }, 1200); } catch (e) {}
  });
  $('download').addEventListener('click', function () {
    const blob = new Blob([$('memo').textContent], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'founder-memo.md';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('keyToggle').addEventListener('click', function () { const b = $('keyBox'); b.hidden = !b.hidden; $('keyToggle').textContent = b.hidden ? '열기' : '닫기'; });
  $('apiKey').addEventListener('change', function () {
    if (this.value.trim()) { sessionStorage.setItem('fc_key', this.value.trim()); $('keyMsg').textContent = '키를 이 탭에만 저장했습니다.'; }
    else { sessionStorage.removeItem('fc_key'); $('keyMsg').textContent = '키를 지웠습니다.'; }
  });
  $('model').addEventListener('change', function () { sessionStorage.setItem('fc_model', this.value); });

  if (sessionStorage.getItem('fc_key')) $('keyMsg').textContent = '이 탭에 키가 저장되어 있습니다.';
  if (sessionStorage.getItem('fc_model')) $('model').value = sessionStorage.getItem('fc_model');
})();
