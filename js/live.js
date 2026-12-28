/* 탐험도감 v1.1.0 · 실시간 백과 검색 + 한국어 번역 + 생물 상세 조립
   소스: 한국어 위키백과(REST summary · 검색 API) · 영어 위키백과 폴백 · iNaturalist Taxa API · Paleobiology Database(PBDB) · Wikimedia Commons 사진 · GBIF 분류
   번역: 내장 생물학·분류학 한국어 사전 + MyMemory 무료 번역(키 불필요), 실패 시 원문 + 용어 요약
   캐시: localStorage(biodex_wiki_search_v1 · biodex_wiki_detail_v1) — 재검색 즉시 표시, 오프라인 안내 */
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
  const normQuery = (q) => String(q || '').trim().toLowerCase().replace(/\s+/g, ' ');

  /* ───── 한글 자모 분해 · 유사도 · 흔한 철자 교정 (내장·실시간 검색 공용) ───── */
  const CHO_LIST = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG_LIST = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG_LIST = ['', 'ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const SPELL_FIXES = [['사우르스', '사우루스'], ['토프스', '톱스'], ['렙터', '랩터'], ['랍터', '랩터']];
  const KO_SYNONYMS = { '맘모스': '매머드', '마모스': '매머드', '마무스': '매머드', '벨로시랩터': '벨로키랍토르' };
  const EN_FIXES = { 'capibara': 'capybara', 'capibarra': 'capybara', 'tyranosaurus': 'tyrannosaurus', 'tyranasaurus': 'tyrannosaurus', 'velocireptor': 'velociraptor', 'velosiraptor': 'velociraptor', 'velocirraptor': 'velociraptor', 'mamoth': 'mammoth', 'mamouth': 'mammoth', 'brachiosaur': 'brachiosaurus', 'triceratop': 'triceratops', 'pteranadon': 'pteranodon' };

  function normalizeKoSpelling(s) {
    let t = String(s == null ? '' : s).toLowerCase();
    for (let i = 0; i < SPELL_FIXES.length; i++) t = t.split(SPELL_FIXES[i][0]).join(SPELL_FIXES[i][1]);
    return t;
  }
  function spellingVariants(q) {
    const s = String(q || '').trim();
    if (!s) return [];
    const out = [];
    const push = (v) => { v = String(v || '').trim(); if (v && v !== s && out.indexOf(v) < 0) out.push(v); };
    const low = s.toLowerCase();
    const fixed = low.split('사우르스').join('사우루스').split('토프스').join('톱스').split('렙터').join('랩터').split('랍터').join('랩터');
    if (fixed !== low) push(fixed);
    const syn = KO_SYNONYMS[fixed] || KO_SYNONYMS[low];
    if (syn) push(syn);
    const en = EN_FIXES[low];
    if (en) push(en);
    return out;
  }
  function decomposeJamo(text) {
    const out = [];
    const s = String(text == null ? '' : text).toLowerCase();
    for (let i = 0; i < s.length; i++) {
      const ch = s.charAt(i);
      const o = s.charCodeAt(i);
      if (o >= 0xAC00 && o <= 0xD7A3) {
        const c = o - 0xAC00;
        out.push(CHO_LIST.charAt(Math.floor(c / 588)));
        out.push(JUNG_LIST.charAt(Math.floor((c % 588) / 28)));
        const j = JONG_LIST[c % 28];
        if (j) out.push(j);
      } else if (o >= 0x3131 && o <= 0x318E) {
        out.push(ch);
      } else if ((o >= 48 && o <= 57) || (o >= 97 && o <= 122)) {
        out.push(ch);
      }
    }
    return out;
  }
  function jamoClass(ch) {
    if ('ㄱㄲㅋ'.indexOf(ch) >= 0) return 'c:g';
    if ('ㄷㄸㅌ'.indexOf(ch) >= 0) return 'c:d';
    if ('ㅂㅃㅍ'.indexOf(ch) >= 0) return 'c:b';
    if ('ㅅㅆ'.indexOf(ch) >= 0) return 'c:s';
    if ('ㅈㅉㅊ'.indexOf(ch) >= 0) return 'c:j';
    if ('ㅐㅔ'.indexOf(ch) >= 0) return 'v:e';
    if ('ㅒㅖ'.indexOf(ch) >= 0) return 'v:ye';
    if ('ㅙㅚㅞ'.indexOf(ch) >= 0) return 'v:we';
    if ('ㅓㅗ'.indexOf(ch) >= 0) return 'v:eo';
    if ('ㅡㅜ'.indexOf(ch) >= 0) return 'v:eu';
    return '';
  }
  function jamoSubCost(a, b) {
    if (a === b) return 0;
    const ca = jamoClass(a), cb = jamoClass(b);
    if (ca && ca === cb) return ca.charAt(0) === 'v' ? 0.35 : 0.32;
    return 1;
  }
  // 자모 단위 가중 편집 거리 (쌍자음·거센소리·에/애·어/오·ㅡ/ㅜ 흔들림을 가깝게 보고, 첫 글자가 다르면 멀게 봅니다)
  function jamoSimilarity(q, target) {
    if (!q || !target) return 0;
    const qa = normalizeKoSpelling(String(q).replace(/\s+/g, ''));
    const tb = normalizeKoSpelling(String(target).replace(/\s+/g, ''));
    if (!qa || !tb) return 0;
    if (qa === tb) return 1;
    const a = decomposeJamo(qa), b = decomposeJamo(tb);
    if (!a.length || !b.length) return 0;
    const n = a.length, m = b.length;
    let prev = new Array(m + 1);
    for (let j = 0; j <= m; j++) prev[j] = j;
    for (let i = 1; i <= n; i++) {
      const cur = new Array(m + 1); cur[0] = i;
      for (let j = 1; j <= m; j++) {
        let cost = jamoSubCost(a[i - 1], b[j - 1]);
        if (cost > 0 && i === 1 && j === 1) cost *= 1.8;
        const del = prev[j] + 1, ins = cur[j - 1] + 1, sub = prev[j - 1] + cost;
        cur[j] = Math.min(del, ins, sub);
      }
      prev = cur;
    }
    return Math.max(0, 1 - prev[m] / Math.max(n, m));
  }
  function chosungOf(text) {
    let out = '';
    const s = String(text || '');
    for (let i = 0; i < s.length; i++) {
      const o = s.charCodeAt(i);
      if (o >= 0xAC00 && o <= 0xD7A3) out += CHO_LIST.charAt(Math.floor((o - 0xAC00) / 588));
    }
    return out;
  }

  function decodeEnt(s) {
    return String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&nbsp;/g, ' ');
  }
  function stripHTML(s) {
    return decodeEnt(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  }
  // 문서 전체 본문(문단 제목만 빼고 뒤 내용은 살림) — 크기·무게·식성 추출용
  function cleanPlain(s) {
    let t = stripHTML(s).replace(/\[\d+\]/g, '').replace(/\[\s*[a-z]\s*\]/gi, '').replace(/\(\s*\)/g, '');
    t = t.replace(/==+\s*[^=]{1,60}?\s*==+/g, ' ');
    return t.replace(/\s+([.,])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function cleanExtract(s) {
    let t = stripHTML(s).replace(/\[\d+\]/g, '').replace(/\[\s*[a-z]\s*\]/gi, '').replace(/\(\s*\)/g, '').replace(/\s+([.,])/g, '$1').trim();
    // 위키 문단 제목(== … ==)부터 뒤는 소개글에서 잘라 낸다
    t = t.replace(/\s*==+\s*[^=]{1,40}?\s*==+[\s\S]*$/, '').trim();
    return t;
  }
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  // "1,234.5" / "1,3" 구분해 숫자로 (천 단위 쉼표와 소수점 쉼표 모두 대응)
  function toNum(s) {
    let x = String(s == null ? '' : s).trim();
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(x)) x = x.replace(/,/g, '');
    else x = x.replace(',', '.');
    const n = parseFloat(x);
    return isFinite(n) ? n : NaN;
  }
  function largePhoto(url) {
    if (!url) return '';
    return url.replace(/\/medium\.(jpe?g|png|webp)$/i, '/large.$1').replace(/\/square\.(jpe?g|png|webp)$/i, '/large.$1');
  }
  // 위키백과 썸네일(330px 등)을 960px 고화질로 올리고 추적 쿼리를 뗀다
  function wikiThumb(url, width) {
    width = width || 960;
    if (!url) return '';
    let u = String(url).split('?')[0];
    if (/\/\d+px-/.test(u)) u = u.replace(/\/\d+px-/, '/' + width + 'px-');
    return u;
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

  /* ───── 로컬 캐시 (localStorage) — 한 번 찾은 백과 카드·상세를 즉시 다시 보여 준다 ───── */
  const CACHE_SEARCH_KEY = 'biodex_wiki_search_v1';
  const CACHE_DETAIL_KEY = 'biodex_wiki_detail_v1';
  const CACHE_TTL = 1000 * 60 * 60 * 24 * 30;
  const CACHE_SEARCH_MAX = 60;
  const CACHE_DETAIL_MAX = 50;

  function readCache(key) {
    try { const o = JSON.parse(localStorage.getItem(key) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function writeCache(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) { /* 저장 공간 부족해도 검색은 계속 */ }
  }
  function pruneCache(obj, max) {
    const ks = Object.keys(obj);
    if (ks.length <= max) return;
    ks.sort((a, b) => (obj[a].t || 0) - (obj[b].t || 0));
    ks.slice(0, ks.length - max).forEach((k) => delete obj[k]);
  }
  function getSearchCache(q) {
    const all = readCache(CACHE_SEARCH_KEY);
    const hit = all[normQuery(q)];
    if (hit && Array.isArray(hit.cands) && Date.now() - (hit.t || 0) < CACHE_TTL) return hit;
    return null;
  }
  function setSearchCache(q, cands, counts, corrected) {
    if (!cands || !cands.length) return;
    const all = readCache(CACHE_SEARCH_KEY);
    all[normQuery(q)] = { t: Date.now(), cands: cands.slice(0, 12), counts: counts || null, corrected: corrected || null };
    pruneCache(all, CACHE_SEARCH_MAX);
    writeCache(CACHE_SEARCH_KEY, all);
  }
  function slimDetail(detail) {
    const s = Object.assign({}, detail);
    delete s.inat; delete s.pbdb; delete s.sources; delete s.src; delete s.loading; delete s.rawExtract;
    return s;
  }
  function getDetailCache(key) {
    if (!key) return null;
    const all = readCache(CACHE_DETAIL_KEY);
    const hit = all[key];
    if (hit && hit.data && Date.now() - (hit.t || 0) < CACHE_TTL) return hit.data;
    return null;
  }
  function setDetailCache(key, detail) {
    if (!key || !detail) return;
    const all = readCache(CACHE_DETAIL_KEY);
    all[key] = { t: Date.now(), data: slimDetail(detail) };
    pruneCache(all, CACHE_DETAIL_MAX);
    writeCache(CACHE_DETAIL_KEY, all);
  }
  function updateSearchCacheCandidate(key, detail) {
    if (!key || !detail) return;
    const all = readCache(CACHE_SEARCH_KEY);
    let changed = false;
    Object.keys(all).forEach((q) => {
      const entry = all[q];
      if (!entry || !Array.isArray(entry.cands)) return;
      entry.cands.forEach((c) => {
        if (c.key !== key) return;
        if (detail.name) c.name = detail.name;
        if (detail.sci) c.sci = detail.sci;
        if (detail.img) c.img = detail.img;
        if (detail.summary || detail.desc) c.desc = detail.summary || detail.desc;
        if (detail.sizeText) { c.sizeText = detail.sizeText; c.sizeM = detail.sizeM || c.sizeM || null; c.sizeLabel = detail.sizeLabel || c.sizeLabel || ''; }
        if (detail.era) c.era = detail.era;
        if (detail.cat) c.cat = detail.cat;
        if (detail.grp) c.grp = detail.grp;
        if (detail.sourceList) c.sourceList = detail.sourceList;
        if (detail.alias) c.alias = detail.alias;
        if (detail.credit) c.credit = detail.credit;
        changed = true;
      });
    });
    if (changed) writeCache(CACHE_SEARCH_KEY, all);
  }

  /* ───── 소스별 검색 ───── */
  const ALLOWED_ICONIC = new Set(Object.keys(ICONIC));
  const NON_BIO_TITLE = /(국립공원|공원|슈즈|신발|음반|앨범|노래|가수|밴드|영화|드라마|소설|만화|애니|게임|회사|기업|브랜드|대학교|학교|축제|도시|마을|공항|박물관|미술관|전투|전쟁|사건|대통령|정치|언어|문자|수학|물리|화학|컴퓨터|소프트웨어|인터넷|웹툰|캐릭터|자동차|전투기|항공기|스텔스|시인|배우|축구|야구|농구|동음이의|목록|분류:|프로젝트:)/;
  const NON_BIO_HEAD = /(영화|드라마|소설|만화|애니메이션|음반|앨범|노래|가수|밴드|텔레비전|방송|게임|회사|기업|브랜드|상품|국립공원|공원|학교|대학교|축제|전투기|항공기|자동차|무기|선거|정치인|배우|코미디언|유튜버|웹툰|캐릭터|스텔스)/;
  const BIO_HINT = /(학명|아종|속|과|목|강|문|계|동물|식물|곤충|조류|어류|포유|파충|양서|연체|절지|거미|갑각|공룡|익룡|수장룡|화석|멸종|생물|균|버섯|류|서식|산란|먹이|사냥|날개|다리|몸길이|몸무게|체장|번식|포식|초식|육식|잡식|야행성|회유|철새|군집|무리|거북|고래|벌|나비|새|물고기|상어|고양이|개|곰|여우|늑대|원숭이|사슴|말|소|양|돼지|쥐|박쥐|개구리|뱀|도마뱀|악어|문어|오징어|게|조개|달팽이|해파리|산호|지렁이|나무|꽃|풀|이끼)/;

  function isBioWiki(title, extract, desc) {
    const t = String(title || '').trim();
    const e = String(extract || '');
    const d = String(desc || '');
    if (!t) return false;
    if (NON_BIO_TITLE.test(t)) return false;
    const head = (d + ' ' + e).slice(0, 220);
    if (NON_BIO_HEAD.test(head)) return false;
    if (BIO_HINT.test(d + ' ' + t)) return true;
    return BIO_HINT.test(e.slice(0, 420));
  }

  // 문서 요약 — Action API라 없는 문서도 404 응답 없이 조용히 null (콘솔 오류 0)
  async function wikiSummary(lang, title) {
    if (!title) return null;
    try {
      const params = new URLSearchParams({
        action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: title,
        prop: 'extracts|pageimages|description|info|pageprops', exintro: '1', explaintext: '1', exsentences: '6',
        piprop: 'thumbnail', pithumbsize: '960', inprop: 'url'
      });
      const d = await fetchJSON('https://' + lang + '.wikipedia.org/w/api.php?' + params.toString(), 8000);
      const p = d && d.query && d.query.pages && d.query.pages[0];
      if (!p || p.missing || !p.extract) return null;
      if (p.pageprops && p.pageprops.disambiguation !== undefined) return null;
      if (/\(동음이의\)/.test(p.title || '')) return null;
      const raw = String(p.extract || '');
      const rawThumb = (p.thumbnail && p.thumbnail.source) || '';
      return {
        title: p.title || title,
        extract: cleanExtract(raw),
        rawExtract: cleanPlain(raw),
        thumb: wikiThumb(rawThumb, 960),
        description: p.description || '',
        url: p.fullurl || ('https://' + lang + '.wikipedia.org/wiki/' + encodeURIComponent(p.title || title)),
        lang: lang
      };
    } catch (e) { return null; }
  }

  async function wikiOpenSearch(lang, q, limit = 5) {
    try {
      const params = new URLSearchParams({ action: 'opensearch', format: 'json', origin: '*', search: q, limit: String(limit), namespace: '0', redirects: 'resolve' });
      const d = await fetchJSON('https://' + lang + '.wikipedia.org/w/api.php?' + params.toString(), 5000);
      return (Array.isArray(d) && Array.isArray(d[1])) ? d[1].filter((x) => typeof x === 'string') : [];
    } catch (e) { return []; }
  }

  async function wikiFull(lang, title) {
    if (!title) return null;
    const params = new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2', origin: '*', titles: title,
      prop: 'extracts', explaintext: '1', redirects: '1'
    });
    const d = await fetchJSON('https://' + lang + '.wikipedia.org/w/api.php?' + params.toString(), 9500);
    const p = d && d.query && d.query.pages && d.query.pages[0];
    if (!p || !p.extract) return null;
    return { title: p.title || title, intro: cleanExtract(p.extract), full: cleanPlain(p.extract) };
  }

  function wikiItem(s, direct) {
    return {
      title: s.title, extract: s.extract || '', thumb: s.thumb || '', description: s.description || '', url: s.url || '',
      sci: extractSci(s.extract || ''), enName: extractEnName(s.extract || ''), direct: !!direct, lang: s.lang || 'ko'
    };
  }

  // 한국어 위키백과: 직접 문서 → list=search(+제안) → 흔한 철자 교정 → opensearch → generator 보강
  async function koWikiSearch(q, limit = 8) {
    const out = [];
    const seen = new Set();
    const qLow = String(q || '').trim().toLowerCase();
    const qNorm = normQuery(q);
    const addItem = (s, direct, via) => {
      if (!s || seen.has(s.title)) return false;
      if (!isBioWiki(s.title, s.extract, s.description)) return false;
      if (via) {
        // 이미 검색어가 이름의 일부·앞부분이면(장수풍뎅→장수풍뎅이) 오타 교정이 아니라 일반 부분 검색
        const a = normalizeKoSpelling(String(q || '').replace(/\s+/g, ''));
        const b = normalizeKoSpelling(String(s.title || '').replace(/\s+/g, ''));
        if (a && b && (b.indexOf(a) >= 0 || a.indexOf(b) >= 0)) via = '';
      }
      seen.add(s.title);
      const it = wikiItem(s, direct);
      if (via) it.via = via;
      out.push(it);
      return true;
    };
    // 1) 검색어와 같은 이름의 문서 (넘겨주기 해결)
    if (hasKo(q)) {
      try { const s = await wikiSummary('ko', q); addItem(s, true); } catch (e) { /* 직접 문서 없음 */ }
    }
    // 2) list=search (+ 검색 제안)
    let titles = [];
    let suggestion = '';
    try {
      const params = new URLSearchParams({
        action: 'query', format: 'json', formatversion: '2', origin: '*', list: 'search',
        srsearch: q, srlimit: String(limit), srnamespace: '0', srinfo: 'suggestion', srprop: 'suggestion'
      });
      const d = await fetchJSON('https://ko.wikipedia.org/w/api.php?' + params.toString(), 8000);
      titles = ((d && d.query && d.query.search) || []).map((x) => x.title);
      suggestion = (d && d.query && d.query.searchinfo && d.query.searchinfo.suggestion) || '';
    } catch (e) { titles = []; }
    const toFetch = titles.filter((t) => !seen.has(t)).slice(0, 4);
    const settled = await Promise.allSettled(toFetch.map((t) => wikiSummary('ko', t)));
    settled.forEach((r) => {
      if (r.status !== 'fulfilled' || !r.value) return;
      const s = r.value;
      const tl = s.title.toLowerCase();
      const similarTitle = tl.indexOf(qLow) < 0 && jamoSimilarity(q, s.title) >= 0.65;
      addItem(s, tl === qLow, similarTitle ? 'search' : '');
    });
    const hasDirect = out.some((x) => x.direct);
    // 3) 정확한 이름의 문서가 없으면: 흔한 철자 교정 → 위키백과 검색 제안 → opensearch
    if (!hasDirect && !out.some((x) => x.via)) {
      const variants = spellingVariants(q);
      for (let i = 0; i < variants.length && i < 3; i++) {
        if (out.some((x) => x.via)) break;
        try { const s = await wikiSummary('ko', variants[i]); addItem(s, false, 'spelling'); } catch (e) { /* 무시 */ }
      }
      if (!out.some((x) => x.via) && suggestion && normQuery(suggestion) !== qNorm && !seen.has(suggestion) && jamoSimilarity(q, suggestion) >= 0.65) {
        try { const s = await wikiSummary('ko', suggestion); addItem(s, false, 'suggestion'); } catch (e) { /* 무시 */ }
      }
      if (!out.some((x) => x.via)) {
        const osTitles = await wikiOpenSearch('ko', q, 5);
        let tried = 0;
        for (let i = 0; i < osTitles.length && tried < 2 && !out.some((x) => x.via); i++) {
          const t = osTitles[i];
          if (seen.has(t) || jamoSimilarity(q, t) < 0.65) continue;
          tried++;
          try { const s = await wikiSummary('ko', t); addItem(s, false, 'opensearch'); } catch (e) { /* 무시 */ }
        }
      }
    }
    // 4) 결과가 너무 적고 교정 결과도 없으면 Action API 검색 추출로 보강
    if (out.length < 2 && !out.some((x) => x.via)) {
      try {
        const params = new URLSearchParams({
          action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: q,
          gsrlimit: String(limit), gsrnamespace: '0', prop: 'extracts|pageimages|info', exintro: '1', explaintext: '1',
          exsentences: '3', piprop: 'thumbnail', pithumbsize: '960', inprop: 'url'
        });
        const d = await fetchJSON('https://ko.wikipedia.org/w/api.php?' + params.toString(), 8500);
        const pages = ((d && d.query && d.query.pages) || []).slice().sort((a, b) => (a.index || 99) - (b.index || 99));
        pages.forEach((p) => {
          if (seen.has(p.title) || out.length >= limit) return;
          const extract = cleanExtract(p.extract || '');
          if (!isBioWiki(p.title, extract, '')) return;
          seen.add(p.title);
          out.push(wikiItem({
            title: p.title, extract, thumb: wikiThumb((p.thumbnail && p.thumbnail.source) || '', 960),
            description: '', url: p.fullurl || ('https://ko.wikipedia.org/wiki/' + encodeURIComponent(p.title)), lang: 'ko'
          }, p.title.toLowerCase() === qLow));
        });
      } catch (e) { /* 무시 */ }
    }
    return out;
  }

  async function enSummary(title) {
    if (!title || hasKo(title)) return null;
    try {
      const s = await wikiSummary('en', title);
      if (!s) return null;
      return { title: s.title, extract: s.extract, rawExtract: s.rawExtract, thumb: s.thumb, url: s.url, desc: s.description };
    } catch (e) { return null; }
  }

  // 영어 위키백과 검색 폴백: 정확한 문서 제목이 아닐 때 검색 상위 문서를 REST 요약으로
  async function enSearch(q, limit = 4) {
    const out = [];
    const titles = [];
    let suggestion = '';
    try {
      const params = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', list: 'search', srsearch: q, srlimit: String(limit), srnamespace: '0', srinfo: 'suggestion', srprop: 'suggestion' });
      const d = await fetchJSON('https://en.wikipedia.org/w/api.php?' + params.toString(), 8000);
      ((d && d.query && d.query.search) || []).forEach((x) => titles.push(x.title));
      suggestion = (d && d.query && d.query.searchinfo && d.query.searchinfo.suggestion) || '';
    } catch (e) { return out; }
    const pushItem = (s) => {
      if (!s || out.some((x) => x.title === s.title)) return;
      if (!isBioWiki(s.title, s.extract, s.description)) return;
      out.push({ title: s.title, extract: s.extract, rawExtract: s.rawExtract, thumb: s.thumb, url: s.url, desc: s.description });
    };
    const settled = await Promise.allSettled(titles.slice(0, 3).map((t) => wikiSummary('en', t)));
    settled.forEach((r) => { if (r.status === 'fulfilled') pushItem(r.value); });
    if (!out.length && suggestion && normQuery(suggestion) !== normQuery(q) && jamoSimilarity(q, suggestion) >= 0.65) {
      try { pushItem(await wikiSummary('en', suggestion)); } catch (e) { /* 무시 */ }
    }
    if (!out.length) {
      const osTitles = await wikiOpenSearch('en', q, 5);
      let tried = 0;
      for (let i = 0; i < osTitles.length && tried < 2 && !out.length; i++) {
        const t = osTitles[i];
        if (jamoSimilarity(q, t) < 0.65) continue;
        tried++;
        try { pushItem(await wikiSummary('en', t)); } catch (e) { /* 무시 */ }
      }
    }
    return out;
  }

  function extractSci(text) {
    if (!text) return '';
    let m = text.match(/학명\s*[:：]?\s*([A-Z][a-z]+(?:\s+[a-z]+){0,2})/);
    if (m) return m[1].trim();
    m = text.match(/\(\s*([A-Z][a-z]+ [a-z]{3,})(?:\s+[A-Z][a-z]+)?\s*[,)]/);
    if (m) return m[1].trim();
    m = text.match(/\b([A-Z][a-z]{2,} [a-z]{3,})\b/);
    if (m) return m[1].trim();
    // 속명만 있는 경우 (예: 벨로키랍토르(영어: Velociraptor)) → 영문 재조회·PBDB에 사용
    m = text.match(/\(\s*(?:영어\s*[:：]?\s*)?([A-Z][a-z]{3,})\s*\)/);
    return m ? m[1].trim() : '';
  }
  function extractEnName(text) {
    if (!text) return '';
    const m = text.match(/영어\s*[:：]?\s*([A-Za-z][A-Za-z \-']{2,40}?)\s*[,)]/);
    return m ? m[1].trim() : '';
  }

  async function inatSearch(q, limit = 8) {
    if (!q) return [];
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

  async function gbifMatch(name) {
    if (!name || hasKo(name)) return null;
    try {
      const d = await fetchJSON('https://api.gbif.org/v1/species/match?name=' + encodeURIComponent(name) + '&kingdom=Animalia', 6500);
      if (d && d.usageKey && d.matchType === 'EXACT' && d.kingdom === 'Animalia') return d;
    } catch (e) { /* 무시 */ }
    return null;
  }

  async function commonsPhoto(q) {
    if (!q) return '';
    try {
      const params = new URLSearchParams({
        action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search',
        gsrsearch: 'filetype:bitmap ' + q, gsrnamespace: '6', gsrlimit: '4', prop: 'imageinfo', iiprop: 'url|size', iiurlwidth: '960'
      });
      const d = await fetchJSON('https://commons.wikimedia.org/w/api.php?' + params.toString(), 7000);
      const pages = (d && d.query && d.query.pages) || [];
      for (const p of pages) {
        const ii = p.imageinfo && p.imageinfo[0];
        const url = ii && (ii.thumburl || ii.url);
        const title = p.title || '';
        if (!url) continue;
        if (!/\.(jpe?g|png|webp)/i.test(url.split('?')[0])) continue;
        if (/icon|logo|map|range|distribution|chart|diagram|skeleton/i.test(title)) continue;
        return wikiThumb(url, 960);
      }
    } catch (e) { /* Commons 검색이 바쁠 때는 사진 없이 */ }
    return '';
  }

  /* ───── 분류·시대 추론 ───── */
  function grpFromIconic(name) {
    if (ICONIC[name]) return ICONIC[name];
    return ['animal', '동물'];
  }
  function inferCat(text) {
    const t = text || '';
    if (/백악기|쥐라기|삼첩기|공룡|익룡|수장룡|모사사우루스|선조새|시조새|화석|dinosaur|cretaceous|jurassic|triassic|pterosaur|plesiosaur|mosasaur|archaeopteryx/i.test(t)) return 'dino';
    if (/곤충|나비|벌목|개미|딱정벌레|사마귀|잠자리|메뚜기|귀뚜라미|파리|모기|매미|거미|전갈|절지동물|insect|butterfl|beetle|mantis|dragonfl|spider|scorpion|arthropod|cricket|mosquito|housefly|honey ?bee|ant\b|cicada/i.test(t)) return 'insect';
    return 'animal';
  }
  function inferGrpFromClade(cll) {
    return ({ Reptilia: '파충강', Mammalia: '포유류', Aves: '조강', Insecta: '곤충', Actinopterygii: '조기강' })[cll] || '선사 생물';
  }
  function pbdbEra(rec) {
    if (!rec) return '';
    const iv = (name) => {
      if (!name) return null;
      if (STAGES[name]) return STAGES[name];
      if (GLOSSARY[name]) return [GLOSSARY[name], GLOSSARY[name]];
      return null;
    };
    const a = iv(rec.tei), b = iv(rec.tli);
    if (!a && !b) return '';
    if (a && b) {
      if (a[0] === b[0]) return a[1];
      const period = a[1] === b[1] ? a[1] : a[1].split(' ')[0] + '~' + b[1].split(' ')[0];
      return period + ' (' + a[0] + ' ~ ' + b[0] + ')';
    }
    const x = a || b;
    return x[1] === x[0] ? x[1] : x[1] + ' (' + x[0] + ')';
  }
  function extractEra(text) {
    if (!text) return '';
    const t = String(text);
    const ko = t.match(/(백악기|쥐라기|삼첩기|페름기|석탄기|데본기|실루리아기|오르도비스기|캄브리아기|고제3기|신제3기|제4기)\s*(전기|중기|후기)?/);
    if (ko) return ko[1] + (ko[2] ? ' ' + ko[2] : '');
    const en = t.match(/\b(Late|Early|Middle)\s+(Cretaceous|Jurassic|Triassic|Permian|Carboniferous|Devonian|Silurian|Ordovician|Cambrian)\b/i);
    if (en) {
      const key = en[1][0].toUpperCase() + en[1].slice(1).toLowerCase() + ' ' + en[2][0].toUpperCase() + en[2].slice(1).toLowerCase();
      return GLOSSARY[key] || en[0];
    }
    const c = t.match(/\b(Cretaceous|Jurassic|Triassic|Permian|Carboniferous|Devonian|Silurian|Ordovician|Cambrian)\b/);
    return c ? (GLOSSARY[c[1]] || c[1]) : '';
  }

  /* ───── 후보 합치기 ───── */
  function mergeCandidates(src, q) {
    const ql = String(q || '').trim().toLowerCase();
    const qNorm = normQuery(q);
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
        desc: '', wikiTitle: '', koDesc: '', koThumb: '', koUrl: '', wikiDesc: '', enDesc: '', enUrl: '',
        pbdb: null, era: x.extinct ? '선사 생물 · 멸종' : '현대 · 현존', src: ['iNaturalist'], alias: ''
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

    // 2) 한국어 위키백과 문서를 iNaturalist 후보에 연결
    ko.forEach((k) => {
      if (!k || !k.title) return;
      if (/태풍|동음이의|목록|분류:|^[0-9]|\d+년|\d+월/.test(k.title)) return;
      if (!isBioWiki(k.title, k.extract, k.description)) return;
      const kTitleLow = k.title.toLowerCase();
      const kExtLow = (k.extract || '').toLowerCase();
      let hit = null, strong = false;
      for (const c of speciesFirst) {
        const names = [c.name, c.enName].filter(Boolean).map((s) => s.toLowerCase());
        const sciLow = (c.sci || '').toLowerCase();
        const binomial = sciLow.indexOf(' ') > 0;
        if (names.indexOf(kTitleLow) >= 0 || (sciLow && kTitleLow === sciLow)) { hit = c; strong = true; break; }
        if (binomial && hasWord(kExtLow, sciLow)) { hit = c; strong = true; break; }
      }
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
        if (k.extract && !hit.desc) hit.desc = k.extract;
        if (k.description && !hit.wikiDesc) hit.wikiDesc = k.description;
        const g = (hit.sci || '').toLowerCase().split(' ')[0];
        if (g) genusUsed.add(g);
        if (!hit.img) hit.img = k.thumb;
        if (!hasKo(hit.name) && hasKo(k.title)) {
          if (!hit.enName && !/^[A-Z][a-z]+ [a-z]{2,}$/.test(hit.name)) hit.enName = hit.name;
          hit.name = k.title.replace(/\s*\(.*\)$/, '');
        }
        if (k.direct && qNorm && qNorm !== hit.name.toLowerCase() && qNorm !== kTitleLow && !hit.alias) hit.alias = String(q).trim();
        if (k.via && !hit.via) hit.via = k.via;
        if (hit.src.indexOf('한국어 위키백과') < 0) hit.src.push('한국어 위키백과');
        usedKo.add(k.title);
      }
    });

    // 3) 연결되지 않은 한국어 위백 결과 (검색어와 제목이 맞는 생물 문서만 최대 3개)
    const qTokens = ql.split(/\s+/).filter((t) => t.length >= 2);
    let extra = 0;
    ko.forEach((k) => {
      if (!k || !k.title || usedKo.has(k.title) || extra >= 3) return;
      if (/태풍|동음이의|목록|분류:|^[0-9]|\d+년|\d+월/.test(k.title)) return;
      if (!isBioWiki(k.title, k.extract, k.description)) return;
      if (/[:：]|프로젝트|영화|드라마|앨범|노래|게임|소설|만화|애니메이션|[A-Za-z]+\d|\d+[A-Za-z]/.test(k.title)) return;
      if (/정보 검색|알고리즘|소프트웨어|프로그래밍|검색 엔진|컴퓨터/.test((k.extract || '').slice(0, 140))) return;
      if (/[과속목강문계]$|아과$|상과$|아목$/.test(k.title) && k.title.toLowerCase() !== ql) return;
      if ((k.extract || '').length < 25) return;
      const titleLow = k.title.toLowerCase();
      if (!k.direct && !k.via) {
        const titleHit = qTokens.some((t) => titleLow.indexOf(t) >= 0);
        if (!titleHit) return;
      }
      const cat = inferCat(k.extract + ' ' + k.title);
      const c = {
        key: 'kowiki:' + k.title, inatId: null, name: k.title.replace(/\s*\(.*\)$/, ''), enName: k.enName || '', sci: k.sci || '',
        grp: cat === 'dino' ? '선사 생물' : (cat === 'insect' ? '곤충' : '동물'), cat: cat, img: k.thumb, iucn: null,
        extinct: cat === 'dino', obs: 0, rank: 'wiki', desc: k.extract, wikiTitle: k.title, koDesc: k.extract, koThumb: k.thumb,
        koUrl: k.url, wikiDesc: k.description || '', enDesc: '', enUrl: '', pbdb: null,
        era: cat === 'dino' ? '선사 생물 · 멸종' : '현대 · 현존', src: ['한국어 위키백과'],
        alias: (k.direct && qNorm !== titleLow) ? String(q).trim() : '', direct: !!k.direct, via: k.via || ''
      };
      cands.push(c); extra++;
    });

    // 4) PBDB 화석 정보 연결 · 추가
    pbdb.forEach((rec) => {
      if (!rec || (!rec.nam && !rec.ttl)) return;
      const genus = (rec.gnl || rec.nam || '').toLowerCase();
      const full = (rec.ttl || rec.nam || '').toLowerCase();
      const recNames = [rec.nam, rec.gnl, rec.ttl].filter(Boolean).map((x) => x.toLowerCase());
      let hit = cands.find((c) => {
        const g = (c.sci || '').toLowerCase().split(' ')[0];
        const enName = (c.enName || '').toLowerCase();
        const nm = (c.name || '').toLowerCase();
        return (g && (g === genus || g === full.split(' ')[0])) || (enName && recNames.indexOf(enName) >= 0) || (nm && recNames.indexOf(nm) >= 0);
      });
      if (hit) {
        hit.pbdb = rec;
        const era = pbdbEra(rec);
        if (rec.ext === '0') {
          if (era) hit.era = era;
          hit.extinct = true; hit.cat = 'dino';
          if (hit.grp === '동물' || !hit.grp) hit.grp = '선사 생물';
          if (!hit.sci && rec.nam) hit.sci = rec.nam;
        }
        if (hit.src.indexOf('PBDB') < 0) hit.src.push('PBDB');
      } else if (rec.ext === '0') {
        const era = pbdbEra(rec) || '선사 생물';
        const c = {
          key: 'pbdb:' + (rec.oid || full), inatId: null, name: rec.nam || rec.ttl, enName: rec.nam || '', sci: rec.ttl || rec.nam,
          grp: inferGrpFromClade(rec.cll), cat: 'dino', img: '', iucn: null, extinct: true, obs: 0, rank: 'pbdb',
          desc: '', wikiTitle: '', koDesc: '', koThumb: '', koUrl: '', wikiDesc: '', enDesc: '', enUrl: '', pbdb: rec,
          era: era, src: ['PBDB'], alias: ''
        };
        cands.push(c);
      }
    });

    // 5) 영어 위키백과 요약 연결/추가
    if (en) {
      let hit = cands.find((c) => (c.enName && c.enName.toLowerCase() === en.title.toLowerCase()) || (c.sci && c.sci.toLowerCase() === en.title.toLowerCase()) || c.name.toLowerCase() === en.title.toLowerCase());
      if (hit) {
        hit.enDesc = en.extract; hit.enUrl = en.url;
        if (!hit.desc && en.extract) hit.desc = en.extract;
        if (!hit.img) hit.img = en.thumb;
        if (hit.src.indexOf('영어 위키백과') < 0) hit.src.push('영어 위키백과');
        if (!hit.sci && en.extract) { const m = en.extract.match(/\b([A-Z][a-z]{2,} [a-z]{3,})\b/); if (m) hit.sci = m[1]; }
      } else if (cands.length < 3 && en.extract.length > 30) {
        const cat = inferCat(en.extract + ' ' + en.title);
        const c = {
          key: 'enwiki:' + en.title, inatId: null, name: en.title, enName: en.title, sci: '', grp: cat === 'dino' ? '선사 생물' : (cat === 'insect' ? '곤충' : '동물'),
          cat: cat, img: en.thumb, iucn: null, extinct: cat === 'dino', obs: 0, rank: 'wiki', desc: '', wikiTitle: '', koDesc: '',
          koThumb: '', koUrl: '', wikiDesc: en.desc || '', enDesc: en.extract, enUrl: en.url, pbdb: null,
          era: cat === 'dino' ? '선사 생물 · 멸종' : '현대 · 현존', src: ['영어 위키백과'], alias: ''
        };
        cands.push(c);
      }
    }

    // 6) 관련도 점수 · 중복 정리
    cands.forEach((c) => {
      let s = 0;
      const nm = (c.name || '').toLowerCase();
      const enName = (c.enName || '').toLowerCase();
      const sci = (c.sci || '').toLowerCase();
      if (nm === ql || enName === ql || sci === ql) s += 120;
      else if (nm.startsWith(ql) || enName.startsWith(ql) || sci.startsWith(ql)) s += 55;
      else if (nm.indexOf(ql) >= 0 || enName.indexOf(ql) >= 0 || sci.indexOf(ql) >= 0) s += 25;
      if (c.rank === 'species' || c.rank === 'subspecies') s += 62;
      else if (c.rank === 'genus') s += 6;
      s += Math.min(20, Math.log10((c.obs || 0) + 1) * 8);
      if (c.wikiTitle) s += 22;
      if (c.pbdb) s += 8;
      if (c.direct) s += 90;
      if (c.via) s += 85;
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
          if (!c.wikiTitle && prev.wikiTitle) { c.wikiTitle = prev.wikiTitle; c.koDesc = prev.koDesc; c.koUrl = prev.koUrl; c.koThumb = prev.koThumb; }
          if (!c.img && prev.img) c.img = prev.img;
          if (!c.pbdb && prev.pbdb) c.pbdb = prev.pbdb;
          if (!c.alias && prev.alias) c.alias = prev.alias;
          if (prev.direct) c.direct = true;
          if (!c.via && prev.via) c.via = prev.via;
          prev.src.forEach((x) => { if (c.src.indexOf(x) < 0) c.src.push(x); });
          const idx = dedup.indexOf(prev);
          if (idx >= 0) dedup[idx] = c;
          seenGenus.set(genusKey, c);
        } else if (!prev.wikiTitle && c.wikiTitle) {
          prev.wikiTitle = c.wikiTitle; prev.koDesc = c.koDesc; prev.koUrl = c.koUrl; prev.koThumb = c.koThumb;
          if (!prev.img && c.img) prev.img = c.img;
          if (!prev.alias && c.alias) prev.alias = c.alias;
          if (c.direct) prev.direct = true;
          if (!prev.via && c.via) prev.via = c.via;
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

  /* ───── 실시간 백과 검색 (캐시 · 오프라인 · 스트리밍 콜백) ───── */
  async function searchLive(q, onUpdate, opts) {
    const query = String(q || '').trim();
    if (!query) return [];
    const cb = typeof onUpdate === 'function' ? onUpdate : () => {};
    const offlineNow = (typeof navigator !== 'undefined' && navigator.onLine === false);
    const cached = getSearchCache(query);
    if (cached && !(opts && opts.force)) {
      cb(cached.cands, { done: true, cached: true, offline: offlineNow, counts: cached.counts || null, corrected: cached.corrected || null });
      // 하루 넘은 캐시는 온라인일 때 조용히 새로고침
      if (!offlineNow && Date.now() - (cached.t || 0) > 1000 * 60 * 60 * 24) {
        fetchLive(query, cb, { silent: true }).catch(() => {});
      }
      return cached.cands;
    }
    if (offlineNow) {
      cb([], { done: true, offline: true, counts: { ko: 0, inat: 0, pbdb: 0, en: 0 } });
      return [];
    }
    return fetchLive(query, cb, opts || {});
  }

  async function fetchLive(query, cb, opts) {
    const isKo = hasKo(query);
    const [koR, inatR, pbdbR, enR] = await Promise.allSettled([
      koWikiSearch(query).catch(() => []),
      inatSearch(query).catch(() => []),
      isKo ? Promise.resolve([]) : pbdbSearch(query).catch(() => []),
      isKo ? Promise.resolve(null) : enSummary(query).catch(() => null)
    ]);
    const ko = koR.status === 'fulfilled' && Array.isArray(koR.value) ? koR.value : [];
    let inat = inatR.status === 'fulfilled' && Array.isArray(inatR.value) ? inatR.value : [];
    let pbdb = pbdbR.status === 'fulfilled' && Array.isArray(pbdbR.value) ? pbdbR.value : [];
    const en = enR.status === 'fulfilled' ? enR.value : null;

    // 오타·비슷한 이름으로 찾았으면 교정된 문서 기준으로 다시 조회하고, 원래 오타 검색에서 나온 엉뚱한 결과는 버립니다.
    let koList = ko;
    const corrKo = ko.find((k) => k.via);
    let correction = null;
    let correctedLookup = false;
    if (corrKo) {
      correction = { from: String(query).trim(), to: corrKo.title };
      koList = ko.filter((k) => k.via);
      const hint = (corrKo.sci && !hasKo(corrKo.sci)) ? corrKo.sci : corrKo.title;
      const [inatC, pbdbC] = await Promise.allSettled([inatSearch(hint).catch(() => []), pbdbSearch(hint).catch(() => [])]);
      inat = (inatC.status === 'fulfilled' && Array.isArray(inatC.value)) ? inatC.value : [];
      pbdb = (pbdbC.status === 'fulfilled' && Array.isArray(pbdbC.value)) ? pbdbC.value : [];
      correctedLookup = true;
    }
    const src = { ko: koList, inat, pbdb, en };
    let cands = mergeCandidates(src, query);
    if (!opts.silent) cb(cands, { done: false, corrected: correction });

    // 2차 보강: 한국어 문서에서 학명·영문 속명을 뽑아 iNaturalist · PBDB 재조회
    const bestKo = koList.find((k) => k.sci || k.enName || /^[A-Z][a-z]{3,}$/.test(k.title || '')) || null;
    const koLooksDino = koList.some((k) => inferCat((k.extract || '') + ' ' + (k.title || '')) === 'dino');
    if (!correctedLookup && isKo && bestKo && (!inat.length || (koLooksDino && !pbdb.length))) {
      let hint = '', reliable = false;
      if (bestKo.sci && !hasKo(bestKo.sci)) { hint = bestKo.sci; reliable = true; }
      else if (bestKo.enName && !hasKo(bestKo.enName)) {
        if (/^[A-Z][a-z]{3,}$/.test(bestKo.enName)) {
          // 한 단어 영문명(예: Velociraptor)은 GBIF로 실제 생물 분류군인지 확인하고 쓴다 (Armadillo 같은 일반명 오연결 방지)
          const gm = await gbifMatch(bestKo.enName).catch(() => null);
          if (gm) { hint = bestKo.enName; reliable = true; }
        } else { hint = bestKo.enName; reliable = true; }
      } else if (/^[A-Z][a-z]{3,}$/.test(bestKo.title || '')) { hint = bestKo.title; reliable = true; }
      if (hint && reliable) {
        const [inat2, pbdb2] = await Promise.allSettled([inatSearch(hint).catch(() => []), pbdbSearch(hint).catch(() => [])]);
        let changed = false;
        if (inat2.status === 'fulfilled' && inat2.value && inat2.value.length) { src.inat = inat.concat(inat2.value); changed = true; }
        if (pbdb2.status === 'fulfilled' && pbdb2.value && pbdb2.value.length) { src.pbdb = pbdb.concat(pbdb2.value); changed = true; }
        if (changed) cands = mergeCandidates(src, query);
      }
    }
    // 영문 학명(두 단어) 검색이면 PBDB도 확인
    if (!isKo && !src.pbdb.length && query.split(/\s+/).length >= 2) {
      try { const pbdb2 = await pbdbSearch(query); if (pbdb2.length) { src.pbdb = pbdb2; cands = mergeCandidates(src, query); } } catch (e) { /* 무시 */ }
    }
    // 영문 검색 폴백: 정확한 문서 제목이 아니면 흔한 철자 교정 → 영어 위키 검색 상위 문서 시도
    if (!cands.length && !isKo) {
      if (!src.en) { try { src.en = await enSummary(query); } catch (e) { /* 무시 */ } }
      if (src.en) cands = mergeCandidates(src, query);
      if (!cands.length) {
        for (const v of spellingVariants(query)) {
          try {
            const s = await enSummary(v);
            if (s) {
              src.en = s;
              const c2 = mergeCandidates(src, query);
              if (c2.length) { cands = c2; if (!correction) correction = { from: String(query).trim(), to: s.title }; break; }
            }
          } catch (e) { /* 무시 */ }
        }
      }
      if (!cands.length) {
        try {
          const list = await enSearch(query, 4);
          for (const item of list) {
            src.en = item;
            const c2 = mergeCandidates(src, query);
            if (c2.length) {
              cands = c2;
              if (!correction && jamoSimilarity(query, item.title) >= 0.65 && normQuery(query) !== String(item.title).toLowerCase()) correction = { from: String(query).trim(), to: item.title };
              break;
            }
          }
        } catch (e) { /* 무시 */ }
      }
    }
    const counts = { ko: src.ko.length, inat: src.inat.length, pbdb: src.pbdb.length, en: src.en ? 1 : 0 };
    if (!cands.length && (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      if (!opts.silent) cb([], { done: true, offline: true, counts });
      return [];
    }
    if (cands.length) setSearchCache(query, cands, counts, correction);
    if (!opts.silent) cb(cands, { done: true, counts, corrected: correction });
    return cands;
  }

  /* ───── 크기 · 무게 · 서식지 · 식성 추출 ───── */
  const UNIT_M = { km: 1000, m: 1, 미터: 1, meter: 1, meters: 1, metre: 1, metres: 1, cm: 0.01, 센티미터: 0.01, centimeter: 0.01, centimeters: 0.01, centimetre: 0.01, centimetres: 0.01, mm: 0.001, 밀리미터: 0.001, millimeter: 0.001, millimeters: 0.001, millimetre: 0.001, millimetres: 0.001, ft: 0.3048, feet: 0.3048 };

  function parseSize(text, opts) {
    if (!text) return null;
    const t = String(text).replace(/\s+/g, ' ');
    const unitAlt = '킬로미터|km|미터|meters?|metres?|m|센티미터|centimeters?|centimetres?|cm|밀리미터|millimeters?|millimetres?|mm|피트|feet|ft';
    const re = new RegExp('(\\d+(?:[.,]\\d+)?)\\s*(?:(?:~|-|–|—|to|에서)\\s*(\\d+(?:[.,]\\d+)?)\\s*)?(' + unitAlt + ')(?![A-Za-z])', 'gi');
    const cands = [];
    let m;
    while ((m = re.exec(t))) {
      const lo = toNum(m[1]);
      const hi = m[2] ? toNum(m[2]) : lo;
      if (!(lo > 0) || !(hi > 0)) continue;
      let unit = m[3].toLowerCase();
      if (unit === '킬로미터') unit = 'km';
      else if (unit === '미터') unit = 'm';
      else if (unit === '센티미터') unit = 'cm';
      else if (unit === '밀리미터') unit = 'mm';
      else if (unit === '피트' || unit === 'feet') unit = 'ft';
      else if (/^meters?$|^metres?$/.test(unit)) unit = 'm';
      else if (/^centimeters?$|^centimetres?$/.test(unit)) unit = 'cm';
      else if (/^millimeters?$|^millimetres?$/.test(unit)) unit = 'mm';
      const factor = UNIT_M[unit];
      if (!factor) continue;
      const loM = Math.min(lo, hi) * factor;
      const hiM = Math.max(lo, hi) * factor;
      const mid = (loM + hiM) / 2;
      if (!(mid >= 0.001 && mid <= 45)) continue;
      const before = t.slice(Math.max(0, m.index - 80), m.index).toLowerCase();
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 40).toLowerCase();
      const bNear = before.slice(-18);
      const bWide = before.slice(-48);
      const aNear = after.slice(0, 8);
      const near = bWide + ' ' + aNear;
      let score = 0;
      if (/몸\s*길이|전체\s*길이|전장|체장|body length|total length|head-body|snout-vent/.test(bNear)) score += 7;
      else if (/길이|length|long\b|measures|reaches|grows|자란다/.test(near)) score += 4.5;
      if (/(?:키|어깨\s*높이|높이|height|tall|기갑)/.test(near) && !/몸\s*길이|길이|length/.test(near)) score += 4;
      if (/날개\s*(?:편\s*)?(?:길이|폭)|wingspan|wing ?span/.test(near)) score += 1.5;
      if (/(?:평균|보통|일반적|성체|성숙한|다 자란|adult|typically|average|usually|generally)/.test(before.slice(-60))) score += 3;
      if (/(?:최대|가장\s*(?:긴|큰)|maximum|max\b|largest|longest|record|기록|예외|표본)/.test(before.slice(-30))) score -= 2.5;
      if (/(?:독침|발톱|이빨|두개골|꼬리|수염\s*판|등지느러미|음경|생식기|뇌|심장|혀|창자|알|새끼|태아|유아|juvenile|hatchling|calf|egg|claw|tooth|skull|tail|sting|penis|brain|heart|tongue|baleen|dorsal|flipper|지느러미|주둥이|머리뼈)/.test(bNear)) score -= 6;
      if (/(?:두께|폭으로|넓이|면적|깊이|거리|속도|고도|수심|m\/s|km\/h|per hour|시속|년|만\s*년|million years|떨어|떨어진)/.test(near)) score -= 6;
      const hasLenWord = /길이|length|long\b|키|높이|height|tall|wingspan|날개|자란다|grows|measures|reaches/.test(near);
      if (/(?:무게|체중|kg|킬로그램|weight|weigh|ton|톤|그램)/.test(near) && !hasLenWord) score -= 5;
      if (/까지\s*(?:자란|크|달)/.test(aNear)) score -= 0.5;
      score += Math.min(1.5, Math.log10(mid * 100 + 1) * 0.4);
      cands.push({ loM, hiM, mid, score, raw: m[0], unit, idx: m.index });
    }
    if (!cands.length) return null;
    let pool = cands;
    if (opts && opts.preferLarge) {
      const big = cands.filter((c) => c.mid >= 0.8);
      if (!big.length) return null;
      pool = big;
    }
    pool.sort((x, y) => y.score - x.score || x.idx - y.idx);
    const best = pool[0];
    if (best.score < 0) return null;
    const fmtNum = (v) => String(Math.round(v * 100) / 100);
    const fmtLen = (v) => v >= 1 ? fmtNum(v) + ' m' : (Math.round(v * 1000) / 10) + ' cm';
    const labelTight = t.slice(Math.max(0, best.idx - 18), best.idx).toLowerCase() + ' ' + t.slice(best.idx + best.raw.length, best.idx + best.raw.length + 6).toLowerCase();
    const labelWide = t.slice(Math.max(0, best.idx - 48), best.idx).toLowerCase() + ' ' + t.slice(best.idx + best.raw.length, best.idx + best.raw.length + 8).toLowerCase();
    let label = '몸길이';
    if (/날개\s*(?:편\s*)?(?:길이|폭)|wingspan|wing ?span/i.test(labelTight)) label = '날개폭';
    else if (/(?:몸\s*길이|전체\s*길이|전장|체장|body length|total length|head-body|길이|length)/i.test(labelWide)) label = '몸길이';
    else if (/(?:키|어깨\s*높이|높이|height|tall|기갑)/i.test(labelWide)) label = '키';
    else label = '크기';
    let sizeText;
    if (best.loM === best.hiM) sizeText = label + ' 약 ' + fmtLen(best.mid);
    else if (best.hiM >= 1) sizeText = label + ' ' + fmtNum(best.loM) + '~' + fmtNum(best.hiM) + ' m';
    else sizeText = label + ' ' + (Math.round(best.loM * 1000) / 10) + '~' + (Math.round(best.hiM * 1000) / 10) + ' cm';
    return { sizeM: Math.round(best.mid * 1000) / 1000, lo: best.loM, hi: best.hiM, label, sizeText };
  }

  function parseWeight(text) {
    if (!text) return '';
    const t = String(text).replace(/\s+/g, ' ');
    const unit = '(kg|킬로그램|kilograms?|t(?![a-z])|tons?|tonnes?|톤)';
    const fmt = (lo, hi, u) => {
      if (/^(t|ton|tons|tonne|tonnes|톤)$/i.test(u)) return (lo === hi ? lo : lo + '~' + hi) + ' t';
      if (lo >= 1000) return (lo === hi ? Math.round(lo / 1000) : Math.round(lo / 1000) + '~' + Math.round(hi / 1000)) + ' t';
      return (lo === hi ? lo : lo + '~' + hi) + ' kg';
    };
    const kwRe = new RegExp('(?:몸무게|체중|무게|weight|weighs?|weighing|weighed)\\s*(?:은|는|이|가|of|is)?\\s*(?:약|about|around|up to|최대|nearly)?\\s*(\\d+(?:[.,]\\d+)?)\\s*(?:(?:~|-|–|—|to)\\s*(\\d+(?:[.,]\\d+)?)\\s*)?' + unit, 'i');
    let m = kwRe.exec(t);
    if (m) { const lo = toNum(m[1]); const hi = m[2] ? toNum(m[2]) : lo; if (isFinite(lo) && isFinite(hi)) return fmt(lo, hi, m[3]); }
    const genRe = new RegExp('(\\d+(?:[.,]\\d+)?)\\s*(?:(?:~|-|–|—|to)\\s*(\\d+(?:[.,]\\d+)?)\\s*)?' + unit, 'i');
    m = genRe.exec(t);
    if (m) { const lo = toNum(m[1]); const hi = m[2] ? toNum(m[2]) : lo; if (isFinite(lo) && isFinite(hi)) return fmt(lo, hi, m[3]); }
    return '';
  }

  function parseDiet(text) {
    if (!text) return null;
    const t = String(text).replace(/\s+/g, ' ');
    if (/여과\s*섭식|filter[- ]feed/i.test(t) || /크릴을?\s*(?:주식|먹|잡아)|플랑크톤을?\s*(?:먹|걸러|여과)/.test(t)) return { vl: '여과섭식', sb: '크릴 · 플랑크톤' };
    if (/잡식|omnivor/i.test(t)) return { vl: '잡식', sb: '' };
    if (/초식|herbivor/i.test(t)) return { vl: '초식', sb: '' };
    if (/육식|carnivor|predator|포식자|사냥해|잡아먹|먹이로\s*삼/i.test(t)) return { vl: '육식', sb: '' };
    if (/식충|insectivor/i.test(t)) return { vl: '육식', sb: '곤충' };
    const sents = splitSentences(t).filter((s) => /먹|사냥|포식|잡아|feeding|feeds?|prey|diet/i.test(s)).slice(0, 8).join(' ');
    const plantRe = /(?:풀|풀잎|나뭇잎|나무\s*잎|잎|열매|대나무|식물|씨앗|꽃|수액|과일|해조류|해초|건초|나무뿌리|뿌리|grasses|grass|plants?|leaves|fruits?|seeds?|bamboo|nectar|aquatic plants)/i;
    const meatRe = /(?:곤충|벌레|고기|물고기|생선|설치류|쥐|새|사슴|영양|가젤|물범|물개|크릴|플랑크톤|연체동물|갑각류|지렁이|개구리|뱀|도마뱀|무척추동물|척추동물|insects?|fish|meat|carrion|rodents?|birds?|mollusks?|crustaceans?|krill|squid|worms?|frogs?|lizards?|snakes?)/i;
    const hasPlant = plantRe.test(sents), hasMeat = meatRe.test(sents);
    if (hasPlant && hasMeat) return { vl: '잡식', sb: '' };
    if (hasPlant) return { vl: '초식', sb: '' };
    if (hasMeat) return { vl: '육식', sb: '' };
    return null;
  }
  function dietDetail(text, dietVl) {
    if (!text) return '';
    const t = String(text).replace(/\s+/g, ' ');
    const sents = splitSentences(t).filter((s) => /먹|사냥|포식|잡아|feeding|feeds?|prey|diet/i.test(s)).slice(0, 8).join(' ');
    if (!sents) return '';
    const plantWords = ['풀', '풀잎', '나뭇잎', '열매', '대나무', '식물', '씨앗', '수액', '과일', '해조류', '해초', '뿌리', '꽃'];
    const meatWords = ['곤충', '벌레', '고기', '물고기', '설치류', '사슴', '영양', '가젤', '물범', '물개', '크릴', '플랑크톤', '연체동물', '갑각류', '지렁이', '무척추동물', '척추동물', '꿀'];
    let foodWords = plantWords.concat(meatWords);
    if (dietVl === '초식') foodWords = plantWords;
    else if (dietVl === '육식') foodWords = meatWords;
    else if (dietVl === '여과섭식') foodWords = ['크릴', '플랑크톤', '물고기', '새우'];
    const found = [];
    foodWords.forEach((w) => { if (found.length < 5 && sents.indexOf(w) >= 0) found.push(w); });
    const cleaned = found.filter((w) => !found.some((x) => x !== w && x.indexOf(w) >= 0)).slice(0, 4);
    return cleaned.join(' · ');
  }

  function parseHabitat(text) {
    if (!text) return '';
    const t = String(text).replace(/\s+/g, ' ');
    const S = splitSentences(t);
    const clean = (s) => String(s).replace(/\([^)]*\)/g, ' ').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').trim();
    const tidy = (out) => {
      let x = String(out || '').replace(/^.*?(?:주로|주로는|서식지?는|분포는|모식종은|또는)\s*/, '');
      x = x.replace(/^[가-힣A-Za-z0-9·,\-\s]{2,18}?(?:은|는|이|가|도)\s+/, '');
      x = x.replace(/^[에의]\s*/, '').replace(/[.!?。]$/, '').replace(/\s+/g, ' ').trim();
      return x;
    };
    const ok = (x) => x.length >= 2 && x.length <= 44 && !/년|시대|화석|만\s*년/.test(x);
    const scan = (strongOnly) => {
      for (const raw of S) {
        const sent = clean(raw);
        if (!sent) continue;
        // 지질 시대 문장은 앞쪽의 분포 절만 살리고 "…년 전" 이후는 자른다
        const cutAt = sent.search(/년 전|mya|million years|화석/i);
        const usable = (cutAt >= 0 ? sent.slice(0, cutAt) : sent).trim();
        if (!usable) continue;
        const hitWord = strongOnly ? /서식|분포|자생/.test(usable) : /산다|살아간다|살고/.test(usable);
        if (!hitWord) continue;
        let out = '';
        let m = usable.match(/([가-힣A-Za-z][가-힣A-Za-z·,\-\s]{1,60}?)\s*(?:에|에서)\s*(?:서식|분포|자생|산다|살아간다|살고)/);
        if (m) out = tidy(m[1]);
        if (!out) {
          m = usable.match(/([가-힣A-Za-z][가-힣A-Za-z·,\-\s]{1,44}?)\s*(?:을|를)\s*(?:서식지|주\s*서식지|터전)로/);
          if (m) out = tidy(m[1]);
        }
        if (!out) {
          m = usable.match(/(?:서식지?는|분포(?:는| 지역은)?|서식\s*지역은)\s*([^.!?。]{2,42})/);
          if (m) out = tidy(m[1]);
        }
        if (ok(out)) return out;
      }
      return '';
    };
    const strong = scan(true);
    if (strong) return strong;
    const weak = scan(false);
    if (weak) return weak;
    const m2 = t.match(/(?:^|[.!?。]\s*|에\s+)([가-힣A-Za-z]{2,12}(?:\s*[·,]\s*[가-힣A-Za-z]{2,12})*)\s*(?:지역)?에서\s*서식(?:했던|하는|한다)/);
    if (m2) { const x = tidy(m2[1]); if (ok(x)) return x; }
    return '';
  }

  /* ───── 실시간 상세 조립 ───── */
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
  function buildTaxFromGbif(rec, speciesName) {
    if (!rec) return [];
    const map = [['kingdom', '계'], ['phylum', '문'], ['class', '강'], ['order', '목'], ['family', '과'], ['genus', '속']];
    const out = [];
    map.forEach(([k, rk]) => {
      const v = rec[k];
      if (v && !/^(NO_|UNKNOWN)/i.test(v)) out.push(taxLine(rk, GLOSSARY[v] ? GLOSSARY[v] + ' ' + v : v));
    });
    const sp = rec.species || rec.canonicalName || speciesName;
    if (sp) out.push(taxLine('종', sp));
    return out;
  }

  async function buildLiveDetail(cand) {
    const key = cand && cand.key;
    const cached = getDetailCache(key);
    if (cached) return Object.assign({}, cached, { cached: true });

    const out = Object.assign({}, cand, {
      live: true, notes: [], sources: Array.isArray(cand.src) ? cand.src.slice() : [], extra: {}, summary: '',
      tax: [], specs: {}, iucn: cand.iucn || null, era: cand.era || '현대 · 현존', translation: 'none'
    });
    out.sourceList = [];
    const addSource = (id, label, ico, url) => {
      if (out.sourceList.every((s) => s.id !== id)) out.sourceList.push({ id, label, ico, url: url || '' });
    };
    if (cand.src && cand.src.indexOf('한국어 위키백과') >= 0) addSource('kw', '한국어 위키백과', 'kw', cand.koUrl || '');
    if (cand.src && cand.src.indexOf('iNaturalist') >= 0) addSource('in', 'iNaturalist', 'in', cand.inatId ? 'https://www.inaturalist.org/taxa/' + cand.inatId : '');
    if (cand.src && cand.src.indexOf('PBDB') >= 0) addSource('pb', 'PBDB', 'pb', cand.pbdb && cand.pbdb.oid ? 'https://paleobiodb.org/classic/checkTaxonInfo?taxon_no=' + String(cand.pbdb.oid).replace('txn:', '') : '');
    if (cand.src && cand.src.indexOf('영어 위키백과') >= 0) addSource('en', '영어 위키백과', 'w', cand.enUrl || '');
    if (cand.src && cand.src.indexOf('위키미디어 공용') >= 0) addSource('wc', '위키미디어 공용', 'wc', '');

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      out.summary = cand.desc || cand.summary || '오프라인 상태예요. 인터넷에 연결되면 자세한 설명을 불러올 수 있어요.';
      out.specs = {
        habitat: { vl: '인터넷 연결 후 확인', sb: '' },
        size: { vl: cand.sizeText || '크기 정보 없음', sb: '' },
        diet: { vl: '인터넷 연결 후 확인', sb: '' },
        era: { vl: out.era, sb: out.extinct ? '화석으로 남은 선사 생물' : '현재 지구에 살아요' }
      };
      out.translation = 'offline';
      return out;
    }

    // 1) iNaturalist 상세 (분류 사슬 · IUCN · 사진)
    let inat = null;
    if (cand.inatId) {
      try {
        const d = await fetchJSON('https://api.inaturalist.org/v1/taxa/' + cand.inatId + '?locale=ko', 8500);
        inat = d && d.results && d.results[0];
      } catch (e) { inat = null; }
    }
    if (inat) {
      const cs = inat.conservation_status || {};
      if ((cs.status || '').toUpperCase()) out.iucn = cs.status.toUpperCase();
      if (inat.extinct) out.extinct = true;
      const ph = inat.default_photo || {};
      if (ph.medium_url) {
        out.img = largePhoto(ph.medium_url);
        out.credit = (ph.attribution_name || ph.attribution || '').replace(/\s+/g, ' ').trim() + (ph.license_code ? ' · ' + ph.license_code.toUpperCase() : '');
      }
      if (inat.preferred_common_name && (hasKo(inat.preferred_common_name) || !hasKo(out.name))) out.name = inat.preferred_common_name;
      out.sci = inat.name || out.sci;
      out.obs = inat.observations_count || out.obs;
      if (inat.wikipedia_summary && !cand.koDesc) out.inatSummary = cleanExtract(inat.wikipedia_summary);
      out.tax = buildTaxFromInat(inat.ancestors, out.name, out.sci);
    }

    // 2) 한국어 위키백과 전체 본문
    let koIntro = cand.koDesc || '';
    let koFull = '';
    if (cand.wikiTitle) {
      try {
        const f = await wikiFull('ko', cand.wikiTitle);
        if (f) {
          if (f.intro && f.intro.length > koIntro.length) koIntro = f.intro;
          koFull = (f.full || '').slice(0, 26000);
        }
      } catch (e) { /* 요약 유지 */ }
    }
    if (!koFull) koFull = cand.rawExtract || koIntro;
    if (!koIntro && koFull) koIntro = cleanExtract(koFull);

    const preferLarge = !!out.extinct;
    let size = parseSize(koFull, { preferLarge });
    let weight = parseWeight(koFull);
    let diet = parseDiet(koFull);
    let habitat = parseHabitat(koFull);

    // 3) 영어 위키백과: 설명이 짧거나, 선사 생물이거나, 크기·무게·식성·서식지가 비었을 때 보강
    let enText = cand.enDesc || '';
    let enUrl = cand.enUrl || '';
    let enFullText = '';
    const needEn = !koIntro || koIntro.length < 90 || out.extinct || (!size && !weight) || !diet || !habitat;
    if (needEn) {
      const titleTry = [out.sci, out.enName, cand.enName, cand.sci].filter((t, i, a) => t && !hasKo(t) && a.indexOf(t) === i);
      const tried = new Set();
      for (const tt of titleTry.slice(0, 3)) {
        if (!tt || tried.has(tt.toLowerCase())) continue;
        tried.add(tt.toLowerCase());
        try {
          const s = await enSummary(tt);
          if (s && s.extract && s.extract.length > enText.length) {
            enText = s.extract; enUrl = s.url;
            if (!out.img && s.thumb) out.img = s.thumb;
          }
        } catch (e) { /* 다음 제목 */ }
        if (enText && enText.length > 120) break;
      }
      if (!enText && out.inatSummary) enText = out.inatSummary;
      const stillNeed = (!size && !weight) || !diet || !habitat;
      if (stillNeed) {
        const fullTitle = (out.sci || out.enName || cand.enName || '').trim();
        if (fullTitle && !hasKo(fullTitle)) {
          try {
            const ef = await wikiFull('en', fullTitle);
            if (ef && ef.full) enFullText = ef.full.slice(0, 26000);
          } catch (e) { /* 무시 */ }
        }
      }
    }
    const enAll = (enFullText || enText || '').trim();
    if (!size && enAll) size = parseSize(enAll, { preferLarge });
    if (!weight && enAll) weight = parseWeight(enAll);
    if (!diet && enAll) diet = parseDiet(enAll);
    if (!habitat && enAll) {
      const hm = enAll.match(/(?:habitat|found in|native to|inhabits?|lives? in|occurs? in|endemic to)\s+([^.!?;,]{4,60})/i);
      if (hm) {
        try {
          const tr = await translateBlock(hm[1]);
          habitat = (tr.ok ? tr.text : hm[1]).replace(/[.,]$/, '').slice(0, 46);
        } catch (e) { habitat = hm[1].replace(/[.,]$/, '').slice(0, 46); }
      }
    }
    let eraText = out.extinct ? (extractEra(koFull) || extractEra(enAll)) : '';
    if (enUrl) addSource('en', '영어 위키백과', 'w', enUrl);
    if (!out.credit) {
      if (out.img && out.img.indexOf('inaturalist') >= 0) out.credit = 'iNaturalist';
      else if (out.img && out.img.indexOf('wikimedia') >= 0) out.credit = '위키미디어 공용';
      else if (out.img) out.credit = out.credit || '';
    }
    if (!out.img) {
      const photoQuery = out.sci || out.enName || out.name;
      const cp = await commonsPhoto(photoQuery).catch(() => '');
      if (cp) { out.img = cp; out.credit = '위키미디어 공용'; addSource('wc', '위키미디어 공용', 'wc', ''); }
    }

    // 4) 소개·관찰 노트
    let bodyText = '';
    const koreanBody = koFull || koIntro;
    if (koreanBody && koreanBody.length >= 30) {
      bodyText = koreanBody; out.translation = 'ko';
    } else if (enAll) {
      const clipped = enAll.length > 1300 ? enAll.slice(0, 1250) : enAll;
      const tr = await translateBlock(clipped);
      if (tr.ok && tr.translated) { bodyText = tr.text; out.translation = 'translated'; }
      else {
        bodyText = clipped; out.translation = 'fallback';
        out.extra.terms = (tr.terms && tr.terms.length) ? tr.terms : glossaryTerms(clipped);
      }
    } else if (koreanBody) { bodyText = koreanBody; out.translation = 'ko'; }
    const cleanBody = bodyText.replace(/^.*?(?:은|는)\s*(?:다음과 같다|다음을 가리킨다)\.?\s*/, '').replace(/\s+/g, ' ').trim();
    const sents = splitSentences(cleanBody);
    const goodSent = (s) => s && s.length > 12 && s.length < 220 && !/^==|위키백과|이 문서는|이 글은|출처/.test(s);
    if (sents.length) {
      const good = sents.filter(goodSent);
      out.summary = (good.slice(0, 2).join(' ') || cleanBody).slice(0, 320);
      out.notes = good.slice(2, 8).map((s) => s.length > 150 ? s.slice(0, 148) + '…' : s).filter(Boolean).slice(0, 3);
      if (!out.notes.length && good.length > 1) out.notes = [good[good.length - 1].slice(0, 150)];
    } else if (cleanBody) {
      out.summary = cleanBody.slice(0, 280);
    }
    if (out.translation === 'fallback') {
      out.notes = (out.extra.terms || []).slice(0, 4).map((t) => '영어 용어 풀이 · ' + t);
    }

    // 5) 시대 · 스펙
    if (out.extinct) out.era = eraText || out.era || '선사 생물 · 멸종';
    if (!habitat) habitat = '서식지 정보는 위키백과 원문 참고';
    const dietDetailText = diet ? dietDetail(koreanBody, diet.vl) : '';
    out.specs = {
      habitat: { vl: habitat, sb: '' },
      size: size ? { vl: size.sizeText, sb: weight ? ('몸무게 ' + weight) : '' } : { vl: weight ? ('무게 ' + weight) : '크기 정보 없음', sb: '' },
      diet: { vl: diet ? diet.vl : '식성 정보는 원문 참고', sb: dietDetailText || (diet && diet.sb) || '' },
      era: { vl: out.era || '현대 · 현존', sb: out.extinct ? '화석으로 남은 선사 생물' : '현재 지구에 살아요' }
    };
    if (size) {
      out.sizeM = size.sizeM; out.sizeLabel = size.label; out.sizeText = size.sizeText;
      out.sizeSub = weight ? ('몸무게 ' + weight) : '';
    } else if (weight) {
      out.sizeText = '무게 ' + weight;
    }

    // 6) 분류 체계 보완 (PBDB · GBIF)
    if (out.pbdb) {
      const pbTax = buildTaxFromPbdb(out.pbdb, out.name);
      if (out.extinct && pbTax.length >= 4) out.tax = pbTax;
      else if (!out.tax.length && pbTax.length) out.tax = pbTax;
      if (out.extinct && (!out.era || /현존|멸종$|선사 생물/.test(out.era))) {
        const e = pbdbEra(out.pbdb);
        if (e) { out.era = e; out.specs.era.vl = e; }
      }
      if (!out.sci && out.pbdb.nam) out.sci = out.pbdb.nam;
    }
    if (!out.tax.length) {
      const gname = out.sci || out.enName || cand.enName || '';
      if (gname && !hasKo(gname)) {
        const gm = await gbifMatch(gname).catch(() => null);
        if (gm) {
          out.tax = buildTaxFromGbif(gm, out.name);
          addSource('gbif', 'GBIF', 'wc', 'https://www.gbif.org/species/' + gm.usageKey);
          if (!out.sci && gm.canonicalName) out.sci = gm.canonicalName;
        }
      }
    }
    if (!out.tax.length && out.sci) out.tax = [taxLine('종', out.name + ' ' + out.sci)];
    if (out.iucn && !/^(LC|NT|VU|EN|CR|DD|NE)$/.test(out.iucn)) out.iucn = null;
    if (out.extinct) out.iucn = null;
    delete out.loading;

    try { setDetailCache(key, out); updateSearchCacheCandidate(key, out); } catch (e) { /* 캐시 저장 실패해도 표시 */ }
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
    searchLive, buildLiveDetail, translateBlock, parseSize, parseWeight, parseDiet, parseHabitat, sizeCompare, pbdbEra,
    extractSci, extractEnName, extractEra, cleanExtract, cleanPlain, largePhoto, wikiThumb, commonsPhoto, gbifMatch, isBioWiki,
    jamoSimilarity, normalizeKoSpelling, spellingVariants, chosungOf, decomposeJamo,
    GLOSSARY, STAGES
  };
})();
