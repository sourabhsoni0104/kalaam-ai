// Turns spoken or typed Hindi, English or Hinglish into answers for schemes.js.
// Runs entirely on the device; pure functions, tested in test/voice.test.js.

const HINDI_NUMBERS = ('एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस '
  + 'इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस '
  + 'इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ '
  + 'इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी').split(' ');

/** Lower case, Western digits, no punctuation; nukta and nasal spellings merged. */
function normalise(text) {
  const plain = (s) => s.normalize('NFD').replace(/\u093c/g, '').replace(/\u0901/g, '\u0902');
  let s = plain(text.toLowerCase()).replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966);
  s = s.replace(/(\d),(?=\d)/g, '$1').replace(/₹|rs\.?(?=\s*\d)/g, ' ');
  s = s.replace(/(\d)(?=[a-z\u0904-\u0939])/g, '$1 ');
  // Keep clause marks as " | " so that "no land, has a bank account" is read as two facts.
  s = s.replace(/[,;।\n]|\.(?!\d)/g, ' | ').replace(/[^\p{L}\p{M}\p{N}.|]+/gu, ' ');
  s = ` ${s} `.replace(/ (and|but|aur|lekin|magar|par|और|लेकिन|मगर) /g, ' | ');
  const words = new Map(HINDI_NUMBERS.map((w, i) => [plain(w), i + 1]));
  return s.split(/\s+/).filter(Boolean).map((w) => words.get(w) ?? w).join(' ');
}

const END_OF_FACT = new Set('hai hain hoon hun hu है हैं हूं'.split(' '));
/** One fact per clause. Speech has no commas, so a verb such as "hai" also ends one, unless "nahi" follows it. */
function clausesOf(text) {
  const words = normalise(text).split(' ');
  return words.map((w, i) => (END_OF_FACT.has(w) && !has(words[i + 1] ?? '', NO_WORDS) ? `${w} |` : w)).join(' ')
    .split('|').map((c) => c.trim()).filter(Boolean);
}

const has = (clause, words) => words.split('/').some((w) => ` ${clause} `.includes(` ${normalise(w)} `));

const NO_WORDS = "nahi/nahin/nhi/na/no/not/none/without/don't/dont/don t/doesn t/nope/नहीं/ना/नही/बिना";
const YES_WORDS = 'yes/yeah/haan/han/ha/ji/hai/yep/हाँ/हां/जी/है';

const WORDS = {
  gender: { f: 'woman/female/aurat/mahila/ladki/girl/widow/vidhwa/housewife/gharwali/महिला/औरत/लड़की/विधवा/गृहिणी', m: 'man/male/aadmi/admi/purush/mard/ladka/पुरुष/आदमी/मर्द/लड़का', o: 'transgender/kinnar/किन्नर/ट्रांसजेंडर/अन्य' },
  area: { rural: 'village/gaon/gaanv/gao/gram/dehat/rural/गाँव/गांव/ग्राम/देहात', urban: 'city/town/shahar/sheher/shehar/urban/शहर/नगर' },
  work: {
    govt: 'government job/govt job/sarkari naukri/sarkari/सरकारी नौकरी/सरकारी', private: 'company/private job/office/कंपनी/कम्पनी/प्राइवेट',
    student: 'student/padhai/padhta/padhti/college/school/chhatra/छात्र/छात्रा/पढ़ाई/पढ़ता/पढ़ती/विद्यार्थी',
    business: 'business/shop/dukaan/dukan/dukandar/vyapar/dhandha/दुकान/दुकानदार/व्यापार/धंधा/कारोबार',
    farm: 'farmer/farming/farm/kisan/kisaan/kheti/किसान/खेती/कृषि', labour: 'labour/labourer/labor/laborer/worker/daily wage/mazdoor/majdoor/mazdoori/majdoori/driver/maid/मजदूर/मज़दूरी/दिहाड़ी/ड्राइवर',
    other: 'unemployed/housewife/gharwali/homemaker/berozgar/retired/बेरोज़गार/गृहिणी/घर पर',
  },
  group: { sc: 'sc/scheduled caste/dalit/एससी/दलित/अनुसूचित जाति', st: 'st/scheduled tribe/adivasi/tribal/एसटी/आदिवासी/अनुसूचित जनजाति', obc: 'obc/other backward/ओबीसी/पिछड़ा वर्ग', min: 'minority/alpsankhyak/अल्पसंख्यक', gen: 'general/samanya/सामान्य/जनरल' },
};
const TOPIC = {
  bank: 'bank/khata/account/बैंक/खाता', gas: 'gas/lpg/cylinder/ujjwala/गैस/सिलेंडर/एलपीजी', tax: 'tax/income tax/itr/aaykar/टैक्स/आयकर',
  house: 'pucca house/pakka makan/pakka ghar/pucca/pakka/own house/apna ghar/apna makan/makan/पक्का मकान/पक्का घर/पक्का/मकान/अपना घर',
  girl: 'daughter/daughters/beti/betiyan/bachchi/little girl/बेटी/बेटियाँ/बच्ची',
};
const LAND_WORDS = 'land/zameen/zamin/jameen/jamin/khet/acre/acres/bigha/hectare/ज़मीन/खेत/एकड़/बीघा/हेक्टेयर';
const RENT_WORDS = 'rent/rented/lease/sharecropper/tenant/kiraye/kiraya/batai/bataidar/किराये/किराए/बटाई/बटाईदार';
const YEARS = '(?:years?|yrs?|saal|sal|varsh|baras|साल|वर्ष|बरस)';

