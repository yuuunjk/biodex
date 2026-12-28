/* 탐험도감 · 앱 상태 · 화면 렌더링 · 내 도감 */
(function () {
  'use strict';
  const D = window.BIODEX_DATA;
  const C = window.BIODEX_CREDITS || {};
  const L = window.BIODEX_LIVE;
  const SPECIES = D.species;
  const byId = new Map();
  SPECIES.forEach((s, i) => { s.no = String(i + 1).padStart(3, '0'); byId.set(s.id, s); });

  const RANKS = ['계', '문', '강', '목', '과', '속', '종'];
  const DEX_KEY = 'biodex_dex_v1';
  const STATE_KEY = 'biodex_state_v1';
  const VIEW = document.getElementById('view');
  const INPUT = document.getElementById('searchInput');
  const CLEAR = document.getElementById('searchClear');
  const TOAST = document.getElementById('toast');
  const MY_COUNT = document.getElementById('myCount');

  const state = {
    view: 'home', tab: 'all', id: null, live: null, query: '', catFilter: 'all',
    liveResults: null, liveMeta: null, liveStatus: 'idle', searchNonce: 0, liveNonce: 0, loadingId: null, loadNonce: 0
  };
  const isOffline = () => (typeof navigator !== 'undefined' && navigator.onLine === false);
  let dex = loadDex();

  /* ───── 저장소 ───── */
  function loadDex() {
    try {
      const raw = JSON.parse(localStorage.getItem(DEX_KEY) || '[]');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        return { builtin: Array.isArray(raw.builtin) ? raw.builtin : [], live: Array.isArray(raw.live) ? raw.live : [] };
      }
      if (Array.isArray(raw)) return { builtin: raw.filter((x) => typeof x === 'string'), live: [] };
    } catch (e) { /* 무시 */ }
    return { builtin: [], live: [] };
  }
  function saveDex() { try { localStorage.setItem(DEX_KEY, JSON.stringify(dex)); } catch (e) { /* 무시 */ } updateDexBadge(); }
  function updateDexBadge() {
    const n = dex.builtin.length + dex.live.length;
    MY_COUNT.hidden = n === 0; MY_COUNT.textContent = String(n);
  }
  function isBuiltinSaved(id) { return dex.builtin.indexOf(id) >= 0; }
  function isLiveSaved(key) { return dex.live.some((x) => x.key === key); }

  function saveState() {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        view: state.view, tab: state.tab, id: state.id, live: state.live, query: state.query, catFilter: state.catFilter
      }));
    } catch (e) { /* 무시 */ }
  }
  function restoreState() {
    try {
      const raw = sessionStorage.getItem(STATE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return false;
      if (s.view === 'detail') {
        if (s.live && s.live.name) { state.view = 'detail'; state.live = s.live; state.id = null; }
        else if (s.id && byId.has(s.id)) { state.view = 'detail'; state.id = s.id; state.live = null; }
        else return false;
      } else if (s.view === 'search' && s.query) {
        state.view = 'search'; state.query = String(s.query); state.live = null; state.id = null;
      } else {
        state.view = 'home'; state.tab = ['all', 'animal', 'insect', 'dino', 'my'].indexOf(s.tab) >= 0 ? s.tab : 'all'; state.live = null; state.id = null;
      }
      return true;
    } catch (e) { return false; }
  }

  /* ───── 작은 도우미 ───── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const catMeta = (cat) => D.cats[cat] || D.cats.animal;
  function toast(msg) {
    TOAST.textContent = msg; TOAST.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => TOAST.classList.remove('show'), 1900);
  }
  function trimText(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function scrollTop() { try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); } }

  const ICONS = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.2c0 0-6.6-5.5-6.6-10.4a6.6 6.6 0 1 1 13.2 0c0 4.9-6.6 10.4-6.6 10.4z"/><circle cx="12" cy="10.6" r="2.3"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 16.2 L16.2 3.6 L20.4 7.8 L7.8 20.4 Z"/><path d="M7.4 12.6l2 2M10.4 9.6l2 2M13.4 6.6l2 2"/></svg>',
    fork: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3v5.6a2 2 0 0 0 4 0V3"/><path d="M9.5 3v18"/><path d="M16.4 3c1.9 1.7 2.7 4 2.7 6.3 0 1.7-.9 3-2.7 3.6V21"/><path d="M16.4 3v9.9"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 3.5h11.6M6.2 20.5h11.6"/><path d="M7.4 3.5c0 4.8 4.6 5.3 4.6 8.5s-4.6 3.7-4.6 8.5"/><path d="M16.6 3.5c0 4.8-4.6 5.3-4.6 8.5s4.6 3.7 4.6 8.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1L3.2 9.7l6.1-.9z"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1L3.2 9.7l6.1-.9z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6.5 3.5h11v17l-5.5-3.8-5.5 3.8z"/></svg>',
    bookmarkFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6.5 3.5h11v17l-5.5-3.8-5.5 3.8z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12h14M13 6.4l5.6 5.6-5.6 5.6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12h-14M11 6.4L5.4 12 11 17.6"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.2 5.4-5.4 2.2 2.2-5.4z"/></svg>'
  };

  /* ───── 카드 ───── */
  function iucnBadge(code, cls) {
    const info = D.iucn[code];
    if (!info) return '';
    return `<span class="${cls || 'iucn'} ${info.tone}">${esc(info.full)}</span>`;
  }
  function cardHTML(m, opts) {
    opts = opts || {};
    const cm = catMeta(m.cat);
    const live = !!m.live;
    const isLive = live || Array.isArray(m.src);
    const saved = live ? isLiveSaved(m.key) : isBuiltinSaved(m.id);
    const starAttr = live ? `data-star-live="${esc(m.key)}"` : `data-star-builtin="${esc(m.id)}"`;
    const openAttr = isLive ? `data-open-dex="${esc(m.key)}"` : `data-open-builtin="${esc(m.id)}"`;
    const catLabel = isLive ? `실시간 · ${cm.ko}` : cm.ko;
    const ccClass = isLive ? 'live' : cm.color;
    const img = m.img ? `<img loading="lazy" src="${esc(m.img)}" alt="${esc(m.name)}" onerror="this.style.display='none';this.nextElementSibling.hidden=false">` : '';
    const liveMetaParts = isLive
      ? [m.era || '', m.sizeText || '', (!m.sizeText && m.obs) ? ('관찰 기록 ' + Number(m.obs).toLocaleString('ko-KR') + '건') : ''].filter(Boolean)
      : [];
    const metaLine = isLive ? (liveMetaParts.join(' · ') || '실시간 정보') : `${m.era} · ${m.sizeText}`;
    const descLine = opts.showDesc && (m.summary || m.desc) ? `<div class="ds">${esc(trimText(m.summary || m.desc, 74))}</div>` : '';
    const srcNames = isLive ? ((m.sourceList && m.sourceList.length) ? m.sourceList.map((s) => s.label) : (m.src || [])) : [];
    const srcRow = srcNames.length ? `<div class="src-row">${srcNames.slice(0, 3).map((s) => `<span class="live-mark"><i></i>${esc(s)}</span>`).join('')}</div>` : '';
    return `<article class="card${opts.compact ? ' is-compact' : ''}" ${openAttr} tabindex="0" role="button" aria-label="${esc(m.name)} 상세 보기">
      <div class="card-media">
        ${img}
        <div class="ph-img" ${m.img ? 'hidden' : ''}><span class="em">${isLive ? '🔎' : cm.emoji}</span><span class="tx">${isLive ? '실시간 사진 없음' : '사진 준비 중'}</span></div>
        <span class="cc ${ccClass}"><i></i>${esc(catLabel)}</span>
        ${(!isLive || live) ? `<button class="card-star${saved ? ' on' : ''}" type="button" ${starAttr} aria-label="${saved ? '내 도감에서 빼기' : '내 도감에 담기'}" title="${saved ? '내 도감에 담김' : '내 도감에 담기'}">${saved ? ICONS.bookmarkFill : ICONS.bookmark}</button>` : ''}
      </div>
      <div class="card-body">
        <div class="nm">${esc(m.name)}</div>
        ${isLive && m.alias ? `<div class="alias">‘${esc(m.alias)}’로 찾음</div>` : ''}
        <div class="sc">${esc(m.sci || m.enName || '')}</div>
        ${descLine}
        ${srcRow}
        <div class="mt">${esc(metaLine)}</div>
      </div>
    </article>`;
  }
  function gridHTML(list, opts) { return `<div class="grid">${list.map((m) => cardHTML(m, opts)).join('')}</div>`; }

  /* ───── 홈 ───── */
  function featuredSpecies() {
    const pool = ['cheetah', 'trex', 'bluewhale', 'kabuto', 'fennec', 'polarbear', 'narwhal'];
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now - start) / 86400000);
    return byId.get(pool[day % pool.length]) || SPECIES[0];
  }
  function renderHome() {
    if (state.tab === 'my') return renderMyDex();
    const cat = state.tab === 'all' ? null : state.tab;
    const catChips = [['all', '전체'], ['animal', '🦁 동물'], ['insect', '🐞 곤충'], ['dino', '🦕 공룡']]
      .map(([k, v]) => `<button class="chip${state.tab === k ? ' on' : ''}" type="button" data-tab="${k}">${v}</button>`).join('');
    const quick = ['수달', '사마귀', '스피노사우루스', 'narwhal', '티라노사우루스', '장수풍뎅이'];
    let html = '';
    if (isOffline()) html += `<div class="offline-banner"><span class="em">📡</span><span>지금은 오프라인 상태예요. 내장 도감 ${SPECIES.length}종을 볼 수 있어요.</span></div>`;
    if (state.tab === 'all') {
      const f = featuredSpecies();
      const fCm = catMeta(f.cat);
      html += `<section class="home-hero">
        <div class="hh-media">
          <img src="assets/photos/${f.id}.jpg" alt="${esc(f.ko)}">
          <span class="hh-badge">🧭 오늘의 탐험</span>
        </div>
        <div class="hh-body">
          <div class="eyebrow">TODAY’S EXPEDITION</div>
          <h1>${esc(f.ko)} <em>${esc(f.sci)}</em></h1>
          <p>${f.intro}</p>
          <div class="hh-meta"><span>${fCm.emoji} ${esc(fCm.ko)} · ${esc(f.grp)}</span><span>${esc(f.era)}</span><span>${esc(f.sizeText)}</span></div>
          <button class="btn pri" type="button" data-open-builtin="${f.id}">${ICONS.compass} ${esc(f.ko)} 탐험하기 ${ICONS.arrow}</button>
        </div>
      </section>`;
    }
    html += `<div class="quick-row"><span class="ql">이런 생물은 어때요?</span>${quick.map((q) => `<button class="quick-chip" type="button" data-search-example="${esc(q)}"><i>🔎</i>${esc(q)}</button>`).join('')}</div>`;

    if (!cat) {
      const pop = SPECIES.slice().sort((a, b) => (b.pop || 0) - (a.pop || 0)).slice(0, 8).map(builtinModel);
      const popIds = new Set(pop.map((p) => p.id));
      const rec = SPECIES.filter((s) => s.rec && !popIds.has(s.id)).map(builtinModel);
      html += `<div class="sec-head"><h2>🔥 인기 생물 <span class="sub">POPULAR</span></h2><div class="filter-chips">${catChips}</div></div>`;
      html += gridHTML(pop);
      html += `<div class="sec-head"><h2>🧭 추천 탐험 <span class="sub">RECOMMENDED</span></h2></div>`;
      html += gridHTML(rec);
      html += `<div class="sec-head"><h2>📚 전체 도감 <span class="sub">${SPECIES.length} SPECIES</span></h2><div class="filter-chips">${catChips}</div></div>`;
      html += gridHTML(SPECIES.map(builtinModel));
    } else {
      const cm = catMeta(cat);
      const list = SPECIES.filter((s) => s.cat === cat).sort((a, b) => (b.pop || 0) - (a.pop || 0)).map(builtinModel);
      html += `<div class="sec-head"><h2><span class="emoji">${cm.emoji}</span>${esc(cm.ko)} 도감 <span class="sub">${list.length} SPECIES</span></h2><div class="filter-chips">${catChips}</div></div>`;
      html += gridHTML(list);
    }
    VIEW.innerHTML = `<section class="home">${html}</section>`;
  }

  /* ───── 내 도감 ───── */
  function renderMyDex() {
    const savedBuiltin = dex.builtin.map((id) => byId.get(id)).filter(Boolean).map(builtinModel);
    const savedLive = dex.live || [];
    const total = savedBuiltin.length + savedLive.length;
    let html = `${isOffline() ? `<div class="offline-banner"><span class="em">📡</span><span>지금은 오프라인 상태예요. 내장 도감 ${SPECIES.length}종과 담아 둔 생물을 볼 수 있어요.</span></div>` : ''}<div class="sec-head"><h2>⭐ 내 도감 <span class="sub">${total} COLLECTED</span></h2>
      <div class="filter-chips"><button class="chip" type="button" data-tab="all">← 전체 탐험으로</button></div></div>`;
    if (!total) {
      html += `<div class="empty-box"><div class="em">⭐</div><h3>아직 내 도감이 비어 있어요</h3>
        <p>마음에 드는 생물을 찾아 <b>‘내 도감에 담기’</b>를 눌러 보세요.<br>담은 생물은 이 기기에 차곡차곡 모여요.</p>
        <button class="btn pri" type="button" data-tab="all">${ICONS.compass} 탐험 시작하기</button></div>`;
      VIEW.innerHTML = `<section class="home">${html}</section>`;
      return;
    }
    const all = savedBuiltin.concat(savedLive);
    html += `<div class="grid">${all.map((m) => cardHTML(m)).join('')}</div>`;
    VIEW.innerHTML = `<section class="home">${html}</section>`;
  }

  /* ───── 실시간 검색 화면 ───── */
  // 자주 쓰는 다른 이름·아이 말투 (내장 71종 유사 검색용) — 태그에 이미 있는 말은 빼고
  const FUZZY_ALIASES = {
    trex: ['티라노', '티렉스', '렉스'],
    velociraptor: ['벨로시랩터', '랩터'],
    triceratops: ['케라톱스'],
    greenturtle: ['거북이', '바다거북'],
    stagbeetle: ['사슴'],
    eagle: ['독수리'],
    owl: ['부엉이', '올빼미'],
    bluewhale: ['흰수염고래', '흰긴수염고래'],
    narwhal: ['나르왈'],
    tarantula: ['타란튤라'],
    kabuto: ['장수풍뎅'],
    monarch: ['모나크'],
    greatwhite: ['백상어'],
    manta: ['만타'],
    firefly: ['반딧불'],
    orbweaver: ['거미'],
    honeybee: ['꿀벌'],
    cricket: ['귀뚜라미']
  };
  const FUZZY_MIN = 0.80;
  const fuzzyTermCache = new Map();
  function fuzzyTerms(s) {
    if (fuzzyTermCache.has(s.id)) return fuzzyTermCache.get(s.id);
    const out = [{ t: s.ko, w: 1.0 }, { t: s.en, w: 0.92 }, { t: s.sci, w: 0.9 }];
    String(s.tags || '').split(/\s+/).forEach((w) => {
      if (!w) return;
      if (/^[가-힣]{2,}$/.test(w) || /^[a-zA-Z]{4,}$/.test(w)) out.push({ t: w, w: 0.95 });
    });
    (FUZZY_ALIASES[s.id] || []).forEach((w) => out.push({ t: w, w: 1.0 }));
    fuzzyTermCache.set(s.id, out);
    return out;
  }
  // 오타·초성·흔들린 철자도 자모 유사도로 내장 71종에서 찾아 줍니다
  function fuzzyLocalSearch(q) {
    const compact = String(q || '').trim().replace(/\s+/g, '');
    if (!compact) return [];
    const jamoOnly = /^[ㄱ-ㅎ]+$/.test(compact);
    if (jamoOnly) { if (compact.length < 2) return []; }
    else {
      const koCount = (compact.match(/[가-힣]/g) || []).length;
      if (koCount === 1) return [];
      if (koCount === 0 && compact.length < 3) return [];
    }
    const scored = [];
    SPECIES.forEach((s) => {
      let best = 0;
      if (jamoOnly) {
        const cs = L.chosungOf(s.ko);
        if (!cs) return;
        if (cs === compact) best = 1.2;
        else if (cs.indexOf(compact) === 0) best = 0.95;
        else if (compact.indexOf(cs) === 0) best = 0.85;
        else best = L.jamoSimilarity(compact, cs) * 0.85;
      } else {
        const terms = fuzzyTerms(s);
        for (let i = 0; i < terms.length; i++) {
          const sc = L.jamoSimilarity(compact, terms[i].t) * terms[i].w;
          if (sc > best) best = sc;
        }
      }
      if (best >= FUZZY_MIN) scored.push({ s, score: best });
    });
    if (!scored.length) return [];
    scored.sort((a, b) => b.score - a.score || (b.s.pop || 0) - (a.s.pop || 0));
    const cut = Math.max(FUZZY_MIN, scored[0].score * 0.92);
    return scored.filter((x) => x.score >= cut).slice(0, 4).map((x) => x.s);
  }
  function localSearchDetailed(q) {
    const ql = q.trim().toLowerCase();
    if (!ql) return { list: [], fuzzy: false };
    const tokens = ql.split(/\s+/).filter(Boolean);
    const out = [];
    SPECIES.forEach((s) => {
      const hay = [s.ko, s.en, s.sci, s.tags, s.grp, s.habitat, s.era, s.diet].join(' ').toLowerCase();
      if (!tokens.every((t) => hay.indexOf(t) >= 0)) return;
      let score = 0;
      const ko = s.ko.toLowerCase(), en = s.en.toLowerCase(), sci = s.sci.toLowerCase(), tags = s.tags.toLowerCase();
      if (ko === ql || en === ql || sci === ql) score = 120;
      else if (ko.indexOf(ql) === 0) score = 95;
      else if (ko.indexOf(ql) >= 0) score = 80;
      else if (sci.toLowerCase().indexOf(ql) >= 0 || en.indexOf(ql) >= 0) score = 70;
      else if (tags.indexOf(ql) >= 0) score = 55;
      else score = 30;
      score += Math.min(12, (s.pop || 0) / 10);
      out.push({ s, score });
    });
    if (out.length) return { list: out.sort((a, b) => b.score - a.score).map((x) => x.s), fuzzy: false };
    const fz = fuzzyLocalSearch(q);
    return { list: fz, fuzzy: fz.length > 0 };
  }

  function hasBatchim(s) {
    const c = String(s || '').slice(-1);
    const code = c.charCodeAt(0);
    return code >= 0xAC00 && code <= 0xD7A3 && (code - 0xAC00) % 28 !== 0;
  }

  function renderSearch() {
    const q = state.query;
    const localRes = localSearchDetailed(q);
    const local = localRes.list;
    const cands = state.liveResults;
    const status = state.liveStatus;
    const meta = state.liveMeta || {};
    const offlineNow = isOffline();
    const cachedMode = !!meta.cached;
    let countText = `내장 도감 <b style="color:#e8d9b8">${local.length}종</b>`;
    if (status === 'loading' || status === 'partial') countText += ` · <span style="color:#9ad2e8">실시간 백과 찾는 중…</span>`;
    else if (status === 'done' || status === 'offline') {
      if (cands && cands.length) countText += ` · 실시간 백과 <b style="color:#9ad2e8">${cands.length}종</b>`;
      else if (status === 'offline') countText += ` · <span style="color:#9ad2e8">오프라인</span>`;
      else countText += ` · 실시간 백과 <b style="color:#9ad2e8">0종</b>`;
    }
    let html = `<section class="search-view">
      <div class="search-head">
        <button class="back-btn" type="button" data-home>${ICONS.back} 탐험 홈으로</button>
        <h2>‘<b>${esc(q)}</b>’ 탐색 결과</h2>
        <p>${countText}</p>
      </div>`;
    if (localRes.fuzzy && local.length) {
      const names = local.slice(0, 3).map((s) => s.ko).join(' · ');
      html += `<div class="fuzzy-hint"><span class="fh-ico">🔎</span><span>비슷한 이름으로 찾았어요 · <b>${esc(names)}</b></span></div>`;
    }
    if (meta.corrected && meta.corrected.to && meta.corrected.from !== meta.corrected.to) {
      const from = String(meta.corrected.from), to = String(meta.corrected.to);
      html += `<div class="fuzzy-hint"><span class="fh-ico">✏️</span><span>‘<b>${esc(from)}</b>’${hasBatchim(from) ? '은' : '는'} ‘<b>${esc(to)}</b>’${hasBatchim(to) ? '으로' : '로'} 고쳐서 찾았어요</span></div>`;
    }
    if (offlineNow) {
      html += `<div class="offline-banner" style="margin-top:8px"><span class="em">📡</span><span>오프라인 상태예요. 내장 도감 ${SPECIES.length}종${cands && cands.length ? `과 저장해 둔 백과 카드 ${cands.length}종을` : '만'} 볼 수 있어요.</span></div>`;
    }
    if (local.length) {
      html += `<div class="sec-head"><h2>📚 내장 도감 <span class="sub">${local.length} MATCH</span></h2></div>${gridHTML(local.map(builtinModel))}`;
    } else {
      const noLocalMsg = offlineNow
        ? ((cands && cands.length) ? '내장 도감에는 없어요. 아래 저장해 둔 백과 카드에서 찾았어요.' : '인터넷이 연결되면 백과에서 찾아 드려요.')
        : '내장 도감에는 없어요. 아래 <b style="color:#9ad2e8">실시간 백과</b>에서 바로 찾아 드려요.';
      html += `<div class="sec-head"><h2>📚 내장 도감 <span class="sub">0 MATCH</span></h2></div>
        <div class="live-status"><span>${noLocalMsg}</span></div>`;
    }
    if (status === 'idle' && local.length) {
      html += `<div class="wiki-cta">
        <div class="wc-txt"><b>🌐 백과에서 더 찾기</b><span>내장 도감에 없는 다른 생물도 위키백과·iNaturalist에서 사진과 설명을 찾아와요.</span></div>
        <button class="btn pri wc-btn" type="button" data-live-search>🌐 백과에서 더 찾기</button>
      </div>`;
    }
    if (status !== 'idle') {
      html += `<div class="sec-head"><h2><span class="live-mark"><i></i>LIVE</span> 🌐 실시간 백과 <span class="sub">LIVE ENCYCLOPEDIA</span></h2></div>`;
      if (status === 'loading' || status === 'partial') {
        html += `<div class="live-status"><span class="spinner"></span><span>${status === 'partial' ? '1차 결과를 불러왔어요. 다른 백과도 이어서 확인하는 중…' : '한국어·영어 위키백과와 iNaturalist를 함께 찾는 중…'}</span></div>`;
      }
      if (status === 'done' && meta.counts) {
        const c = meta.counts;
        const cacheNote = cachedMode ? '저장해 둔 백과 결과를 바로 보여 드려요. ' : '';
        html += `<div class="live-summary">${cacheNote}한국어 위키백과 ${c.ko || 0}건 · iNaturalist ${c.inat || 0}건 · PBDB ${c.pbdb || 0}건 · 영어 위키백과 ${c.en || 0}건을 확인해 합쳤어요. 결과를 누르면 쉽게 풀어 쓴 설명을 불러와요.</div>`;
      }
      if (status === 'offline') {
        if (cands && cands.length) {
          html += `<div class="live-status"><span>📡 오프라인 상태예요. 저장해 둔 백과 카드 ${cands.length}종을 보여 드려요. 새로 찾으려면 인터넷에 연결해 주세요.</span></div>`;
        } else {
          html += `<div class="empty-box offline-box"><div class="em">📡</div><h3>지금은 오프라인 상태예요</h3>
            <p>인터넷이 연결되면 백과에서 사진과 설명을 실시간으로 찾아 드려요.<br>지금은 내장 도감 ${SPECIES.length}종만 볼 수 있어요.</p>
            <button class="btn pri" type="button" data-home>${ICONS.compass} 내장 도감 둘러보기</button></div>`;
        }
      }
      if (cands && cands.length) {
        html += `<div class="grid" style="margin-top:10px">${cands.map((c) => cardHTML(c, { showDesc: true })).join('')}</div>`;
      } else if (status === 'partial' || status === 'loading') {
        html += `<div class="grid" style="margin-top:10px">${'<div class="skel"></div>'.repeat(4)}</div>`;
      } else if (status === 'done') {
        html += `<div class="empty-box"><div class="em">🔎</div><h3>‘${esc(q)}’에 대한 실시간 백과 결과가 없어요</h3>
          <p>생물 이름을 조금 더 짧게 바꾸거나, 영어 이름·학명으로 검색해 보세요.<br>예: 카피바라, 벨로시랩터, 장수말벌, blue whale</p>
          <button class="btn gh" type="button" data-live-search>🌐 백과에서 더 찾기</button></div>`;
      }
    }
    html += `</section>`;
    VIEW.innerHTML = html;
  }

  /* ───── 상세 모델 ───── */
  function builtinModel(s) {
    const cm = catMeta(s.cat);
    return {
      builtin: true, live: false, id: s.id, no: s.no, cat: s.cat, grp: s.grp,
      name: s.ko, enName: s.en, sci: s.sci, author: s.author,
      iucn: s.iucn, extinct: s.cat === 'dino',
      sizeM: s.sizeM, sizeLabel: s.sizeLabel, sizeText: s.sizeText, sizeSub: s.sizeSub,
      habitat: s.habitat, habitatSub: s.habitatSub, diet: s.diet, dietSub: s.dietSub,
      era: s.era, eraSub: s.eraSub, intro: s.intro, notes: s.notes,
      tax: s.tax.map((t, i) => ({ rk: RANKS[i], tn: t })),
      img: `assets/photos/${s.id}.jpg`, credit: C[s.id] || null,
      sim: s.sim || [], cm
    };
  }
  function liveToModel(d) {
    return {
      builtin: false, live: true, key: d.key, inatId: d.inatId || null, cat: d.cat || 'animal', grp: d.grp || '동물',
      name: d.name, enName: d.enName || '', sci: d.sci || '', author: '', iucn: d.iucn || null, extinct: !!d.extinct,
      era: d.era || '현대 · 현존', eraSub: d.extinct ? '화석으로 남은 선사 생물' : '현재 지구에 살아요',
      sizeM: d.sizeM || null, sizeLabel: d.sizeLabel || '몸길이', sizeText: d.sizeText || '', sizeSub: d.sizeSub || '',
      summary: d.summary || '', notes: d.notes || [], specs: d.specs || {}, tax: d.tax || [],
      img: d.img || '', credit: d.credit || '', sourceList: d.sourceList || [], translation: d.translation || 'none',
      extra: d.extra || {}, obs: d.obs || 0, desc: d.desc || '', wikiUrl: d.koUrl || d.enUrl || '', cm: catMeta(d.cat),
      alias: d.alias || '', cached: !!d.cached, direct: !!d.direct
    };
  }

  /* ───── 크기 비교 바 ───── */
  function parseSecondary(sub) {
    if (!sub) return null;
    const m = String(sub).match(/(엉덩이\s*높이|어깨\s*높이|목\s*높이|키|높이)\s*([\d.]+)(?:\s*[~\-–]\s*([\d.]+))?\s*(m|cm)/);
    if (!m) return null;
    const factor = m[4] === 'cm' ? 0.01 : 1;
    const a = parseFloat(m[2]) * factor; const b = m[3] ? parseFloat(m[3]) * factor : a;
    const v = (a + b) / 2;
    if (!(v > 0.01 && v < 45)) return null;
    return { label: m[1].replace(/\s+/g, ' '), sizeM: Math.round(v * 100) / 100 };
  }
  function fmtM(v) { return v >= 1 ? (Math.round(v * 100) / 100) + ' m' : (Math.round(v * 1000) / 10) + ' cm'; }
  function fmtTick(v, max) { if (max < 1) return Math.round(v * 100) + ' cm'; return v >= 10 ? Math.round(v) + ' m' : (Math.round(v * 10) / 10) + ' m'; }
  function sizeBarHTML(m) {
    const s = Number(m.sizeM);
    if (!s || s <= 0) return '';
    const cmp = L.sizeCompare(s, 1.75);
    if (!cmp) return '';
    const sec = m.builtin ? parseSecondary(m.sizeSub) : null;
    const rows = [];
    rows.push({ label: '사람', val: '1.75 m', pct: cmp.humanPct, cls: 'human' });
    rows.push({ label: `${m.name} · ${m.sizeLabel || '몸길이'}`, val: fmtM(s), pct: cmp.spPct, cls: 'sp' + (cmp.spPct <= 1.5 ? ' tiny' : '') });
    if (sec && Math.abs(sec.sizeM - s) > 0.15) {
      const pct = Math.max(1.2, (sec.sizeM / cmp.max) * 100);
      rows.push({ label: `${m.name} · ${sec.label}`, val: fmtM(sec.sizeM), pct, cls: 'sp' + (pct <= 1.5 ? ' tiny' : '') });
    }
    const ticks = [0, cmp.max / 3, (cmp.max * 2) / 3, cmp.max].map((v) => `<span>${fmtTick(v, cmp.max)}</span>`).join('');
    let ratioText;
    if (cmp.ratio >= 1) ratioText = `약 <b>${cmp.ratio >= 10 ? Math.round(cmp.ratio) : (Math.round(cmp.ratio * 10) / 10)}배</b>`;
    else if (1 / cmp.ratio >= 2) ratioText = `약 <b>1/${Math.round(1 / cmp.ratio)}</b>`;
    else ratioText = `약 <b>${Math.round(cmp.ratio * 100) / 100}배</b>`;
    const basis = m.builtin ? '수치는 범위의 가운데 값을 쓴 어림값' : '문서에 나온 수치를 바탕으로 한 어림값';
    return `<div class="sizebar" aria-label="사람과의 크기 비교">
      <div class="sb-head"><span class="t">사람과의 크기 비교</span><span class="e">SIZE COMPARISON</span><span class="r">성체 기준 · 사람 1.75 m</span></div>
      ${rows.map((r) => `<div class="srow"><div class="sl"><span>${esc(r.label)}</span><b>${esc(r.val)}</b></div><div class="track"><div class="fill ${r.cls}" style="width:${r.pct.toFixed(1)}%"></div></div></div>`).join('')}
      <div class="scale">${ticks}</div>
      <div class="sb-cap">사람(1.75 m)과 견주면 ${esc(m.name)} (${esc(m.sizeLabel || '몸길이')}) — 사람의 ${ratioText} 크기예요. · ${basis}</div>
    </div>`;
  }

  /* ───── 상세 화면 ───── */
  function renderDetail() {
    let m;
    if (state.live) {
      m = state.live;
      if (m.loading) return renderLiveLoading(m);
    } else {
      const s = byId.get(state.id);
      if (!s) { state.view = 'home'; renderApp(); return; }
      m = builtinModel(s);
    }
    const cm = m.cm || catMeta(m.cat);
    const saved = m.live ? isLiveSaved(m.key) : isBuiltinSaved(m.id);
    const starAttr = m.live ? `data-star-live="${esc(m.key)}"` : `data-star-builtin="${esc(m.id)}"`;
    const clsLine = m.builtin
      ? [m.tax[2], m.tax[3], m.tax[4]].map((t) => (t ? t.tn.replace(/\s+[A-Za-z].*$/, '') : '')).filter(Boolean).join(' · ')
      : m.tax.filter((t) => ['강', '목', '과'].indexOf(t.rk) >= 0).map((t) => t.tn).join(' · ');
    const badges = [];
    if (m.extinct) badges.push(`<span class="era-badge">${esc(m.era)}</span>`);
    if (m.iucn && D.iucn[m.iucn]) badges.push(iucnBadge(m.iucn));
    if (m.live && !m.extinct && !m.iucn) badges.push(`<span class="era-badge">실시간 도감 · ${esc(m.era)}</span>`);
    if (m.builtin && !m.extinct) badges.push(`<span class="era-badge">${esc(m.era)}</span>`);

    let specs;
    if (m.builtin) {
      specs = [
        { ic: 'pin', lb: '서식지', vl: m.habitat, sb: m.habitatSub },
        { ic: 'ruler', lb: '크기', vl: m.sizeText, sb: m.sizeSub },
        { ic: 'fork', lb: '식성', vl: m.diet, sb: m.dietSub },
        { ic: 'clock', lb: '시대', vl: m.era, sb: m.eraSub }
      ];
    } else {
      const sp = m.specs || {};
      specs = [
        { ic: 'pin', lb: '서식지', vl: (sp.habitat && sp.habitat.vl) || '원문 참고', sb: (sp.habitat && sp.habitat.sb) || '' },
        { ic: 'ruler', lb: '크기', vl: (sp.size && sp.size.vl) || '정보 없음', sb: (sp.size && sp.size.sb) || '' },
        { ic: 'fork', lb: '식성', vl: (sp.diet && sp.diet.vl) || '원문 참고', sb: (sp.diet && sp.diet.sb) || '' },
        { ic: 'clock', lb: '시대', vl: (sp.era && sp.era.vl) || m.era, sb: (sp.era && sp.era.sb) || '' }
      ];
    }
    const specHTML = specs.map((s) => `<div class="spec"><span class="ic">${ICONS[s.ic]}</span><div><div class="lb">${s.lb}</div><div class="vl">${esc(s.vl)}</div>${s.sb ? `<div class="sb">${esc(s.sb)}</div>` : ''}</div></div>`).join('');

    const introHTML = m.builtin ? m.intro : esc(m.summary || '소개 글을 불러오지 못했어요. 아래 출처에서 원문을 확인해 보세요.');
    const notes = (m.notes || []).slice(0, 3);
    const notesHTML = notes.length ? notes.map((n) => `<li>${esc(n)}</li>`).join('') : '<li>관찰 노트는 원문에서 더 확인해 볼 수 있어요.</li>';

    const taxHTML = (m.tax || []).length
      ? `<div class="taxonomy"><div class="sec-h">분류 체계 <span>TAXONOMY</span></div><ol class="tax-list">${m.tax.map((t) => `<li><span class="rk">${esc(t.rk)}</span><span class="tn">${esc(t.tn)}</span></li>`).join('')}</ol></div>`
      : '';

    let sourcesHTML = '';
    if (m.builtin) {
      const cr = m.credit;
      const photoBadge = cr && cr.src === 'iNaturalist' ? `<span class="sbadge"><span class="ico in">iN</span>iNaturalist 사진</span>` : `<span class="sbadge"><span class="ico wc">WC</span>위키미디어 공용</span>`;
      sourcesHTML = `<div class="sources"><div class="sec-h">출처 <span>SOURCES</span></div>
        <div class="sbadges">
          <span class="sbadge"><span class="ico bd">BD</span>내장 도감</span>
          ${photoBadge}
          <span class="sbadge"><span class="ico w">W</span>위키백과</span>
          <span class="sbadge"><span class="ico in">iN</span>iNaturalist</span>
          <span class="sbadge"><span class="ico pb">PB</span>PBDB</span>
        </div>
        <div class="credit-line">사진: ${esc(cr ? [cr.src, cr.artist, cr.license].filter(Boolean).join(' · ') : '위키미디어 공용')} · 분류·생태 자료 참고: 위키백과 · iNaturalist · PBDB</div></div>`;
    } else {
      const badgeMap = { kw: ['kw', ''], in: ['in', ''], pb: ['pb', ''], en: ['w', ''], w: ['w', ''], wc: ['wc', ''] };
      const list = (m.sourceList || []).slice();
      const photoSrc = m.img && m.img.indexOf('inaturalist') >= 0 ? 'iNaturalist' : (m.img && m.img.indexOf('wikimedia') >= 0 ? '위키미디어 공용' : '');
      if (photoSrc && !list.some((s) => s.label.indexOf(photoSrc) >= 0)) list.push({ id: 'wc', label: photoSrc + ' 사진', ico: 'wc', url: '' });
      const badgesHtml = list.map((s) => {
        const bm = badgeMap[s.ico] || ['bd', s.label];
        const inner = `<span class="ico ${bm[0]}">${bm[0] === 'kw' ? 'K' : bm[0] === 'pb' ? 'PB' : bm[0] === 'in' ? 'iN' : bm[0] === 'wc' ? 'WC' : 'W'}</span>${esc(s.label)}`;
        return s.url ? `<a class="sbadge" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${inner}</a>` : `<span class="sbadge">${inner}</span>`;
      }).join('');
      sourcesHTML = `<div class="sources"><div class="sec-h">출처 <span>SOURCES</span></div><div class="sbadges"><span class="sbadge"><span class="ico bd">BD</span>실시간 백과</span>${badgesHtml}</div>
        <div class="credit-line">${m.credit ? '사진: ' + esc(m.credit) + ' · ' : ''}실시간으로 불러온 정보라 원문과 번역이 조금 다를 수 있어요.</div></div>`;
    }

    let liveNote = '';
    if (m.live) {
      const aliasNote = m.alias ? `<b>‘${esc(m.alias)}’</b>로 검색해서 <b>${esc(m.name)}</b> 문서를 찾았어요. ` : '';
      const srcLink = m.wikiUrl ? ` <a href="${esc(m.wikiUrl)}" target="_blank" rel="noopener noreferrer" style="color:#cfeaf5;text-decoration:underline">원문 보기</a>` : '';
      if (m.translation === 'offline') {
        liveNote = `<div class="live-note"><b>오프라인 상태예요.</b> ${aliasNote}인터넷이 연결되면 설명과 크기 정보를 더 불러와요.${srcLink}</div>`;
      } else if (m.translation === 'fallback') {
        liveNote = `<div class="live-note"><b>번역 연결이 잠시 끊겼어요.</b> ${aliasNote}영어 원문과 함께 내장 생물학 용어 풀이를 보여 드려요.${srcLink}</div>`;
      } else {
        const cachedNote = m.cached ? ' 저장해 둔 백과 카드를 바로 보여 드려요.' : '';
        liveNote = `<div class="live-note"><b>실시간 백과</b>에서 불러온 정보예요. ${aliasNote}원문을 아이 눈높이로 풀어 보여 주며, 사람이 다듬은 내장 도감과는 문장이 조금 다를 수 있어요.${cachedNote}${srcLink}</div>`;
      }
    }

    const heroImg = m.img
      ? `<img src="${esc(m.img)}" alt="${esc(m.name)}" onerror="this.style.display='none';document.getElementById('heroPh').hidden=false">`
      : '';
    const heroPh = `<div class="ph-img" id="heroPh" ${m.img ? 'hidden' : ''} style="position:absolute;inset:0"><span class="em" style="font-size:72px">${m.live ? '🔎' : cm.emoji}</span><span class="tx" style="font-size:13px">${esc(m.name)} · 사진 준비 중</span></div>`;

    const noTag = m.builtin ? `NO. ${m.no}` : '실시간 도감';
    const sciMain = m.sci || (m.live ? (m.enName || '') : '');
    const sciExtra = [m.author ? '· ' + m.author : '', (m.sci && m.enName) ? '· ' + m.enName : ''].filter(Boolean).join(' ');
    const sciLine = `<div class="sci">${esc(sciMain)}${sciExtra ? ` <span>${esc(sciExtra)}</span>` : ''}</div>`;
    const obsText = m.builtin ? `야생 관찰 · ${m.habitat}` : `실시간 백과 · ${m.obs ? '관찰 기록 ' + Number(m.obs).toLocaleString('ko-KR') + '건' : (m.grp || '생물')}`;
    const catChipText = (!m.grp || m.grp === cm.ko) ? cm.ko : `${cm.ko} · ${m.grp}`;

    /* 관련 생물 */
    let simList = [], nextList = [];
    if (m.builtin) {
      const s = byId.get(m.id);
      simList = (s.sim || []).map((id) => byId.get(id)).filter(Boolean);
      const simIds = new Set([m.id].concat(s.sim || []));
      nextList = SPECIES.filter((x) => x.cat === s.cat && !simIds.has(x.id)).sort((a, b) => (b.pop || 0) - (a.pop || 0)).slice(0, 4);
    } else {
      const cat = m.cat || 'animal';
      const pool = SPECIES.filter((x) => x.cat === cat).sort((a, b) => (b.pop || 0) - (a.pop || 0));
      simList = pool.slice(0, 3);
      nextList = pool.slice(3, 7);
    }
    const moreHTML = `${simList.length ? `<div class="more"><div class="more-h"><div class="t">비슷한 생물 <span>SIMILAR SPECIES</span></div><button class="all" type="button" data-tab="${m.cat}">같은 분류 전체 보기 ${ICONS.arrow}</button></div><div class="mini-grid">${simList.map((x) => cardHTML(builtinModel(x), { compact: true })).join('')}</div></div>` : ''}
      ${nextList.length ? `<div class="more"><div class="more-h"><div class="t">이어서 탐험할 생물 <span>MORE TO EXPLORE</span></div><button class="all" type="button" data-home>전체 보기 ${ICONS.arrow}</button></div><div class="mini-grid">${nextList.map((x) => cardHTML(builtinModel(x), { compact: true })).join('')}</div></div>` : ''}`;

    VIEW.innerHTML = `<section class="detail-view">
      <div class="detail-grid">
        <aside class="hero-col">
          <div class="hero">
            ${heroImg}${heroPh}
            <div class="shade"></div>
            <span class="br tl"></span><span class="br tr"></span><span class="br bl"></span><span class="br brr"></span>
            <div class="top">
              <span class="obs${m.live ? ' live' : ''}"><i></i><span>${esc(obsText)}</span></span>
              <span class="cat-chip">${cm.emoji} ${esc(catChipText)}</span>
            </div>
            <div class="bot">
              <div>
                <div class="eyebrow">${esc((m.enName || m.sci || m.name || '').toUpperCase())}</div>
                <h1>${esc(m.name)}${m.sci && m.sci !== m.name ? ` <em>${esc(m.sci)}</em>` : ''}</h1>
                <div class="cls">${esc(clsLine || (m.tax[0] ? m.tax[0].tn : ''))}</div>
              </div>
              <button class="save${saved ? ' on' : ''}" type="button" ${starAttr} aria-label="${saved ? '내 도감에서 빼기' : '내 도감에 담기'}" title="${saved ? '내 도감에 담김' : '내 도감에 담기'}">${saved ? ICONS.bookmarkFill : ICONS.bookmark}</button>
            </div>
          </div>
        </aside>
        <section class="detail">
          <div class="d-head">
            <button class="back-btn" type="button" data-home>${ICONS.back} 탐험 목록</button>
            <div class="badges">${badges.join('')}</div>
          </div>
          <div class="d-title">
            <h2>${esc(m.name)} <span class="no">${esc(noTag)}</span></h2>
            ${sciLine}
          </div>
          <p class="intro">${introHTML}</p>
          ${liveNote}
          <div class="specs">${specHTML}</div>
          <div class="notes">
            <div class="notes-h">관찰 노트 <span>FIELD NOTES</span></div>
            <ul>${notesHTML}</ul>
          </div>
          ${sizeBarHTML(m)}
          ${taxHTML}
          ${sourcesHTML}
          <div class="d-actions">
            <button class="btn pri${saved ? ' on' : ''}" type="button" ${starAttr}>${saved ? ICONS.starFill : ICONS.star} ${saved ? '내 도감에 담김' : '내 도감에 담기'}</button>
            <button class="btn gh" type="button" data-home>다른 생물 보기 ${ICONS.arrow}</button>
          </div>
        </section>
      </div>
      ${moreHTML}
    </section>`;
  }

  function renderLiveLoading(cand) {
    const cm = catMeta(cand.cat);
    VIEW.innerHTML = `<section class="detail-view">
      <div class="detail-grid">
        <aside class="hero-col">
          <div class="hero">
            ${cand.img ? `<img src="${esc(cand.img)}" alt="${esc(cand.name)}">` : ''}
            <div class="ph-img" ${cand.img ? 'hidden' : ''} style="position:absolute;inset:0"><span class="em" style="font-size:72px">🔎</span></div>
            <div class="shade"></div>
            <span class="br tl"></span><span class="br tr"></span><span class="br bl"></span><span class="br brr"></span>
            <div class="top"><span class="obs live"><i></i><span>실시간 백과 · 정보를 불러오는 중</span></span><span class="cat-chip">${cm.emoji} ${esc((cand.grp && cand.grp !== cm.ko) ? cm.ko + ' · ' + cand.grp : cm.ko)}</span></div>
            <div class="bot"><div><div class="eyebrow">${esc((cand.enName || cand.sci || cand.name || '').toUpperCase())}</div><h1>${esc(cand.name)}${cand.sci ? ` <em>${esc(cand.sci)}</em>` : ''}</h1><div class="cls">${esc(cm.ko)} · ${esc(cand.grp || '')}</div></div></div>
          </div>
        </aside>
        <section class="detail">
          <div class="d-head"><button class="back-btn" type="button" data-home>${ICONS.back} 탐험 목록</button><div class="badges"><span class="era-badge">실시간 도감</span></div></div>
          <div class="d-title"><h2>${esc(cand.name)} <span class="no">실시간 도감</span></h2><div class="sci">${esc(cand.sci || '')}</div></div>
          <div class="live-status" style="margin-top:12px"><span class="spinner"></span><span>위키백과·iNaturalist·PBDB에서 상세 정보를 가져와 한국어로 정리하고 있어요…</span></div>
          <p class="intro">${esc(cand.desc || '잠시만 기다려 주세요. 사진·분류·소개 글을 불러오는 중이에요.')}</p>
        </section>
      </div>
    </section>`;
  }

  /* ───── 내 도감 담기/빼기 ───── */
  function toggleBuiltin(id) {
    if (!byId.has(id)) return;
    const i = dex.builtin.indexOf(id);
    const s = byId.get(id);
    if (i >= 0) { dex.builtin.splice(i, 1); toast(`${s.ko}을(를) 내 도감에서 뺐어요`); }
    else { dex.builtin.push(id); toast(`⭐ ${s.ko}을(를) 내 도감에 담았어요`); }
    saveDex(); rerenderKeepScroll();
  }
  function toggleLive(key) {
    let model = null;
    if (state.live && state.live.key === key && !state.live.loading) model = state.live;
    if (!model) model = (dex.live || []).find((x) => x.key === key);
    if (!model) return;
    const i = dex.live.findIndex((x) => x.key === key);
    if (i >= 0) { dex.live.splice(i, 1); toast(`${model.name}을(를) 내 도감에서 뺐어요`); }
    else {
      const snap = Object.assign({}, model); delete snap.loading;
      dex.live.push(snap); toast(`⭐ ${model.name}을(를) 내 도감에 담았어요`);
    }
    saveDex(); rerenderKeepScroll();
  }
  function rerenderKeepScroll() {
    const y = window.scrollY || 0;
    renderApp(false);
    requestAnimationFrame(() => window.scrollTo(0, y));
  }

  /* ───── 내비게이션 ───── */
  function goHome(tab) {
    state.view = 'home'; state.tab = tab || 'all'; state.id = null; state.live = null; state.liveResults = null; state.liveStatus = 'idle'; state.searchNonce++; state.liveNonce++;
    INPUT.value = ''; CLEAR.hidden = true;
    saveState(); renderApp(); scrollTop();
  }
  function setTab(tab) {
    if (tab === 'my') { state.view = 'home'; state.tab = 'my'; state.id = null; state.live = null; state.liveResults = null; state.searchNonce++; state.liveNonce++; }
    else { state.view = 'home'; state.tab = ['all', 'animal', 'insect', 'dino'].indexOf(tab) >= 0 ? tab : 'all'; state.id = null; state.live = null; state.liveResults = null; state.searchNonce++; state.liveNonce++; }
    saveState(); renderApp(); scrollTop();
  }
  function openBuiltin(id) {
    if (!byId.has(id)) return;
    state.view = 'detail'; state.id = id; state.live = null; state.liveResults = null; state.liveStatus = 'idle'; state.searchNonce++; state.liveNonce++;
    INPUT.value = ''; CLEAR.hidden = true;
    saveState(); renderApp(); scrollTop();
  }
  async function openLiveByKey(key) {
    // 검색 결과 후보 또는 저장된 내 도감 실시간 항목
    const fromResults = (state.liveResults || []).find((c) => c.key === key);
    const stored = (dex.live || []).find((x) => x.key === key);
    if (!fromResults && stored) {
      state.view = 'detail'; state.id = null; state.live = stored; state.searchNonce++;
      saveState(); renderApp(); scrollTop(); return;
    }
    const cand = fromResults || stored;
    if (!cand) return;
    state.view = 'detail'; state.id = null; state.live = Object.assign({}, cand, { live: true, loading: true });
    state.searchNonce++;
    saveState(); renderApp(); scrollTop();
    const nonce = ++state.loadNonce;
    try {
      const detail = await L.buildLiveDetail(cand);
      if (nonce !== state.loadNonce) return;
      state.live = liveToModel(detail);
    } catch (e) {
      if (nonce !== state.loadNonce) return;
      state.live = liveToModel(Object.assign({}, cand, {
        summary: cand.desc || cand.summary || (isOffline() ? '오프라인 상태예요. 인터넷이 연결되면 상세 정보를 불러올 수 있어요.' : '상세 정보를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.'),
        translation: isOffline() ? 'offline' : 'fallback'
      }));
    }
    saveState(); renderApp();
  }

  async function startLiveSearch(query, force) {
    const q = String(query || state.query || '').trim();
    if (!q || !L) return;
    const nonce = ++state.liveNonce;
    state.liveStatus = 'loading'; state.liveResults = null; state.liveMeta = null;
    if (state.view === 'search' && state.query === q) renderSearch();
    try {
      const live = await L.searchLive(q, (cands, meta) => {
        if (nonce !== state.liveNonce || state.view !== 'search' || state.query !== q) return;
        state.liveResults = Array.isArray(cands) ? cands : [];
        if (meta) {
          state.liveMeta = Object.assign({}, state.liveMeta || {}, meta);
          if (meta.done) state.liveStatus = meta.offline ? 'offline' : 'done';
          else state.liveStatus = 'partial';
        }
        renderSearch();
      }, force ? { force: true } : undefined);
      if (nonce !== state.liveNonce || state.view !== 'search' || state.query !== q) return;
      if (state.liveStatus === 'loading' || state.liveStatus === 'partial') {
        state.liveResults = Array.isArray(live) ? live : (state.liveResults || []);
        state.liveStatus = isOffline() ? 'offline' : 'done';
        renderSearch();
      }
    } catch (e) {
      if (nonce !== state.liveNonce || state.view !== 'search' || state.query !== q) return;
      state.liveResults = state.liveResults || [];
      state.liveStatus = isOffline() ? 'offline' : 'done';
      state.liveMeta = Object.assign({}, state.liveMeta || {}, { counts: { ko: 0, inat: 0, pbdb: 0, en: 0 } });
      renderSearch();
    }
  }

  function openSearch(q) {
    const query = String(q || '').trim();
    if (!query) return;
    INPUT.value = query; CLEAR.hidden = false;
    state.searchNonce++; state.liveNonce++;
    state.view = 'search'; state.query = query; state.id = null; state.live = null;
    state.liveResults = null; state.liveMeta = null; state.liveStatus = 'idle';
    saveState(); renderApp(); scrollTop();
    // 먼저 내장 71종에서 찾는다. 없거나 이름이 정확히 같지 않으면 바로 실시간 백과로 이어서 찾는다.
    // (내장 71종에서 오타·유사 이름으로 찾은 경우는 그 결과를 보여 주고 실시간은 ‘백과에서 더 찾기’로 이어 간다)
    const res = localSearchDetailed(query);
    const local = res.list;
    const ql = query.toLowerCase();
    const exactLocal = local.some((s) => s.ko.toLowerCase() === ql || s.en.toLowerCase() === ql || s.sci.toLowerCase() === ql);
    if (!(res.fuzzy && local.length) && (!local.length || !exactLocal)) startLiveSearch(query, false);
  }

  function renderApp(resetScroll) {
    updateDexBadge();
    // 탭 활성 표시
    document.querySelectorAll('.tab').forEach((b) => {
      const t = b.getAttribute('data-tab');
      b.classList.toggle('on', state.view === 'home' && state.tab === t);
    });
    if (state.view === 'detail') renderDetail();
    else if (state.view === 'search') renderSearch();
    else renderHome();
    if (resetScroll === true) scrollTop();
  }

  /* ───── 이벤트 ───── */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const starB = t.closest('[data-star-builtin]');
    if (starB) { e.preventDefault(); e.stopPropagation(); toggleBuiltin(starB.getAttribute('data-star-builtin')); return; }
    const starL = t.closest('[data-star-live]');
    if (starL) { e.preventDefault(); e.stopPropagation(); toggleLive(starL.getAttribute('data-star-live')); return; }
    const openB = t.closest('[data-open-builtin]');
    if (openB) { openBuiltin(openB.getAttribute('data-open-builtin')); return; }
    const openD = t.closest('[data-open-dex]');
    if (openD) { openLiveByKey(openD.getAttribute('data-open-dex')); return; }
    const openL = t.closest('[data-open-live]');
    if (openL) { openLiveByKey(openL.getAttribute('data-open-live')); return; }
    const tabB = t.closest('[data-tab]');
    if (tabB) { setTab(tabB.getAttribute('data-tab')); return; }
    const ex = t.closest('[data-search-example]');
    if (ex) { openSearch(ex.getAttribute('data-search-example')); return; }
    const liveBtn = t.closest('[data-live-search]');
    if (liveBtn) { startLiveSearch(state.query, true); return; }
    const home = t.closest('[data-home]');
    if (home) { goHome(state.tab === 'my' ? 'all' : state.tab); return; }
    const brand = t.closest('#brandHome');
    if (brand) { goHome('all'); return; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest && e.target.closest('.card[tabindex]');
    if (card && e.target === card) { e.preventDefault(); card.click(); }
  });

  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = INPUT.value.trim();
    if (!q) { INPUT.focus(); return; }
    INPUT.blur();
    openSearch(q);
  });
  INPUT.addEventListener('input', () => { CLEAR.hidden = !INPUT.value; });
  CLEAR.addEventListener('click', () => {
    INPUT.value = ''; CLEAR.hidden = true; INPUT.focus();
    if (state.view === 'search') goHome('all');
  });

  /* ───── 시작 ───── */
  function init() {
    document.getElementById('totalCount').textContent = String(SPECIES.length);
    updateDexBadge();
    restoreState();
    if (state.view === 'search' && state.query) {
      // 새로고침으로 검색 화면 복원 시 다시 실시간 조회
      INPUT.value = state.query; CLEAR.hidden = false;
      renderApp();
      openSearch(state.query);
    } else {
      if (state.view === 'detail' && state.live) {
        // 실시간 상세 복원: 저장된 모델 그대로 표시
        state.live = liveToModel(state.live);
      }
      renderApp();
      if (state.view !== 'home') scrollTop();
    }
  }
  // 온라인/오프라인 전환 시 안내 갱신
  window.addEventListener('offline', () => {
    if (state.view === 'home') renderApp();
    else if (state.view === 'search' && state.liveStatus === 'idle') renderSearch();
  });
  window.addEventListener('online', () => {
    if (state.view === 'home') renderApp();
    else if (state.view === 'search' && state.liveStatus === 'offline') renderSearch();
  });
  // service worker 등록
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }
  init();
})();
