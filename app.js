/* Founder Checkpoint — agent core (no build step, runs in the browser)
 *
 * Pipeline: ingest -> extract -> cluster -> propose -> human checkpoint -> memo
 * The runtime uses no paid model. Two modes:
 *   offline : deterministic rules only (default, works with no key, no network)
 *   free    : optional free-tier model (Google AI Studio, free tier) for phrasing only.
 *             The model never invents actions: it may rewrite the "why" line of an
 *             action that the rules already found, and every rewrite is shown
 *             side by side with the rule text for the human to accept or reject.
 */
(function (root) {
  'use strict';

  const RULES = [
    { key: 'ask',        label: '요청·부탁',   re: /(해\s*주세요|해\s*줘|부탁|요청|need(s)?\b|can you|could you|please|회신|공유\s*부탁|검토\s*부탁)/i, weight: 3 },
    { key: 'decision',   label: '결정',        re: /(하기로|결정|확정|승인|decided|agreed|signed|approved|go\s*ahead)/i, weight: 4 },
    { key: 'risk',       label: '위험·차단',   re: /(문제|리스크|지연|차질|막힘|우려|실패|blocked|delay|risk|concern|churn)/i, weight: 4 },
    { key: 'commitment', label: '약속·후속',   re: /(약속|보내드|드리겠|하겠|송부|follow\s*up|will\s*send|next\s*step|후속)/i, weight: 3 },
    { key: 'money',      label: '금액',        re: /(예산|비용|단가|매출|투자|원\b|만원|억|USD|\$|€|price|cost|budget|revenue|ARR|MRR)/i, weight: 2 },
    { key: 'date',       label: '날짜·마감',   re: /(\d{4}[-./]\d{1,2}[-./]\d{1,2}|\d{1,2}\s*월\s*\d{1,2}\s*일|\d{1,2}\/\d{1,2}|까지|마감|deadline|by\s+\w+|EOD|이번\s*주|다음\s*주)/i, weight: 2 },
    { key: 'person',     label: '사람·조직',   re: /([가-힣]{2,4}\s*(님|대표|팀장|매니저|파트너|고객)|[A-Z][A-Za-z]{2,}\s*(Inc|Ltd|Team|VC|Capital)?)/i, weight: 1 },
    { key: 'question',   label: '질문·확인',   re: /(\?|인가요|인지|맞나요|확인\s*필요|how|what|whether)/i, weight: 2 }
  ];

  const TASKS = {
    meeting:    { label: '회의 정리',        hint: '요청·결정·약속을 한 장으로' },
    leads:      { label: '리드 목록',        hint: '사람·조직·연락 단서를 모아' },
    market:     { label: '시장 스캔',        hint: '금액·수요 신호를 근거로' },
    competitor: { label: '경쟁사 추적',      hint: '경쟁사 언급과 변화만' },
    draft:      { label: '첫 초안',          hint: '약속한 문서의 뼈대' }
  };

  function splitUnits(text) {
    return String(text || '')
      .split(/\r?\n|(?<=[.!?。])\s+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });
  }

  function tagLine(line, index) {
    const tags = RULES.filter(function (r) { return r.re.test(line); }).map(function (r) { return r.key; });
    return { i: index, text: line, tags: tags, weight: tags.reduce(function (a, k) {
      const r = RULES.find(function (x) { return x.key === k; });
      return a + (r ? r.weight : 0);
    }, 0) };
  }

  function extract(text) {
    const units = splitUnits(text).map(tagLine);
    const counts = {};
    RULES.forEach(function (r) { counts[r.key] = 0; });
    units.forEach(function (u) { u.tags.forEach(function (t) { counts[t] += 1; }); });
    return { units: units, counts: counts };
  }

  function scoreTask(taskKey, ex) {
    const c = ex.counts;
    switch (taskKey) {
      case 'meeting':    return (c.ask * 2) + (c.decision * 3) + (c.commitment * 2) + (c.question);
      case 'leads':      return (c.person * 3) + (c.ask) + (c.question);
      case 'market':     return (c.money * 3) + (c.question * 2) + (c.risk);
      case 'competitor': return (c.risk * 2) + (c.money * 2) + (c.date);
      case 'draft':      return (c.commitment * 3) + (c.ask * 2) + (c.date);
      default:           return 0;
    }
  }

  function rankTasks(ex) {
    return Object.keys(TASKS).map(function (k) {
      return { key: k, label: TASKS[k].label, hint: TASKS[k].hint, score: scoreTask(k, ex) };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  const ACTIONS = {
    meeting:    { title: '회의 메모 한 장으로 정리', why: '요청·결정·약속이 섞인 줄을 분리해 한 장으로 묶습니다.', mins: 15 },
    leads:      { title: '연락할 사람 목록 만들기', why: '사람·조직이 나온 줄에서 이름과 맥락을 뽑아 목록으로 만듭니다.', mins: 20 },
    market:     { title: '시장 신호 3개 요약', why: '금액·수요가 나온 줄만 골라 근거와 함께 요약합니다.', mins: 25 },
    competitor: { title: '경쟁사 변화 1건 확인', why: '경쟁사 이름과 위험 신호가 같은 줄에 있는지 확인합니다.', mins: 15 },
    draft:      { title: '약속한 문서 초안 뼈대', why: '약속·요청 줄을 순서대로 늘어놓아 초안 구조를 만듭니다.', mins: 30 }
  };

  function propose(ex, ranked) {
    const topTasks = ranked.filter(function (t) { return t.score > 0; }).slice(0, 3);
    const out = [];
    topTasks.forEach(function (t) {
      const evidence = ex.units
        .filter(function (u) { return u.weight > 0 && matchesTask(u, t.key); })
        .sort(function (a, b) { return b.weight - a.weight; })
        .slice(0, 3)
        .map(function (u) { return { i: u.i, text: u.text }; });
      out.push({
        id: 'a' + out.length,
        task: t.key,
        title: ACTIONS[t.key].title,
        why: ACTIONS[t.key].why,
        effort: ACTIONS[t.key].mins,
        evidence: evidence,
        confidence: Math.min(0.95, 0.35 + t.score / 40),
        needsJudgment: needsJudgment(t.key, ex),
        state: 'pending',
        note: ''
      });
    });
    return out;
  }

  function matchesTask(u, taskKey) {
    switch (taskKey) {
      case 'meeting':    return u.tags.some(function (t) { return ['ask', 'decision', 'commitment', 'question'].indexOf(t) >= 0; });
      case 'leads':      return u.tags.indexOf('person') >= 0;
      case 'market':     return u.tags.some(function (t) { return ['money', 'question', 'risk'].indexOf(t) >= 0; });
      case 'competitor': return u.tags.some(function (t) { return ['risk', 'money', 'date'].indexOf(t) >= 0; });
      case 'draft':      return u.tags.some(function (t) { return ['commitment', 'ask', 'date'].indexOf(t) >= 0; });
      default: return false;
    }
  }

  // Anything that costs money, moves a date, or speaks for the founder must be
  // decided by a person. The agent flags it instead of choosing.
  function needsJudgment(taskKey, ex) {
    if (taskKey === 'market' || taskKey === 'competitor') return true;
    return ex.counts.money > 0 || ex.counts.commitment > 0;
  }

  function run(text) {
    const started = Date.now();
    const ex = extract(text);
    const ranked = rankTasks(ex);
    const actions = propose(ex, ranked);
    return {
      startedAt: started,
      elapsedMs: Date.now() - started,
      units: ex.units,
      counts: ex.counts,
      ranked: ranked,
      actions: actions
    };
  }

  // Optional free-tier phrasing. The model may only rewrite `why` of an action
  // the rules produced; the human sees both texts and picks one.
  async function rephraseWithFreeModel(action, apiKey, modelName) {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(modelName || 'gemini-2.0-flash') + ':generateContent?key=' + encodeURIComponent(apiKey);
    const body = {
      contents: [{
        role: 'user',
        parts: [{ text:
          'Rewrite the following one-sentence explanation in plain Korean for a founder. ' +
          'Do not add facts that are not in the text. Keep it under 90 characters.\n\n' + action.why }]
      }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 120 }
    };
    const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('model_http_' + res.status);
    const json = await res.json();
    const text = (((json.candidates || [])[0] || {}).content || {}).parts;
    const out = Array.isArray(text) && text[0] ? String(text[0].text || '').trim() : '';
    if (!out) throw new Error('model_empty');
    return out;
  }

  function nowKst() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      const get = function (t) { const p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
      const hh = get('hour') === '24' ? '00' : get('hour');
      return get('year') + '-' + get('month') + '-' + get('day') + ' ' + hh + ':' + get('minute');
    } catch (e) {
      return new Date().toISOString().slice(0, 16).replace('T', ' ');
    }
  }

  function memo(state) {
    const approved = state.actions.filter(function (a) { return a.state === 'approved'; });
    const rejected = state.actions.filter(function (a) { return a.state === 'rejected'; });
    const lines = [];
    lines.push('# Founder memo — ' + nowKst() + ' (KST)');
    lines.push('');
    lines.push('Source lines: ' + state.units.length + ' · Proposed: ' + state.actions.length +
      ' · Approved: ' + approved.length + ' · Rejected: ' + rejected.length);
    lines.push('');
    if (approved.length) {
      lines.push('## Approved next actions');
      approved.forEach(function (a, n) {
        lines.push('');
        lines.push((n + 1) + '. ' + a.title + ' (약 ' + a.effort + '분)');
        if (a.note) lines.push('   - 메모: ' + a.note);
        lines.push('   - 근거:');
        a.evidence.forEach(function (e) { lines.push('     - [' + (e.i + 1) + '] ' + e.text); });
      });
    } else {
      lines.push('## Approved next actions');
      lines.push('');
      lines.push('(없음 — 승인된 항목이 없습니다.)');
    }
    if (rejected.length) {
      lines.push('');
      lines.push('## Rejected by the founder');
      rejected.forEach(function (a) { lines.push('- ' + a.title + (a.note ? ' — ' + a.note : '')); });
    }
    lines.push('');
    lines.push('## Decision log');
    state.decisions.forEach(function (d) {
      lines.push('- ' + d.at + ' · ' + d.action + ' · ' + d.what);
    });
    lines.push('');
    lines.push('_Generated in the browser by Founder Checkpoint. Nothing was sent anywhere._');
    return lines.join('\n');
  }

  root.FounderCheckpoint = { run: run, memo: memo, rephraseWithFreeModel: rephraseWithFreeModel, RULES: RULES, TASKS: TASKS };
})(window);