const DURATION_AFTER = /^ (?:se|ago|pehle|pahle|of|से|पहले)(?= |$)/;
const DURATION_BEFORE = /(?:^| )(?:for|since|last|past|pichle|पिछले) $/;
/** An age said in this clause. "5 saal se" and "for 5 years" say how long, not how old. */
function ageIn(clause) {
  for (const m of clause.matchAll(new RegExp(`(?:^| )(\\d+) ${YEARS}(?= |$)`, 'g'))) {
    if (!DURATION_AFTER.test(clause.slice(m.index + m[0].length)) && !DURATION_BEFORE.test(`${clause.slice(0, m.index)} `)) return Number(m[1]);
  }
  const bare = clause.match(/(?:^| )(?:umar|umr|age|उम्र|आयु)(?: is)? (\d+)(?= |$)/) || clause.match(/(?:^| )i am (\d+)$/);
  return bare ? Number(bare[1]) : undefined;
}
const SELF = 'main/mein/meri umar/hoon/hun/hu/i/i am/my age/मैं/हूँ/मेरी उम्र';

const SARKARI_PLACE = /(?:sarkari|government|govt|सरकारी) (?=(?:school|college|university|hospital|aspatal|yojana|स्कूल|कॉलेज|विद्यालय|अस्पताल|योजना)(?: |$))/g;
/** The person's own work. "Sarkari school" is a place, and a teacher is not a student. */
function workIn(clause) {
  if (has(clause, 'teacher/shikshak/adhyapak/शिक्षक/शिक्षिका/अध्यापक/अध्यापिका')) return has(clause, 'government/govt/sarkari/सरकारी') ? 'govt' : undefined;
  return pick(clause.replace(SARKARI_PLACE, ''), WORDS.work);
}

const pick = (clause, options) => Object.keys(options).find((k) => has(clause, options[k]));

function yearlyIncome(clause) {
  const m = clause.match(/(\d+(?:\.\d+)?) ?(lakhs?|lacs?|lac|लाख|thousand|hazaar|hazar|हजार|k|crore|करोड)?(?= |$)/);
  if (!m) return undefined;
  const unit = m[2] || '';
  const factor = /^(la|लाख)/.test(unit) ? 1e5 : /^(cr|करोड)/.test(unit) ? 1e7 : unit ? 1e3 : 1;
  const monthly = has(clause, 'month/monthly/mahina/mahine/mahina/maheena/maheene/महीना/महीने/महीने में/मासिक');
  return m[1] * factor * (monthly ? 12 : 1);
}
const band = (rupees) => (rupees <= 180000 ? 'a' : rupees <= 300000 ? 'b' : rupees <= 900000 ? 'c' : 'd');

