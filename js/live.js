/* 탐험도감 · 실시간 다중 소스 검색 + 한국어 번역 + 생물 상세 조립
   소스: 한국어 위키백과 Action API · iNaturalist Taxa API · Paleobiology Database(PBDB) · 영어 위키백과 REST
   번역: 내장 생물학·분류학 한국어 사전 + MyMemory 무료 번역(키 불필요), 실패 시 원문 + 용어 요약 */
(function () {
  'use strict';

  /* ───── 내장 생물학 · 분류학 · 지질시대 한국어 사전 ───── */
  const GLOSSARY = {
    // 분류 계급 · 문 · 강
    'Animalia': '동물계', 'Chordata': '척삭동물문', 'Arthropoda': '절지동물문', 'Mollusca': '연체동물문',
    'Mammalia': '포유강', 'Aves': '조강', 'Reptilia': '파충강', 'Amphibia': '양서강', 'Insecta': '곤충강',
    'Arachnida': '거미강', 'Actinopterygii': '조기강', 'Chondrichthyes': '연골어강', 'Malacostraca': '연갑강',
    'Gastropoda': '복족강', 'Bivalvia': '이매패강', 'Clitellata': '환형동물강',
    // 목
    'Carnivora': '식육목', 'Primates': '영장목', 'Rodentia': '설치목', 'Artiodactyla': '우제목', 'Cetacea': '고래하목',
    'Proboscidea': '장비목', 'Perissodactyla': '말목', 'Diprotodontia': '쌍절치목', 'Chiroptera': '박쥐목',
    'Coleoptera': '딱정벌레목', 'Lepidoptera': '나비목', 'Hymenoptera': '벌목', 'Diptera': '파리목', 'Hemiptera': '노린재목',
    'Odonata': '잠자리목', 'Mantodea': '사마귀목', 'Orthoptera': '메뚜기목', 'Blattodea': '바퀴목', 'Araneae': '거미목',
    'Scorpiones': '전갈목', 'Squamata': '뱀목', 'Testudines': '거북목', 'Accipitriformes': '수리목', 'Strigiformes': '올빼미목',
    'Sphenisciformes': '펭귄목', 'Lamniformes': '악상어목', 'Myliobatiformes': '매가오리목', 'Pterosauria': '익룡목',
    'Plesiosauria': '수장룡목', 'Saurischia': '용반목', 'Ornithischia': '조반목', 'Theropoda': '수각류', 'Sauropoda': '용각류',
    'Dinosauria': '공룡류', 'Sauropodomorpha': '용각형류', 'Maniraptora': '테리노사우루스류', 'Mosasauridae': '모사사우루스과',
    'Ceratopsia': '각룡류', 'Ankylosauria': '곡룡류', 'Ornithopoda': '조각류', 'Hadrosauridae': '하드로사우루스과',
    'Tyrannosauridae': '티라노사우루스과', 'Ceratopsidae': '케라톱스과', 'Spinosauridae': '스피노사우루스과',
    'Stegosauridae': '스테고사우루스과', 'Ankylosauridae': '안킬로사우루스과', 'Brachiosauridae': '브라키오사우루스과',
    'Diplodocidae': '디플로도쿠스과', 'Dromaeosauridae': '드로마에오사우루스과', 'Allosauridae': '알로사우루스과',
    'Abelisauridae': '아벨리사우루스과', 'Carcharodontosauridae': '카르카로돈토사우루스과', 'Therizinosauridae': '테리지노사우루스과',
    'Protoceratopsidae': '프로토케라톱스과', 'Dilophosauridae': '딜로포사우루스과', 'Plesiosauridae': '플레시오사우루스과',
    'Mosasauridae': '모사사우루스과', 'Pteranodontidae': '프테라노돈과', 'Archaeopterygidae': '시조새과',
    'Felidae': '고양이과', 'Canidae': '개과', 'Ursidae': '곰과', 'Hominidae': '사람과', 'Mustelidae': '족제비과',
    'Elephantidae': '코끼리과', 'Giraffidae': '기린과', 'Hippopotamidae': '하마과', 'Rhinocerotidae': '코뿔소과',
    'Phascolarctidae': '코알라과', 'Macropodidae': '캥거루과', 'Balaenopteridae': '수염고래과', 'Delphinidae': '참돌고래과',
    'Monodontidae': '외뿔고래과', 'Phocidae': '물범과', 'Lamnidae': '악상어과', 'Rhincodontidae': '고래상어과',
    'Mobulidae': '쥐가오리과', 'Cheloniidae': '바다거북과', 'Spheniscidae': '펭귄과', 'Accipitridae': '수리과',
    'Strigidae': '올빼미과', 'Scarabaeidae': '풍뎅이과', 'Lucanidae': '사슴벌렛과', 'Nymphalidae': '네발나비과',
    'Papilionidae': '호랑나비과', 'Pieridae': '흰나비과', 'Coccinellidae': '무당벌렛과', 'Mantidae': '사마귀과',
    'Libellulidae': '잠자리과', 'Lampyridae': '반딧불이과', 'Formicidae': '개미과', 'Cicadidae': '매밋과',
    'Gryllidae': '귀뚜라미과', 'Acrididae': '메뚜기과', 'Belostomatidae': '물장군과', 'Nephilidae': '무당거미과',
    'Scorpionidae': '전갈과', 'Theraphosidae': '짐승거미과', 'Apidae': '꿀벌과', 'Culicidae': '모깃과', 'Muscidae': '파리과',
    // 지질 시대 · 절
    'Cretaceous': '백악기', 'Jurassic': '쥐라기', 'Triassic': '삼첩기', 'Permian': '페름기', 'Carboniferous': '석탄기',
    'Devonian': '데본기', 'Silurian': '실루리아기', 'Ordovician': '오르도비스기', 'Cambrian': '캄브리아기',
    'Paleogene': '고제3기', 'Neogene': '신제3기', 'Quaternary': '제4기', 'Paleocene': '팔레오세', 'Eocene': '에오세',
    'Oligocene': '올리고세', 'Miocene': '마이오세', 'Pliocene': '플라이오세', 'Pleistocene': '플라이스토세', 'Holocene': '홀로세',
    'Late Cretaceous': '백악기 후기', 'Early Cretaceous': '백악기 전기', 'Late Jurassic': '쥐라기 후기',
    'Middle Jurassic': '쥐라기 중기', 'Early Jurassic': '쥐라기 전기', 'Late Triassic': '삼첩기 후기', 'Early Triassic': '삼첩기 전기',
    'Cenomanian': '세노마눔절', 'Turonian': '투론절', 'Coniacian': '코니악절', 'Santonian': '산토눔절', 'Campanian': '캄파눔절',
    'Maastrichtian': '마스트리흐트절', 'Aptian': '압트절', 'Albian': '알브절', 'Barremian': '바렘절', 'Hauterivian': '오트리브절',
    'Valanginian': '발랑쟁절', 'Berriasian': '베리아스절', 'Kimmeridgian': '키메리지절', 'Tithonian': '티토절',
    'Oxfordian': '옥스퍼드절', 'Callovian': '칼로비절', 'Bathonian': '바톤절', 'Bajocian': '바조시절', 'Aalenian': '알렌절',
    'Toarcian': '토아르스절', 'Pliensbachian': '플리엔스바흐절', 'Sinemurian': '시네무르절', 'Hettangian': '헤탕절',
    'Norian': '노리절', 'Carnian': '카르니절', 'Rhaetian': '레티안절', 'Ladinian': '라디니아절', 'Anisian': '아니시아절',
    // 생태 · 생물 용어
    'carnivorous': '육식성', 'herbivorous': '초식성', 'omnivorous': '잡식성', 'carnivore': '육식동물', 'herbivore': '초식동물',
    'omnivore': '잡식동물', 'predator': '포식자', 'prey': '먹이', 'habitat': '서식지', 'species': '종', 'subspecies': '아종',
    'genus': '속', 'family': '과', 'order': '목', 'class': '강', 'phylum': '문', 'kingdom': '계', 'taxonomy': '분류',
    'extinct': '멸종', 'endangered': '멸종위기', 'vulnerable': '취약', 'nocturnal': '야행성', 'diurnal': '주행성',
    'rainforest': '열대우림', 'rain forest': '열대우림', 'grassland': '초원', 'savanna': '사바나', 'savannah': '사바나',
    'desert': '사막', 'forest': '숲', 'woodland': '삼림', 'ocean': '바다', 'sea': '바다', 'freshwater': '민물',
    'river': '강', 'lake': '호수', 'wetland': '습지', 'mountain': '산', 'mountains': '산악', 'arctic': '북극',
    'Antarctica': '남극', 'coast': '해안', 'coastal': '연안', 'island': '섬', 'islands': '섬', 'reef': '산호초',
    'wingspan': '날개폭', 'length': '몸길이', 'weight': '몸무게', 'height': '키', 'meters': '미터', 'metres': '미터',
    'centimeters': '센티미터', 'centimetres': '센티미터', 'millimeters': '밀리미터', 'kilograms': '킬로그램',
    'tonnes': '톤', 'tons': '톤', 'females': '암컷', 'males': '수컷', 'adult': '성체', 'adults': '성체', 'juvenile': '새끼',
    'larvae': '애벌레', 'larva': '애벌레', 'pupa': '번데기', 'nectar': '꿀', 'pollen': '꽃가루', 'venom': '독', 'venomous': '독이 있는',
    'bamboo': '대나무', 'fish': '물고기', 'fishes': '물고기', 'insects': '곤충', 'insect': '곤충', 'seeds': '씨앗',
    'fruits': '열매', 'fruit': '열매', 'leaves': '잎', 'leaf': '잎', 'meat': '고기', 'carrion': '썩은 고기',
    'mollusks': '연체동물', 'molluscs': '연체동물', 'crustaceans': '갑각류', 'plankton': '플랑크톤', 'krill': '크릴',
    'squid': '오징어', 'seals': '물범', 'seal': '물범', 'whales': '고래', 'whale': '고래', 'shark': '상어', 'sharks': '상어',
    'turtle': '거북', 'turtles': '거북', 'bird': '새', 'birds': '새', 'nest': '둥지', 'nests': '둥지', 'eggs': '알', 'egg': '알',
    'fossil': '화석', 'fossils': '화석', 'skeleton': '골격', 'skull': '두개골', 'bipedal': '두 발로 걷는',
    'quadrupedal': '네 발로 걷는', 'feathers': '깃털', 'feathered': '깃털이 있는', 'claws': '발톱', 'claw': '발톱',
    'teeth': '이빨', 'tooth': '이빨', 'horns': '뿔', 'horn': '뿔', 'armor': '갑옷', 'beak': '부리', 'tail': '꼬리',
    'wings': '날개', 'wing': '날개', 'migration': '이동', 'migrate': '이동하다', 'hibernate': '겨울잠', 'hibernation': '겨울잠',
    'colony': '무리', 'colonies': '무리', 'herd': '무리', 'pack': '무리', 'solitary': '단독 생활', 'poisonous': '독성이 있는',
    'proteins': '단백질', 'bacteria': '세균', 'DNA': 'DNA', 'evolution': '진화', 'ancestors': '조상', 'relatives': '친척',
    'mammal': '포유류', 'mammals': '포유류', 'reptile': '파충류', 'reptiles': '파충류', 'amphibian': '양서류', 'amphibians': '양서류',
    'dinosaur': '공룡', 'dinosaurs': '공룡', 'pterosaur': '익룡', 'pterosaurs': '익룡', 'marine': '해양의', 'terrestrial': '육상의',
    'arboreal': '나무 위에 사는', 'burrow': '굴', 'bark': '나무껍질', 'sap': '수액', 'moss': '이끼', 'algae': '조류',
    'seaweed': '해조류', 'seagrass': '해초', 'coral': '산호', 'jellyfish': '해파리', 'octopus': '문어', 'crab': '게',
    'crabs': '게', 'frog': '개구리', 'frogs': '개구리', 'snake': '뱀', 'snakes': '뱀', 'lizard': '도마뱀', 'lizards': '도마뱀',
    'rodents': '설치류', 'rodent': '설치류', 'rabbits': '토끼', 'rabbit': '토끼', 'deer': '사슴', 'antelope': '영양',
    'gazelle': '가젤', 'buffalo': '물소', 'zebra': '얼룩말', 'wildebeest': '누', 'bear': '곰', 'bears': '곰', 'wolf': '늑대',
    'wolves': '늑대', 'fox': '여우', 'foxes': '여우', 'cat': '고양이', 'cats': '고양이', 'dog': '개', 'dogs': '개',
    'monkey': '원숭이', 'monkeys': '원숭이', 'ape': '유인원', 'apes': '유인원', 'elephant': '코끼리', 'elephants': '코끼리'
  };

  /* PBDB 절 이름 → (한국어 절, 시대) */
  const STAGES = {
    Barremian: ['바렘절', '백악기 전기'], Aptian: ['압트절', '백악기 전기'], Albian: ['알브절', '백악기 전기'],
    Cenomanian: ['세노마눔절', '백악기 후기'], Turonian: ['투론절', '백악기 후기'], Coniacian: ['코니악절', '백악기 후기'],
    Santonian: ['산토눔절', '백악기 후기'], Campanian: ['캄파눔절', '백악기 후기'], Maastrichtian: ['마스트리흐트절', '백악기 후기'],
    Valanginian: ['발랑쟁절', '백악기 전기'], Hauterivian: ['오트리브절', '백악기 전기'], Berriasian: ['베리아스절', '백악기 전기'],
    Kimmeridgian: ['키메리지절', '쥐라기 후기'], Tithonian: ['티토절', '쥐라기 후기'], Oxfordian: ['옥스퍼드절', '쥐라기 후기'],
    Callovian: ['칼로비절', '쥐라기 중기'], Bathonian: ['바톤절', '쥐라기 중기'], Bajocian: ['바조시절', '쥐라기 중기'],
    Aalenian: ['알렌절', '쥐라기 중기'], Toarcian: ['토아르스절', '쥐라기 전기'], Pliensbachian: ['플리엔스바흐절', '쥐라기 전기'],
    Sinemurian: ['시네무르절', '쥐라기 전기'], Hettangian: ['헤탕절', '쥐라기 전기'],
    Norian: ['노리절', '삼첩기 후기'], Carnian: ['카르니절', '삼첩기 후기'], Rhaetian: ['레티안절', '삼첩기 후기'],
    Ladinian: ['라디니아절', '삼첩기 중기'], Anisian: ['아니시아절', '삼첩기 중기'], Olenekian: ['올레네크절', '삼첩기 전기'],
    Induan: ['인도우절', '삼첩기 전기'], Changhsingian: ['창싱절', '페름기 후기'], Wuchiapingian: ['우차핑절', '페름기 후기'],
    Capitanian: ['카피탄절', '페름기 중기'], Wordian: ['워디안절', '페름기 중기'], Roadian: ['로디안절', '페름기 중기'],
    Kungurian: ['쿵구르절', '페름기 전기'], Artinskian: ['아르틴스크절', '페름기 전기'], Sakmarian: ['삭마르절', '페름기 전기'],
    Asselian: ['아셀절', '페름기 전기'], Paleocene: ['팔레오세', '고제3기'], Eocene: ['에오세', '고제3기'], Oligocene: ['올리고세', '고제3기'],
    Miocene: ['마이오세', '신제3기'], Pliocene: ['플라이오세', '신제3기'], Pleistocene: ['플라이스토세', '제4기'],
    Holocene: ['홀로세', '제4기'], Recent: ['현세', '제4기'], Gelasian: ['젤라스절', '제4기'], Calabrian: ['칼라브리아절', '제4기']
  };

  const ICONIC = {
    Mammalia: ['animal', '포유류'], Aves: ['animal', '조강'], Reptilia: ['animal', '파충강'], Amphibia: ['animal', '양서강'],
    Actinopterygii: ['animal', '조기강'], Chondrichthyes: ['animal', '연골어강'], Mollusca: ['animal', '연체동물'],
    Animalia: ['animal', '동물'], Insecta: ['insect', '곤충'], Arachnida: ['insect', '절지동물'],
    Malacostraca: ['insect', '절지동물'], Chilopoda: ['insect', '절지동물'], Diplopoda: ['insect', '절지동물']
  };

  /* ───── 유틸 ───── */
  const KO_RE = /[가-힣]/;
  const hasKo = (s) => KO_RE.test(s || '');
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function decodeEnt(s) {
    return String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&nbsp;/g, ' ');
  }
  function stripHTML(s) {
    return decodeEnt(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  }
  function cleanExtract(s) {
    let t = stripHTML(s).replace(/\[\d+\]/g, '').replace(/\(\s*\)/g, '').replace(/\s+([.,])/g, '$1').trim();
    // 위키 문단 제목(== … ==)부터 뒤는 소개글에서 잘라 낸다
    t = t.replace(/\s*==+\s*[^=]{1,40}?\s*==+[\s\S]*$/, '').trim();
    return t;
  }
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function largePhoto(url) {
    if (!url) return '';
    return url.replace(/\/medium\.(jpe?g|png|webp)$/i, '/large.$1').replace(/\/square\.(jpe?g|png|webp)$/i, '/large.$1');
  }

  async function fetchJSON(url, timeout = 9000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally {
      clearTimeout(timer);
    }
  }
  async function fetchText(url, timeout = 9000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } finally {
      clearTimeout(timer);
    }
  }

  /* ───── 번역 캐시 + 내장 용어 치환 + MyMemory ───── */
  const TR_KEY = 'biodex_tr_v1';
  function loadTr() { try { return JSON.parse(localStorage.getItem(TR_KEY) || '{}'); } catch (e) { return {}; } }
  function saveTr(obj) {
    try {
      const keys = Object.keys(obj);
      if (keys.length > 90) { keys.sort((a, b) => (obj[a].t || 0) - (obj[b].t || 0)); keys.slice(0, keys.length - 80).forEach((k) => delete obj[k]); }
      localStorage.setItem(TR_KEY, JSON.stringify(obj));
    } catch (e) { /* 저장 공간이 없어도 번역은 계속 */ }
  }

  const GLOSSARY_KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
  const GLOSSARY_RE = new RegExp('\\b(' + GLOSSARY_KEYS.map(escRe).join('|') + ')\\b', 'gi');

  function preTranslate(text) {
    return String(text || '').replace(GLOSSARY_RE, (m) => GLOSSARY[m] || GLOSSARY[GLOSSARY_KEYS.find((k) => k.toLowerCase() === m.toLowerCase())] || m);
  }
  function glossaryTerms(text) {
    const found = [];
    const seen = new Set();
    String(text || '').replace(GLOSSARY_RE, (m) => {
      const key = GLOSSARY_KEYS.find((k) => k.toLowerCase() === m.toLowerCase()) || m;
      if (!seen.has(key) && found.length < 6) { seen.add(key); found.push(key + ' = ' + GLOSSARY[key]); }
      return m;
    });
    return found;
  }
  function splitSentences(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    return t.split(/(?<=[.!?。])\s+(?=[가-힣A-Z“"'(\[])|\s*[。]\s*/).map((s) => s.trim()).filter((s) => s.length > 3);
  }
  function chunkText(text, maxLen) {
    const sents = splitSentences(text);
    const chunks = [];
    let cur = '';
    (sents.length ? sents : [text]).forEach((s) => {
      if ((cur + ' ' + s).trim().length > maxLen && cur) { chunks.push(cur.trim()); cur = s; }
      else cur = (cur + ' ' + s).trim();
      while (cur.length > maxLen) { chunks.push(cur.slice(0, maxLen)); cur = cur.slice(maxLen); }
    });
    if (cur.trim()) chunks.push(cur.trim());
    return chunks;
  }

  async function mymemory(text) {
    const url = 'https://api.mymemory.translated.net/get?' + new URLSearchParams({ q: text, langpair: 'en|ko' });
    const d = await fetchJSON(url, 6500);
    const raw = d && d.responseData && d.responseData.translatedText;
    if (!raw) throw new Error('empty translation');
    const out = decodeEnt(String(raw)).replace(/\s+/g, ' ').trim();
    if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|PLEASE SELECT TWO DISTINCT LANGUAGES/i.test(out)) throw new Error('mymemory limit');
    const koChars = (out.match(/[가-힣]/g) || []).length;
    if (out.length > 20 && koChars / out.length < 0.12) throw new Error('not korean');
    return out;
  }

  async function translateBlock(text, opts) {
    const source = String(text || '').replace(/\s+/g, ' ').trim();
    if (!source) return { ok: true, text: '', translated: false };
    if (hasKo(source)) return { ok: true, text: source, translated: false };
    const pre = preTranslate(source);
    const chunks = chunkText(pre, 430).slice(0, 2);
    const cache = loadTr();
    const key = 'tr_' + hash(chunks.join('|')).slice(0, 12) + '_' + chunks.join('').length;
    if (cache[key] && cache[key].text && Date.now() - (cache[key].t || 0) < 1000 * 60 * 60 * 24 * 30) {
      return { ok: true, text: cache[key].text, translated: true, cached: true };
    }
    try {
      const outs = await Promise.all(chunks.map((c) => mymemory(c)));
      const joined = outs.join(' ').replace(/\s+/g, ' ').trim();
      if (!joined) throw new Error('empty');
      cache[key] = { text: joined, t: Date.now() };
      saveTr(cache);
      return { ok: true, text: joined, translated: true };
    } catch (e) {
      return { ok: false, text: source, translated: false, terms: glossaryTerms(source) };
    }
  }

  /* ───── 소스별 검색 ───── */
  const ALLOWED_ICONIC = new Set(Object.keys(ICONIC));

  async function koWikiSearch(q, limit = 6) {
    const params = new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: q,
      gsrlimit: String(limit), gsrnamespace: '0', prop: 'extracts|pageimages|info', exintro: '1', explaintext: '1',
      exsentences: '3', piprop: 'thumbnail', pithumbsize: '960', inprop: 'url'
    });
    const d = await fetchJSON('https://ko.wikipedia.org/w/api.php?' + params.toString(), 9000);
    const pages = (d && d.query && d.query.pages) || [];
    return pages.slice().sort((a, b) => (a.index || 99) - (b.index || 99)).map((p) => {
      const extract = cleanExtract(p.extract || '');
      return { title: p.title, extract, thumb: (p.thumbnail && p.thumbnail.source) || '', url: p.fullurl || ('https://ko.wikipedia.org/wiki/' + encodeURIComponent(p.title)), sci: extractSci(extract), enName: extractEnName(extract) };
    });
  }

  function extractSci(text) {
    if (!text) return '';
    let m = text.match(/학명\s*[:：]?\s*([A-Z][a-z]+(?:\s+[a-z]+){0,2})/);
    if (m) return m[1].trim();
    m = text.match(/\(\s*([A-Z][a-z]+ [a-z]{3,})(?:\s+[A-Z][a-z]+)?\s*[,)]/);
    if (m) return m[1].trim();
    m = text.match(/\b([A-Z][a-z]{2,} [a-z]{3,})\b/);
    if (m) return m[1].trim();
    // 속명만 있는 경우 (예: 스피노사우루스(Spinosaurus)) → 영문 재조회에 사용
    m = text.match(/\(\s*([A-Z][a-z]{3,})\s*\)/);
    return m ? m[1].trim() : '';
  }
  function extractEnName(text) {
    if (!text) return '';
    const m = text.match(/영어\s*[:：]?\s*([A-Za-z][A-Za-z \-']{2,40}?)\s*[,)]/);
    return m ? m[1].trim() : '';
  }

  async function inatSearch(q, limit = 8) {
    const base = 'https://api.inaturalist.org/v1/taxa?';
    const mk = (extra) => base + new URLSearchParams(Object.assign({ q, locale: 'ko', per_page: String(limit) }, extra)).toString();
    const [a, b] = await Promise.allSettled([fetchJSON(mk({ rank: 'species' }), 8500), fetchJSON(mk({}), 8500)]);
    const out = [];
    const seen = new Set();
    [a, b].forEach((r) => {
      if (r.status !== 'fulfilled' || !r.value || !Array.isArray(r.value.results)) return;
      r.value.results.forEach((x) => { if (!seen.has(x.id)) { seen.add(x.id); out.push(x); } });
    });
    return out;
  }

  async function pbdbSearch(name) {
    if (!name || hasKo(name)) return [];
    const params = new URLSearchParams({ name, show: 'attr,app,class', limit: '6' });
    const d = await fetchJSON('https://paleobiodb.org/data1.2/taxa/list.json?' + params.toString(), 8500);
    return (d && d.records) || [];
  }

  async function enSummary(title) {
    if (!title || hasKo(title)) return null;
    const d = await fetchJSON('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title) + '?redirect=true', 7000);
    if (!d || d.type === 'disambiguation' || !d.extract) return null;
    return {
      title: d.title || title, extract: cleanExtract(d.extract),
      thumb: (d.originalimage && d.originalimage.source && d.originalimage.source.split('?')[0]) || (d.thumbnail && d.thumbnail.source) || '',
      url: (d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title)),
      desc: d.description || ''
    };
  }

  /* ───── 분류·시대 추론 ───── */
  function grpFromIconic(name, q) {
    if (ICONIC[name]) return ICONIC[name];
    return ['animal', '동물'];
  }
  function inferCat(text) {
    const t = text || '';
    if (/백악기|쥐라기|삼첩기|공룡|익룡|수장룡|모사사우루스|선조새|시조새|화석|dinosaur|cretaceous|jurassic|triassic|pterosaur|plesiosaur|mosasaur|archaeopteryx/i.test(t)) return 'dino';
    if (/곤충|나비|벌목|개미|딱정벌레|사마귀|잠자리|메뚜기|귀뚜라미|파리|모기|매미|거미|전갈|절지동물|insect|butterfl|beetle|mantis|dragonfl|spider|scorpion|arthropod|cricket|mosquito|housefly|honey ?bee|ant\b|cicada/i.test(t)) return 'insect';
    return 'animal';
  }
  function pbdbEra(rec) {
    if (!rec) return '';
    const a = STAGES[rec.tei] || null;
    const b = STAGES[rec.tli] || null;
    if (!a && !b) return '';
    if (a && b) {
      if (rec.tei === rec.tli) return a[1] + ' (' + a[0] + ')';
      const pa = a[1].split(' ')[0], pb = b[1].split(' ')[0];
      const period = pa === pb ? (a[1] === b[1] ? a[1] : pa) : pa + '~' + pb;
      return period + ' (' + a[0] + ' ~ ' + b[0] + ')';
    }
    const x = a || b;
    return x[1] + ' (' + x[0] + ')';
  }

  /* ───── 후보 합치기 ───── */
  function mergeCandidates(src, q) {
    const ql = q.trim().toLowerCase();
    const inat = src.inat || [];
    const ko = src.ko || [];
    const pbdb = src.pbdb || [];
    const en = src.en || null;
    const cands = [];
    const usedKo = new Set();

    // 1) iNaturalist
    inat.forEach((x) => {
      if (x.iconic_taxon_name && !ALLOWED_ICONIC.has(x.iconic_taxon_name)) return;
      if (['species', 'subspecies', 'genus', 'complex', 'variety'].indexOf(x.rank) < 0) return;
      const [cat, grp] = grpFromIconic(x.iconic_taxon_name);
      const photo = x.default_photo || {};
      const cs = x.conservation_status || {};
      const c = {
        key: 'inat:' + x.id, inatId: x.id, name: x.preferred_common_name || x.english_common_name || x.name,
        enName: x.english_common_name || '', sci: x.name, grp: grp, cat: cat,
        img: largePhoto(photo.medium_url || photo.square_url || ''), iucn: (cs.status || '').toUpperCase() || null,
        extinct: !!x.extinct, obs: x.observations_count || 0, rank: x.rank,
        desc: '', wikiTitle: '', koDesc: '', koThumb: '', koUrl: '', enDesc: '', enUrl: '',
        pbdb: null, era: x.extinct ? '선사 생물 · 멸종' : '현대 · 현존', src: ['iNaturalist']
      };
      if (x.extinct) { c.cat = 'dino'; c.grp = c.grp === '동물' ? '선사 생물' : c.grp; }
      cands.push(c);
    });

    const hasWord = (hay, word) => {
      if (!word || word.length < 3) return false;
      try { return new RegExp('\\b' + escRe(word) + '\\b', 'i').test(hay); } catch (e) { return hay.indexOf(word) >= 0; }
    };
    const speciesFirst = cands.slice().sort((a, b) => {
      const w = (c) => (c.rank === 'species' || c.rank === 'subspecies') ? 0 : 1;
      return w(a) - w(b);
    });
    const genusUsed = new Set();
    ko.forEach((k) => {
      if (/태풍|동음이의|목록|분류:|^[0-9]|\d+년|\d+월/.test(k.title)) return;
      const kTitleLow = k.title.toLowerCase();
      const kExtLow = k.extract.toLowerCase();
      let hit = null, strong = false;
      // ① 이름·학명(두 단어)이 제목 또는 본문에 정확히 있으면 강한 매칭
      for (const c of speciesFirst) {
        const names = [c.name, c.enName].filter(Boolean).map((s) => s.toLowerCase());
        const sciLow = (c.sci || '').toLowerCase();
        const binomial = sciLow.indexOf(' ') > 0;
        if (names.indexOf(kTitleLow) >= 0 || (sciLow && kTitleLow === sciLow)) { hit = c; strong = true; break; }
        if (binomial && hasWord(kExtLow, sciLow)) { hit = c; strong = true; break; }
      }
      // ② 속명만 맞으면 같은 속에서 위백 문서가 아직 없는 종에만, 한 속에 한 문서만
      if (!hit) {
        for (const c of speciesFirst) {
          if (c.wikiTitle) continue;
          const genus = (c.sci || '').toLowerCase().split(' ')[0];
          if (genus && genus.length > 4 && !genusUsed.has(genus) && hasWord(kExtLow, genus)) { hit = c; strong = false; break; }
        }
      }
      if (hit) {
        if (hit.wikiTitle && !strong) { usedKo.add(k.title); return; }
        hit.wikiTitle = k.title; hit.koDesc = k.extract; hit.koUrl = k.url; hit.koThumb = k.thumb;
        const g = (hit.sci || '').toLowerCase().split(' ')[0];
        if (g) genusUsed.add(g);
        if (!hit.img) hit.img = k.thumb;
        if (!hasKo(hit.name) && hasKo(k.title)) {
          if (!hit.enName && !/^[A-Z][a-z]+ [a-z]{2,}$/.test(hit.name)) hit.enName = hit.name;
          hit.name = k.title.replace(/\s*\(.*\)$/, '');
        }
        if (hit.src.indexOf('한국어 위키백과') < 0) hit.src.push('한국어 위키백과');
        usedKo.add(k.title);
      }
    });

    // 3) 연결되지 않은 한국어 위백 결과 (최대 2개, 검색어와 관련된 문서만)
    const qTokens = ql.split(/\s+/).filter((t) => t.length >= 2);
    let extra = 0;
    ko.forEach((k) => {
      if (usedKo.has(k.title) || extra >= 2) return;
      if (/태풍|동음이의|목록|분류:|^[0-9]|\d+년|\d+월/.test(k.title)) return;
      if (/[:：]|프로젝트|영화|드라마|앨범|노래|게임|소설|만화|애니메이션|[A-Za-z]+\d|\d+[A-Za-z]/.test(k.title)) return;
      if (/정보 검색|알고리즘|소프트웨어|프로그래밍|검색 엔진|컴퓨터/.test(k.extract.slice(0, 140))) return;
      if (/[과속목강문계]$|아과$|상과$|아목$/.test(k.title) && k.title.toLowerCase() !== ql) return;
      if (k.extract.length < 25) return;
      const hay = (k.title + ' ' + k.extract).toLowerCase();
      if (!qTokens.some((t) => hay.indexOf(t) >= 0)) return;
      const sci = k.sci || '';
      const cat = inferCat(k.extract + ' ' + k.title);
      const c = {
        key: 'kowiki:' + k.title, inatId: null, name: k.title.replace(/\s*\(.*\)$/, ''), enName: k.enName || '', sci: sci,
        grp: cat === 'dino' ? '선사 생물' : (cat === 'insect' ? '곤충' : '동물'), cat: cat, img: k.thumb, iucn: null,
        extinct: cat === 'dino', obs: 0, rank: 'wiki', desc: k.extract, wikiTitle: k.title, koDesc: k.extract, koThumb: k.thumb,
        koUrl: k.url, enDesc: '', enUrl: '', pbdb: null, era: cat === 'dino' ? '선사 생물 · 멸종' : '현대 · 현존', src: ['한국어 위키백과']
      };
      cands.push(c); extra++;
    });

    // 4) PBDB 화석 정보 연결 · 추가
    pbdb.forEach((rec) => {
      if (!rec || (!rec.nam && !rec.ttl)) return;
      const genus = (rec.gnl || rec.nam || '').toLowerCase();
      const full = (rec.ttl || rec.nam || '').toLowerCase();
      let hit = cands.find((c) => {
        const g = (c.sci || '').toLowerCase().split(' ')[0];
        return (g && (g === genus || g === full.split(' ')[0])) || (c.name && rec.nam && c.name.toLowerCase() === rec.nam.toLowerCase());
      });
      if (hit) {
        hit.pbdb = rec;
        const era = pbdbEra(rec);
        if (era) hit.era = era;
        if (rec.ext === '0') { hit.extinct = true; hit.cat = 'dino'; if (hit.grp === '동물' || !hit.grp) hit.grp = '선사 생물'; }
        if (hit.src.indexOf('PBDB') < 0) hit.src.push('PBDB');
      } else if (rec.ext === '0') {
        const era = pbdbEra(rec) || '선사 생물';
        const c = {
          key: 'pbdb:' + (rec.oid || full), inatId: null, name: rec.nam || rec.ttl, enName: rec.nam || '', sci: rec.ttl || rec.nam,
          grp: inferGrpFromClade(rec.cll), cat: 'dino', img: '', iucn: null, extinct: true, obs: 0, rank: 'pbdb',
          desc: '', wikiTitle: '', koDesc: '', koThumb: '', koUrl: '', enDesc: '', enUrl: '', pbdb: rec, era: era, src: ['PBDB']
        };
        cands.push(c);
      }
    });

    // 5) 영어 위키백과 요약 연결/추가
    if (en) {
      let hit = cands.find((c) => (c.enName && c.enName.toLowerCase() === en.title.toLowerCase()) || (c.sci && c.sci.toLowerCase() === en.title.toLowerCase()) || c.name.toLowerCase() === en.title.toLowerCase());
      if (hit) {
        hit.enDesc = en.extract; hit.enUrl = en.url;
        if (!hit.img) hit.img = en.thumb;
        if (hit.src.indexOf('영어 위키백과') < 0) hit.src.push('영어 위키백과');
        if (!hit.sci && en.extract) { const m = en.extract.match(/\b([A-Z][a-z]{2,} [a-z]{3,})\b/); if (m) hit.sci = m[1]; }
      } else if (cands.length < 3 && en.extract.length > 30) {
        const cat = inferCat(en.extract + ' ' + en.title);
        const c = {
          key: 'enwiki:' + en.title, inatId: null, name: en.title, enName: en.title, sci: '', grp: cat === 'dino' ? '선사 생물' : (cat === 'insect' ? '곤충' : '동물'),
          cat: cat, img: en.thumb, iucn: null, extinct: cat === 'dino', obs: 0, rank: 'wiki', desc: '', wikiTitle: '', koDesc: '',
          koThumb: '', koUrl: '', enDesc: en.extract, enUrl: en.url, pbdb: null, era: cat === 'dino' ? '선사 생물 · 멸종' : '현대 · 현존', src: ['영어 위키백과']
        };
        cands.push(c);
      }
    }

    // 6) 관련도 점수 · 중복 정리
    cands.forEach((c) => {
      let s = 0;
      const nm = (c.name || '').toLowerCase();
      const en = (c.enName || '').toLowerCase();
      const sci = (c.sci || '').toLowerCase();
      if (nm === ql || en === ql || sci === ql) s += 120;
      else if (nm.startsWith(ql) || en.startsWith(ql) || sci.startsWith(ql)) s += 55;
      else if (nm.indexOf(ql) >= 0 || en.indexOf(ql) >= 0 || sci.indexOf(ql) >= 0) s += 25;
      if (c.rank === 'species' || c.rank === 'subspecies') s += 62;
      else if (c.rank === 'genus') s += 6;
      s += Math.min(20, Math.log10((c.obs || 0) + 1) * 8);
      if (c.wikiTitle) s += 22;
      if (c.pbdb) s += 8;
      c.score = s;
    });
    cands.sort((a, b) => b.score - a.score || (b.obs || 0) - (a.obs || 0));
    const dedup = [];
    const seenKey = new Set();
    const seenGenus = new Map();
    for (const c of cands) {
      const norm = ((c.sci || c.name || '') + '|' + (c.name || '')).toLowerCase().replace(/[^a-z0-9가-힣|]/g, '');
      if (seenKey.has(c.key) || seenKey.has(norm)) continue;
      const genusKey = (c.sci || '').toLowerCase().split(' ')[0];
      const nameKey = (c.name || '').toLowerCase();
      if (genusKey && seenGenus.has(genusKey)) {
        const prev = seenGenus.get(genusKey);
        const prevSpecies = prev.rank === 'species' || prev.rank === 'subspecies';
        const curSpecies = c.rank === 'species' || c.rank === 'subspecies';
        if (curSpecies && !prevSpecies) {
          // 종이 속보다 뒤에 정렬된 경우 종으로 교체하고 이전 속 정보(위백 등)를 옮긴다
          if (!c.wikiTitle && prev.wikiTitle) { c.wikiTitle = prev.wikiTitle; c.koDesc = prev.koDesc; c.koUrl = prev.koUrl; c.koThumb = prev.koThumb; }
          if (!c.img && prev.img) c.img = prev.img;
          if (!c.pbdb && prev.pbdb) c.pbdb = prev.pbdb;
          prev.src.forEach((x) => { if (c.src.indexOf(x) < 0) c.src.push(x); });
          const idx = dedup.indexOf(prev);
          if (idx >= 0) dedup[idx] = c;
          seenGenus.set(genusKey, c);
        } else if (!prev.wikiTitle && c.wikiTitle) {
          prev.wikiTitle = c.wikiTitle; prev.koDesc = c.koDesc; prev.koUrl = c.koUrl; prev.koThumb = c.koThumb;
          if (!prev.img && c.img) prev.img = c.img;
          if (prev.src.indexOf('한국어 위키백과') < 0) prev.src.push('한국어 위키백과');
        }
        continue;
      }
      if (!genusKey && [...seenGenus.values()].some((x) => (x.name || '').toLowerCase() === nameKey)) continue;
      seenKey.add(c.key); seenKey.add(norm);
      if (genusKey) seenGenus.set(genusKey, c);
      dedup.push(c);
    }
    return dedup.slice(0, 10);
  }
  function inferGrpFromClade(cll) {
    return ({ Reptilia: '파충강', Mammalia: '포유류', Aves: '조강', Insecta: '곤충', Actinopterygii: '조기강' })[cll] || '선사 생물';
  }

  /* ───── 실시간 검색 (스트리밍 콜백) ───── */
  async function searchLive(q, onUpdate) {
    const query = String(q || '').trim();
    if (!query) return [];
    const isKo = hasKo(query);
    const tasks = [koWikiSearch(query).catch(() => []), inatSearch(query).catch(() => []), isKo ? Promise.resolve([]) : pbdbSearch(query).catch(() => []), isKo ? Promise.resolve(null) : enSummary(query).catch(() => null)];
    const [ko, inat, pbdb, en] = await Promise.all(tasks);
    const src = { ko, inat, pbdb, en };
    let cands = mergeCandidates(src, query);
    if (typeof onUpdate === 'function') onUpdate(cands, { done: false });

    // 2차 보강: 한국어 검색인데 iNat 결과가 없으면, 위백에서 학명/영문명을 뽑아 다시 조회
    const needSci = !inat.length && ko.length;
    const latinQuery = !isKo && query.split(/\s+/).length >= 2;
    if (needSci || latinQuery) {
      let sci = '';
      if (needSci) { const k = ko.find((x) => x.sci && x.extract.length > 30); sci = k ? k.sci : ''; }
      if (!sci && latinQuery) sci = query;
      if (sci) {
        const [inat2, pbdb2] = await Promise.allSettled([inatSearch(sci).catch(() => []), pbdbSearch(sci).catch(() => [])]);
        if (inat2.status === 'fulfilled' && inat2.value && inat2.value.length) src.inat = inat.concat(inat2.value);
        if (pbdb2.status === 'fulfilled' && pbdb2.value && pbdb2.value.length) src.pbdb = pbdb.concat(pbdb2.value);
        cands = mergeCandidates(src, query);
      }
    }
    // 영문 검색인데 한국어 위백 결과가 없으면 iNat 한국어명으로 위백 조회
    const best = cands[0];
    if (!isKo && best && hasKo(best.name) && !best.wikiTitle) {
      const ko2 = await koWikiSearch(best.name).catch(() => []);
      if (ko2.length) { src.ko = ko.concat(ko2); cands = mergeCandidates(src, query); }
    }
    // 영문 검색인데 iNat도 없고 위백만 있으면 영어 위백 요약으로 보강
    if (!cands.length && !src.en && !isKo) {
      src.en = await enSummary(query).catch(() => null);
      if (src.en) cands = mergeCandidates(src, query);
    }
    if (typeof onUpdate === 'function') onUpdate(cands, { done: true, counts: { ko: src.ko.length, inat: src.inat.length, pbdb: src.pbdb.length, en: src.en ? 1 : 0 } });
    return cands;
  }

  /* ───── 크기 · 서식지 · 식성 추출 ───── */
  const UNIT_M = { km: 1000, m: 1, 미터: 1, meter: 1, meters: 1, metre: 1, metres: 1, cm: 0.01, 센티미터: 0.01, centimeter: 0.01, centimeters: 0.01, centimetre: 0.01, centimetres: 0.01, mm: 0.001, 밀리미터: 0.001, millimeter: 0.001, millimeters: 0.001, millimetre: 0.001, millimetres: 0.001, ft: 0.3048, feet: 0.3048 };

  function parseSize(text, opts) {
    if (!text) return null;
    const t = String(text);
    const re = /(\d+(?:[.,]\d+)?)\s*(?:(?:~|-|–|—|to|에서)\s*(\d+(?:[.,]\d+)?)\s*)?(km|m|cm|mm|미터|센티미터|밀리미터|킬로미터|meters?|metres?|centimeters?|centimetres?|millimeters?|millimetres?|feet|ft)\b/gi;
    const cands = [];
    let m;
    while ((m = re.exec(t))) {
      const toNum = (s) => parseFloat(String(s).replace(',', '.'));
      const lo = toNum(m[1]); const hi = m[2] ? toNum(m[2]) : lo;
      let unit = m[3].toLowerCase();
      if (unit === '킬로미터') unit = 'km';
      const factor = UNIT_M[unit];
      if (!factor) continue;
      const a = lo * factor, b = hi * factor;
      const loM = Math.min(a, b), hiM = Math.max(a, b);
      const mid = (loM + hiM) / 2;
      if (!(mid >= 0.001 && mid <= 45)) continue;
      const before = t.slice(Math.max(0, m.index - 48), m.index).toLowerCase();
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 32).toLowerCase();
      const ctx = before + ' ' + after;
      let score = 0;
      if (/길이|몸길이|체장|전장|키|높이|날개폭|너비|폭|length|long|tall|height|wingspan|span|size|measures|reaches|grows/.test(ctx)) score += 5;
      if (/몸길이|전체\s*길이|체장|전장|body length|total length|head-body/.test(before)) score += 3;
      if (/꼬리\s*길이|tail/.test(before)) score -= 2;
      if (/최대|약|이르|up to|about|around|maximum|max|approximately/.test(ctx)) score += 1;
      if (/정도/.test(after)) score -= 0.5;
      if (/^\s*(?:길이로|정도로|높이로|두께|폭으로)/.test(after) && !/몸길이|전체\s*길이|체장|의\s*길이|는\s*길이|은\s*길이/.test(before)) score -= 3;
      if (/무게|체중|kg|킬로그램|weight|weigh|ton|톤|년|만 |million|years|속도|km\/h|per hour|시속/.test(ctx)) score -= 4;
      if (/긴|길고|long(?:er|est)?\b/.test(after) && !/길이/.test(ctx)) score += 2;
      score += Math.min(2, Math.log10(mid * 100 + 1));
      cands.push({ loM, hiM, mid, score, raw: m[0], unit: m[3], idx: m.index });
    }
    if (!cands.length) return null;
    let pool = cands;
    if (opts && opts.preferLarge) {
      // 공룡·선사 생물은 2 m 미만 수치(투구·발톱·돛 높이 등)를 몸길이로 잘못 잡지 않는다
      const big = cands.filter((c) => c.mid >= 2);
      if (!big.length) return null;
      pool = big;
    }
    pool.sort((x, y) => y.score - x.score || x.idx - y.idx);
    const best = pool[0];
    if (best.score < 0) return null;
    const fmtNum = (v) => String(Math.round(v * 100) / 100);
    let label = '몸길이';
    const contextAll = t.slice(Math.max(0, t.indexOf(best.raw) - 60), t.indexOf(best.raw) + best.raw.length + 24);
    if (/날개폭|wing ?span|wingspan/i.test(contextAll)) label = '날개폭';
    else if (/키|높이|height|tall/i.test(contextAll) && !/몸길이|length/i.test(contextAll)) label = '키';
    let sizeText;
    if (best.loM === best.hiM) {
      sizeText = label + ' 약 ' + (best.mid >= 1 ? fmtNum(best.mid) + ' m' : Math.round(best.mid * 100) + ' cm');
    } else if (best.hiM >= 1) {
      sizeText = label + ' ' + fmtNum(best.loM) + '~' + fmtNum(best.hiM) + ' m';
    } else {
      sizeText = label + ' ' + Math.round(best.loM * 100) + '~' + Math.round(best.hiM * 100) + ' cm';
    }
    return { sizeM: Math.round(best.mid * 1000) / 1000, lo: best.loM, hi: best.hiM, label, sizeText };
  }

  function parseWeight(text) {
    if (!text) return '';
    const t = String(text);
    const m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:[~\-–]|to)?\s*(\d+(?:[.,]\d+)?)?\s*(kg|킬로그램|kilograms?|t\b|tons?|tonnes?|톤)/i);
    if (!m) return '';
    const unit = m[3].toLowerCase();
    const isTon = /^t|ton|톤/.test(unit);
    const val = (s) => parseFloat(String(s).replace(',', '.'));
    const lo = val(m[1]); const hi = m[2] ? val(m[2]) : lo;
    if (isTon) return (lo === hi ? lo : lo + '~' + hi) + ' t';
    if (lo >= 1000) return (lo === hi ? Math.round(lo / 1000) : Math.round(lo / 1000) + '~' + Math.round(hi / 1000)) + ' t';
    return (lo === hi ? lo : lo + '~' + hi) + ' kg';
  }

  function parseDiet(text) {
    const t = text || '';
    if (/여과\s*섭식|플랑크톤을?\s*(걸러|먹)|filter[- ]feed/i.test(t)) return { vl: '여과섭식', sb: '' };
    if (/잡식|omnivor/i.test(t)) return { vl: '잡식', sb: '' };
    if (/초식|herbivor|먹이로 (풀|나뭇잎|식물)/i.test(t)) return { vl: '초식', sb: '' };
    if (/육식|carnivor|predator|포식자|사냥해|먹이로/i.test(t)) return { vl: '육식', sb: '' };
    return null;
  }
  function dietDetail(text) {
    if (!text) return '';
    const t = String(text).replace(/\s+/g, ' ');
    let m = t.match(/(?:주로|주 먹이는|먹이는?|먹고 산다|먹는다)[^\n.。]{0,2}([가-힣A-Za-z·,\s]{2,28}?)(?:을|를|으로|를 먹|을 먹|이다|이다\.| 먹)/);
    if (m && m[1] && m[1].trim().length >= 2) return m[1].trim().replace(/[.,]$/, '');
    m = t.match(/먹이(?:는|로)\s*([^.!?。]{2,30})/);
    if (m) return m[1].trim().replace(/[.,]$/, '');
    return '';
  }
  function parseHabitat(text) {
    if (!text) return '';
    const t = String(text).replace(/\s+/g, ' ');
    const S = splitSentences(t);
    for (const sent of S) {
      if (/서식|분포|서식지/.test(sent) && !/년 전|화석|시대에 살|\b(?:mya|million years)\b/i.test(sent)) {
        const clean = String(sent).replace(/\([^)]*\)/g, ' ').replace(/\(\s*\)/g, ' ');
        let out = '';
        const m = clean.match(/([가-힣A-Za-z][가-힣A-Za-z·,\s]{1,60}?)(?:에|에서|의)\s*(?:서식|분포|서식지)/);
        if (m) out = m[1];
        else {
          const m2 = clean.match(/서식지?는\s*([^.!?。]{2,42})/);
          if (m2) out = m2[1];
        }
        out = out.split(/이며,|이고,|,?\s*그리고\s*/).pop();
        out = out.replace(/^.*?(?:주로|주로는|서식지?는|분포는|모식종은|또는)\s*/, '').replace(/[.!?。]$/, '').trim();
        if (out.length >= 2 && out.length <= 46) return out;
      }
    }
    return '';
  }

  /* ───── 실시간 상세 조립 ───── */
  async function koWikiFull(title) {
    const params = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', titles: title, prop: 'extracts', explaintext: '1', redirects: '1' });
    const d = await fetchJSON('https://ko.wikipedia.org/w/api.php?' + params.toString(), 8500);
    const p = d && d.query && d.query.pages && d.query.pages[0];
    return p && p.extract ? cleanExtract(p.extract) : '';
  }

  function taxLine(rankName, text) { return { rk: rankName, tn: text }; }
  function translatedTaxon(latin, koHint) {
    if (koHint) return koHint + ' ' + latin;
    const g = GLOSSARY[latin];
    return g ? g + ' ' + latin : latin;
  }
  function buildTaxFromInat(anc, speciesName, sci) {
    const want = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus'];
    const labels = { kingdom: '계', phylum: '문', class: '강', order: '목', family: '과', genus: '속' };
    const out = [];
    want.forEach((w) => {
      const a = (anc || []).slice().reverse().find((x) => x.rank === w);
      if (a) out.push(taxLine(labels[w], translatedTaxon(a.name, a.preferred_common_name)));
    });
    out.push(taxLine('종', (speciesName || '') + (sci ? ' ' + sci : '')));
    return out;
  }
  function buildTaxFromPbdb(rec, speciesName) {
    if (!rec) return [];
    const map = [['kgl', '계'], ['phl', '문'], ['cll', '강'], ['odl', '목'], ['fml', '과'], ['gnl', '속']];
    const out = [];
    map.forEach(([k, rk]) => {
      const v = rec[k];
      if (v && !/NO_|UNKNOWN/i.test(v)) out.push(taxLine(rk, GLOSSARY[v] ? GLOSSARY[v] + ' ' + v : v));
    });
    if (speciesName) out.push(taxLine('종', (rec.ttl || speciesName)));
    return out;
  }

  async function buildLiveDetail(cand) {
    const out = Object.assign({}, cand, {
      live: true, notes: [], sources: Array.isArray(cand.src) ? cand.src.slice() : [], extra: {}, summary: '',
      tax: [], specs: {}, iucn: cand.iucn || null, era: cand.era || '현대 · 현존', translation: 'none'
    });
    out.sourceList = [];
    if (cand.src && cand.src.indexOf('한국어 위키백과') >= 0) out.sourceList.push({ id: 'kw', label: '한국어 위키백과', ico: 'kw', url: cand.koUrl || '' });
    if (cand.src && cand.src.indexOf('iNaturalist') >= 0) out.sourceList.push({ id: 'in', label: 'iNaturalist', ico: 'in', url: cand.inatId ? 'https://www.inaturalist.org/taxa/' + cand.inatId : '' });
    if (cand.src && cand.src.indexOf('PBDB') >= 0) out.sourceList.push({ id: 'pb', label: 'PBDB', ico: 'pb', url: cand.pbdb && cand.pbdb.oid ? 'https://paleobiodb.org/classic/checkTaxonInfo?taxon_no=' + String(cand.pbdb.oid).replace('txn:', '') : '' });
    if (cand.src && cand.src.indexOf('영어 위키백과') >= 0) out.sourceList.push({ id: 'en', label: '영어 위키백과', ico: 'w', url: cand.enUrl || '' });
    if (cand.src && cand.src.indexOf('위키미디어 공용') >= 0) out.sourceList.push({ id: 'wc', label: '위키미디어 공용', ico: 'wc', url: '' });

    // 1) iNaturalist 상세 (분류 사슬 · IUCN · 사진)
    let inat = null;
    if (cand.inatId) {
      try {
        const d = await fetchJSON('https://api.inaturalist.org/v1/taxa/' + cand.inatId + '?locale=ko', 8500);
        inat = d && d.results && d.results[0];
      } catch (e) { inat = null; }
    }
    out.inat = inat;
    if (inat) {
      const cs = inat.conservation_status || {};
      if ((cs.status || '').toUpperCase()) out.iucn = cs.status.toUpperCase();
      if (inat.extinct) out.extinct = true;
      const ph = inat.default_photo || {};
      if (ph.medium_url) { out.img = largePhoto(ph.medium_url); out.credit = (ph.attribution_name || ph.attribution || '').replace(/\s+/g, ' ').trim() + (ph.license_code ? ' · ' + ph.license_code.toUpperCase() : ''); }
      if (inat.preferred_common_name) out.name = inat.preferred_common_name;
      out.sci = inat.name || out.sci;
      out.obs = inat.observations_count || out.obs;
      if (inat.wikipedia_summary && !cand.koDesc) out.inatSummary = cleanExtract(inat.wikipedia_summary);
      out.tax = buildTaxFromInat(inat.ancestors, out.name, out.sci);
    }

    // 2) 본문: 한국어 위키 → (없으면) 영어 위키/iNat 영어 → 번역
    let koText = cand.koDesc || '';
    if (cand.wikiTitle) {
      try { const full = await koWikiFull(cand.wikiTitle); if (full && full.length > koText.length) koText = full; } catch (e) { /* 기존 요약 유지 */ }
    }
    let enText = cand.enDesc || '';
    let enUrl = cand.enUrl || '';
    const needEn = !koText || koText.length < 90 || out.extinct;
    if (needEn) {
      const titleTry = [out.sci, out.enName, (cand.enName || '')].filter((t, i, a) => t && !hasKo(t) && a.indexOf(t) === i);
      const tried = new Set();
      for (const tt of titleTry.slice(0, 2)) {
        if (tried.has(tt)) continue; tried.add(tt);
        try { const s = await enSummary(tt); if (s && s.extract.length > enText.length) { enText = s.extract; enUrl = s.url; if (!out.img && s.thumb) out.img = s.thumb; } } catch (e) { /* 다음 제목 시도 */ }
        if (enText && enText.length > 120) break;
      }
      if (!enText && out.inatSummary) enText = out.inatSummary;
    }
    if (enUrl && out.sourceList.every((s) => s.id !== 'en')) out.sourceList.push({ id: 'en', label: '영어 위키백과', ico: 'w', url: enUrl });
    if (!out.credit && out.img && out.img.indexOf('wikimedia') >= 0) out.credit = '위키미디어 공용';
    if (!out.credit && out.img && out.img.indexOf('inaturalist') >= 0) out.credit = 'iNaturalist';

    let bodyText = '';
    if (koText && koText.length >= 30) {
      bodyText = koText; out.translation = 'ko';
    } else if (enText) {
      // 긴 원문은 첫 1,300자만 번역
      const clipped = enText.length > 1300 ? enText.slice(0, 1250) : enText;
      const tr = await translateBlock(clipped);
      if (tr.ok && tr.translated) { bodyText = tr.text; out.translation = 'translated'; }
      else {
        bodyText = clipped; out.translation = 'fallback';
        const terms = (tr.terms && tr.terms.length) ? tr.terms : glossaryTerms(clipped);
        out.extra.terms = terms;
      }
    } else if (koText) { bodyText = koText; out.translation = 'ko'; }

    // 3) 소개 · 관찰 노트 문장 나누기
    const cleanBody = bodyText.replace(/^.*?(?:은|는)\s*(?:다음과 같다|다음을 가리킨다)\.?\s*/, '').replace(/\s+/g, ' ').trim();
    const sents = splitSentences(cleanBody);
    if (sents.length) {
      out.summary = sents.slice(0, 2).join(' ').slice(0, 300);
      out.notes = sents.slice(2, 6).map((s) => s.length > 150 ? s.slice(0, 148) + '…' : s).filter((s) => s.length > 12).slice(0, 3);
      if (!out.notes.length && sents.length > 1) out.notes = [sents[sents.length - 1].slice(0, 150)];
    } else if (cleanBody) {
      out.summary = cleanBody.slice(0, 260);
    }
    if (out.translation === 'fallback') {
      out.notes = (out.extra.terms || []).slice(0, 4).map((t) => '영어 용어 풀이 · ' + t);
    }

    // 4) 스펙 추출
    const allText = [koText, enText].filter(Boolean).join(' ');
    const size = parseSize(allText, { preferLarge: !!out.extinct });
    const weight = parseWeight(allText);
    const diet = parseDiet(allText);
    let habitat = parseHabitat(koText);
    if (!habitat && enText) {
      const hm = enText.match(/(?:habitat|found in|native to|inhabits?|lives? in|occurs? in|endemic to)\s+([^.!?;]{4,70})/i);
      if (hm) {
        const tr = await translateBlock(hm[1]);
        habitat = (tr.ok ? tr.text : hm[1]).replace(/[.,]$/, '').slice(0, 46);
      }
    }
    if (!habitat) habitat = '서식지 정보는 위키백과 원문 참고';
    out.specs = {
      habitat: { vl: habitat, sb: '' },
      size: size ? { vl: size.sizeText, sb: weight ? ('무게 ' + weight) : '' } : { vl: weight ? ('무게 ' + weight) : '크기 정보 없음', sb: '' },
      diet: { vl: diet ? diet.vl : '식성 정보는 원문 참고', sb: '' },
      era: { vl: out.era || '현대 · 현존', sb: out.extinct ? '화석으로 남은 선사 생물' : '현재 지구에 살아요' }
    };
    if (size) { out.sizeM = size.sizeM; out.sizeLabel = size.label; out.sizeText = size.sizeText; out.sizeSub = weight ? ('몸무게 ' + weight) : ''; }

    // 5) 분류 체계 보완 (PBDB)
    if (out.pbdb) {
      if (!out.tax.length) out.tax = buildTaxFromPbdb(out.pbdb, out.name);
      if (out.extinct && (!cand.era || /현존|멸종$/.test(cand.era) || cand.era === '선사 생물 · 멸종')) {
        const e = pbdbEra(out.pbdb);
        if (e) { out.era = e; out.specs.era.vl = e; }
      }
    }
    if (!out.tax.length && out.sci) {
      const g = GLOSSARY[out.grp] || out.grp || '';
      out.tax = [taxLine('종', out.name + ' ' + out.sci)];
    }
    // 6) IUCN 없고 현존 생물이면 null 유지
    if (out.iucn && !/^(LC|NT|VU|EN|CR|DD|NE)$/.test(out.iucn)) out.iucn = null;
    if (out.extinct) out.iucn = null;
    return out;
  }

  /* ───── 크기 비교 계산 ───── */
  function sizeCompare(sizeM, humanM) {
    const h = humanM || 1.75;
    const s = Number(sizeM);
    if (!s || s <= 0) return null;
    const max = Math.max(h, s);
    const humanPct = (h / max) * 100;
    const spPct = Math.max(1.2, (s / max) * 100);
    return { max, humanPct, spPct, ratio: s / h, humanM: h, sizeM: s };
  }

  window.BIODEX_LIVE = {
    searchLive, buildLiveDetail, translateBlock, parseSize, parseDiet, parseHabitat, sizeCompare, pbdbEra,
    GLOSSARY, STAGES, cleanExtract, largePhoto
  };
})();