/**
 * Returns only the answers that were actually said, e.g. { age: 35, land: 'own' }.
 * `asked` is the id of the question just put to the person, so a bare "yes" or "35" counts.
 */
function understand(text, asked) {
  const found = {};
  const put = (id, value) => { if (value !== undefined && found[id] === undefined) found[id] = value; };
  const clauses = clausesOf(text);
  let aboutGirl = false; // "do beti hain, 12 aur 6 saal ki": the ages come after the word
  for (const c of clauses) {
    const negative = has(c, NO_WORDS);
    const age = ageIn(c);
    const money = has(c, 'income/earn/earning/salary/kamai/kamata/kamati/kamate/aay/aamdani/lakh/lakhs/lac/hazar/hazaar/thousand/rupees/rupaye/rupay/आय/कमाई/कमाता/कमाती/कमाते/आमदनी/लाख/हज़ार/रुपये/रुपए');

    aboutGirl = has(c, TOPIC.girl) || (aboutGirl && !has(c, SELF));
    if (aboutGirl && (has(c, TOPIC.girl) || age !== undefined)) { // "8 saal ki beti" is the daughter's age, not the speaker's
      if (negative) put('girl', 'n');
      else if (age !== undefined) put('girl', age < 10 ? 'y' : 'n');
      else if (asked === 'girl') put('girl', 'y');
    } else if (!money) put('age', age);

    if (has(c, LAND_WORDS)) {
      if (has(c, RENT_WORDS)) put('land', 'rent');
      else if (negative || has(c, 'landless/bhoomiheen/भूमिहीन')) put('land', 'none');
      else put('land', 'own');
    } else if (has(c, 'landless/bhoomiheen/भूमिहीन')) put('land', 'none');

    if (has(c, TOPIC.tax)) put('tax', negative ? 'n' : 'y');
    else if (money && !has(c, LAND_WORDS)) { const y = yearlyIncome(c); if (y !== undefined) put('income', band(y)); }
    if (has(c, 'kachcha/kaccha/kutcha/jhopdi/कच्चा/झोपड़ी')) put('house', 'n');
    else if (has(c, TOPIC.house)) put('house', negative ? 'n' : 'y');
    if (has(c, TOPIC.gas)) put('gas', negative ? 'n' : 'y');
    if (has(c, TOPIC.bank)) put('bank', negative ? 'n' : 'y');

    for (const id of ['gender', 'area', 'group', 'work']) {
      if (id === 'gender' && has(c, TOPIC.girl)) continue;
      if (!negative) put(id, id === 'work' ? workIn(c) : pick(c, WORDS[id]));
    }
  }
  if (asked && found[asked] === undefined) {
    const all = clauses.join(' ');
    const number = all.match(/\d+/);
    if (asked === 'age' && number) put('age', Number(number[0]));
    else if (asked === 'income' && number) { const y = yearlyIncome(all); if (y >= 1000) put('income', band(y)); }
    else if (['tax', 'house', 'gas', 'bank', 'girl'].includes(asked)) {
      if (has(all, NO_WORDS)) put(asked, 'n'); else if (has(all, YES_WORDS)) put(asked, 'y');
    } else if (asked === 'land') {
      if (has(all, RENT_WORDS)) put('land', 'rent'); else if (has(all, NO_WORDS)) put('land', 'none'); else if (has(all, `${YES_WORDS}/apni/own/अपनी`)) put('land', 'own');
    } else if (asked === 'work' && has(all, NO_WORDS)) put('work', 'other');
  }
  if (found.age > 120) delete found.age;
  return found;
}

/** 'skip', 'stop' or undefined. Only whole short replies count as commands. */
function command(text) {
  const s = normalise(text).replace(/\|/g, '').trim();
  if (['skip', 'next', 'pata nahi', 'don t know', 'chhodo', 'chodo', 'aage', 'छोड़ो', 'आगे', 'पता नहीं'].map(normalise).includes(s)) return 'skip';
  if (['stop', 'band karo', 'bas', 'ruko', 'बंद करो', 'बस', 'रुको'].map(normalise).includes(s)) return 'stop';
  return undefined;
}

if (typeof module !== 'undefined') module.exports = { understand, command, normalise };
