// Questions and eligibility rules. No DOM here, so test/schemes.test.js can run it.
// All text is [English, Hindi]. Rules last checked: December 2026.
// A rule returns 'yes', 'no' or 'check' plus the reason. An unanswered question never
// produces a 'no', and 'yes' always means "likely", because offices decide on records.

const QUESTIONS = [
  { id: 'age', q: ['How old are you?', 'आपकी उम्र कितनी है?'], type: 'number' },
  { id: 'gender', q: ['You are', 'आप हैं'], opts: { f: ['Woman', 'महिला'], m: ['Man', 'पुरुष'], o: ['Other', 'अन्य'] } },
  { id: 'area', q: ['Where do you live?', 'आप कहाँ रहते हैं?'], opts: { rural: ['Village', 'गाँव'], urban: ['Town or city', 'शहर'] } },
  { id: 'work', q: ['What do you do?', 'आप क्या काम करते हैं?'], opts: { farm: ['Farming', 'खेती'], labour: ['Daily or informal work', 'मज़दूरी / असंगठित काम'], business: ['Own small business', 'अपना छोटा काम'], student: ['Student', 'पढ़ाई'], govt: ['Government job', 'सरकारी नौकरी'], private: ['Company job', 'कंपनी में नौकरी'], other: ['Home or not working', 'घर पर / काम नहीं'] } },
  { id: 'land', q: ['Farm land', 'खेती की ज़मीन'], opts: { own: ['Family owns some', 'परिवार की अपनी है'], rent: ['Rented or shared', 'किराये / बटाई पर'], none: ['None', 'नहीं है'] } },
  { id: 'income', q: ['Family income in a year', 'परिवार की सालाना आय'], opts: { a: ['Up to ₹1.8 lakh', '₹1.8 लाख तक'], b: ['₹1.8 to 3 lakh', '₹1.8 से 3 लाख'], c: ['₹3 to 9 lakh', '₹3 से 9 लाख'], d: ['Above ₹9 lakh', '₹9 लाख से ज़्यादा'] } },
  { id: 'tax', q: ['Does anyone in the family pay income tax?', 'क्या परिवार में कोई आयकर देता है?'], opts: { y: ['Yes', 'हाँ'], n: ['No', 'नहीं'] } },
  { id: 'house', q: ['Does the family own a pucca house?', 'क्या परिवार का अपना पक्का मकान है?'], opts: { y: ['Yes', 'हाँ'], n: ['No', 'नहीं'] } },
  { id: 'gas', q: ['Is there an LPG connection at home?', 'क्या घर में गैस कनेक्शन है?'], opts: { y: ['Yes', 'हाँ'], n: ['No', 'नहीं'] } },
  { id: 'bank', q: ['Do you have a bank account?', 'क्या आपका बैंक खाता है?'], opts: { y: ['Yes', 'हाँ'], n: ['No', 'नहीं'] } },
  { id: 'girl', q: ['Is there a daughter under 10?', 'क्या 10 साल से छोटी बेटी है?'], opts: { y: ['Yes', 'हाँ'], n: ['No', 'नहीं'] } },
  { id: 'group', q: ['Category', 'वर्ग'], opts: { sc: ['SC', 'एससी'], st: ['ST', 'एसटी'], obc: ['OBC', 'ओबीसी'], min: ['Minority', 'अल्पसंख्यक'], gen: ['General', 'सामान्य'] } },
];

const yes = (en, hi) => ({ s: 'yes', why: [en, hi] });
const no = (en, hi) => ({ s: 'no', why: [en, hi] });
const check = (en, hi) => ({ s: 'check', why: [en, hi] });
const ask = (...ids) => ({ s: 'check', needs: ids, why: ['Answer a few more questions to see this.', 'यह जानने के लिए कुछ और सवालों के जवाब दें।'] });
/** The first unanswered question among ids, as a result; or undefined. */
const missing = (a, ...ids) => { const m = ids.filter((id) => a[id] === undefined); return m.length ? ask(...m) : undefined; };

const AADHAAR = ['Aadhaar', 'आधार'], BANK = ['Bank passbook', 'बैंक पासबुक'], LAND = ['Land record (khasra, khatauni)', 'ज़मीन के कागज़ (खसरा, खतौनी)'];
const INCOME = ['Income certificate', 'आय प्रमाण पत्र'], CASTE = ['Caste certificate, if it applies', 'जाति प्रमाण पत्र, यदि लागू हो'], RATION = ['Ration card', 'राशन कार्ड'];

const SCHEMES = [
  { id: 'jandhan', name: ['PM Jan Dhan account', 'पीएम जन धन खाता'], gives: ['Zero-balance bank account with a RuPay card', 'ज़ीरो बैलेंस खाता और रुपे कार्ड'], url: 'https://pmjdy.gov.in', docs: [AADHAAR],
    rule: (a) => missing(a, 'bank') || (a.bank === 'n' ? yes('You have no bank account. Open this first, because most benefits are paid into one.', 'आपका बैंक खाता नहीं है। पहले यही खुलवाएँ, ज़्यादातर लाभ खाते में ही आते हैं।') : no('You already have a bank account.', 'आपका बैंक खाता पहले से है।')) },
  { id: 'ayushman', name: ['Ayushman Bharat PM-JAY', 'आयुष्मान भारत पीएम-जय'], gives: ['Hospital cover up to ₹5 lakh a year', 'साल में ₹5 लाख तक अस्पताल का इलाज'], url: 'https://beneficiary.nha.gov.in', docs: [AADHAAR, RATION],
    rule: (a) => a.age >= 70 ? yes('Everyone aged 70 or over qualifies, whatever their income. Ask for the Vay Vandana card.', '70 साल या ज़्यादा उम्र के सभी लोग पात्र हैं, आय कुछ भी हो। वय वंदना कार्ड माँगें।')
      : a.income === 'c' || a.income === 'd' ? check('Under 70, it depends on a government list. At your income it is less likely, but some states cover more families.', '70 से कम उम्र में यह सरकारी सूची पर निर्भर है। आपकी आय पर संभावना कम है, पर कुछ राज्य ज़्यादा परिवारों को जोड़ते हैं।')
      : check('It depends on whether your family is on the government list. Search your name on the website.', 'यह इस पर निर्भर है कि आपका परिवार सरकारी सूची में है या नहीं। वेबसाइट पर नाम खोजें।') },
  { id: 'gramg', name: ['VB-G RAM G rural work (was MGNREGA)', 'वीबी-जी राम जी रोज़गार (पहले मनरेगा)'], gives: ['Up to 125 days of paid work a year for each rural household', 'हर ग्रामीण परिवार को साल में 125 दिन तक काम'], url: 'https://rural.gov.in', docs: [AADHAAR, BANK, ['Job card (old MGNREGA cards with e-KYC remain valid)', 'जॉब कार्ड (ई-केवाईसी वाला पुराना कार्ड मान्य है)']],
    rule: (a) => a.area === 'urban' ? no('Only for people living in rural areas.', 'यह केवल ग्रामीण इलाकों के लिए है।') : a.age < 18 ? no('You must be 18 or older.', 'उम्र 18 साल या ज़्यादा होनी चाहिए।') : missing(a, 'area', 'age') || yes('Any adult in a village household who is willing to do unskilled manual work can ask. The days are shared by the household.', 'गाँव के परिवार का कोई भी वयस्क जो शारीरिक काम करने को तैयार हो, माँग सकता है। दिन पूरे परिवार के लिए हैं।') },
  { id: 'kisan', name: ['PM Kisan Samman Nidhi', 'पीएम किसान सम्मान निधि'], gives: ['₹6,000 a year in three instalments', 'साल में ₹6,000, तीन किस्तों में'], url: 'https://pmkisan.gov.in', docs: [AADHAAR, LAND, BANK, ['Farmer ID, in states that ask for it', 'किसान आईडी, जिन राज्यों में ज़रूरी हो']],
    rule: (a) => a.land === 'none' || a.land === 'rent' ? no('The family must own farm land in its own name.', 'ज़मीन परिवार के नाम पर होनी चाहिए।') : a.tax === 'y' ? no('Families with an income tax payer are left out.', 'आयकर देने वाले परिवार पात्र नहीं हैं।') : a.work === 'govt' ? check('Most government employees are left out, except the lowest grade.', 'निचले वर्ग को छोड़कर ज़्यादातर सरकारी कर्मचारी पात्र नहीं हैं।') : missing(a, 'land', 'tax') || yes('Your family owns farm land and pays no income tax. Finish e-KYC or the money stops.', 'परिवार की अपनी ज़मीन है और कोई आयकर नहीं देता। ई-केवाईसी ज़रूर करें, वरना पैसा रुक जाता है।') },
  { id: 'fasal', name: ['PM Fasal Bima', 'पीएम फ़सल बीमा'], gives: ['Crop insurance; you pay about 1.5% to 5% of the insured sum', 'फ़सल का बीमा; बीमित राशि का लगभग 1.5% से 5% प्रीमियम'], url: 'https://pmfby.gov.in', docs: [AADHAAR, LAND, BANK, ['Sowing certificate', 'बुवाई प्रमाण पत्र']],
    rule: (a) => a.land === 'none' ? no('Only for people who grow crops.', 'यह केवल फ़सल उगाने वालों के लिए है।') : missing(a, 'land') || (a.land === 'own' ? yes('You can insure notified crops before the season cut-off. Check that your state takes part.', 'आख़िरी तारीख़ से पहले अधिसूचित फ़सल का बीमा करा सकते हैं। देखें कि आपका राज्य शामिल है।') : check('Tenants and sharecroppers can join, but need proof such as a tenancy paper.', 'किरायेदार और बटाईदार भी जुड़ सकते हैं, पर किरायेनामे जैसा सबूत चाहिए।')) },
  { id: 'ujjwala', name: ['PM Ujjwala', 'पीएम उज्ज्वला'], gives: ['Gas connection without a deposit', 'बिना जमा राशि गैस कनेक्शन'], url: 'https://pmuy.gov.in', docs: [AADHAAR, RATION, BANK],
    rule: (a) => a.gas === 'y' ? no('Only for homes with no LPG connection.', 'केवल उन घरों के लिए जहाँ गैस कनेक्शन नहीं है।') : a.gender && a.gender !== 'f' ? check('An adult woman in your home can apply in her name.', 'घर की कोई वयस्क महिला अपने नाम से आवेदन कर सकती है।') : a.income === 'd' ? no('It is meant for poor households.', 'यह गरीब परिवारों के लिए है।') : missing(a, 'gas', 'gender', 'age') || (a.age < 18 ? no('You must be 18 or older.', 'उम्र 18 साल या ज़्यादा होनी चाहिए।') : check('An adult woman from a poor household with no gas connection can apply. New connections open in batches, so ask a gas agency.', 'गरीब परिवार की वयस्क महिला, जिसके घर गैस नहीं है, आवेदन कर सकती है। नए कनेक्शन चरणों में खुलते हैं, गैस एजेंसी से पूछें।')) },
  { id: 'awas', name: ['PM Awas (housing)', 'पीएम आवास'], gives: ['Help to build or buy a first pucca house', 'पहला पक्का मकान बनाने या ख़रीदने में मदद'], url: 'https://pmaymis.gov.in', docs: [AADHAAR, INCOME, BANK, ['Declaration that you own no pucca house', 'पक्का मकान न होने का घोषणा पत्र']],
    rule: (a) => a.house === 'y' ? no('No one in the family may own a pucca house anywhere in India.', 'परिवार का भारत में कहीं भी पक्का मकान नहीं होना चाहिए।') : a.area === 'urban' && a.income === 'd' ? no('In towns, family income must be ₹9 lakh a year or less.', 'शहरों में परिवार की आय ₹9 लाख सालाना तक होनी चाहिए।') : missing(a, 'house', 'area') || (a.area === 'rural' ? check('In villages, names come from a survey list. Ask your gram panchayat whether you are on it.', 'गाँवों में नाम सर्वे सूची से आते हैं। ग्राम पंचायत से पूछें कि आपका नाम है या नहीं।') : missing(a, 'income') || yes('You own no pucca house and your income is within the town limit of ₹9 lakh.', 'आपका पक्का मकान नहीं है और आय शहर की सीमा ₹9 लाख के अंदर है।')) },
  { id: 'suraksha', name: ['PM Suraksha Bima', 'पीएम सुरक्षा बीमा'], gives: ['₹2 lakh accident cover for ₹20 a year', '₹20 सालाना में ₹2 लाख का दुर्घटना बीमा'], url: 'https://jansuraksha.gov.in', docs: [AADHAAR, BANK],
    rule: (a) => a.age < 18 || a.age > 70 ? no('For ages 18 to 70.', 'यह 18 से 70 साल की उम्र के लिए है।') : missing(a, 'age', 'bank') || (a.bank === 'y' ? yes('You are 18 to 70 and have a bank account. Ask your bank to switch it on.', 'आपकी उम्र 18 से 70 है और बैंक खाता है। बैंक से इसे चालू करवाएँ।') : check('Open a bank account first.', 'पहले बैंक खाता खुलवाएँ।')) },
  { id: 'jyoti', name: ['PM Jeevan Jyoti Bima', 'पीएम जीवन ज्योति बीमा'], gives: ['₹2 lakh life cover for ₹436 a year', '₹436 सालाना में ₹2 लाख का जीवन बीमा'], url: 'https://jansuraksha.gov.in', docs: [AADHAAR, BANK],
    rule: (a) => a.age < 18 || a.age > 50 ? no('You must join between 18 and 50. Cover can then run to 55.', '18 से 50 साल के बीच जुड़ना होता है। बीमा 55 साल तक चल सकता है।') : missing(a, 'age', 'bank') || (a.bank === 'y' ? yes('You are 18 to 50 and have a bank account.', 'आपकी उम्र 18 से 50 है और बैंक खाता है।') : check('Open a bank account first.', 'पहले बैंक खाता खुलवाएँ।')) },
  { id: 'shram', name: ['PM Shram Yogi Maan-Dhan', 'पीएम श्रम योगी मान-धन'], gives: ['₹3,000 a month pension after 60', '60 के बाद ₹3,000 महीना पेंशन'], url: 'https://maandhan.in', docs: [AADHAAR, BANK],
    rule: (a) => a.age < 18 || a.age > 40 ? no('You must join between 18 and 40.', '18 से 40 साल के बीच जुड़ना होता है।') : a.tax === 'y' ? no('Not for income tax payers.', 'आयकर देने वालों के लिए नहीं है।') : ['govt', 'private', 'student'].includes(a.work) ? no('Only for informal workers without PF or ESI.', 'केवल असंगठित कामगारों के लिए, जिनका पीएफ या ईएसआई नहीं है।') : missing(a, 'age', 'work') || (a.work === 'other' ? check('You need to be earning from informal work.', 'असंगठित काम से कमाई होनी चाहिए।') : check('Your age and work fit. Your own income must also be ₹15,000 a month or less. You pay in monthly until 60.', 'आपकी उम्र और काम सही है। आपकी अपनी आय भी ₹15,000 महीना या कम होनी चाहिए। 60 साल तक हर महीने जमा करना होता है।')) },
  { id: 'mudra', name: ['PM Mudra loan', 'पीएम मुद्रा लोन'], gives: ['Business loan without collateral, up to ₹10 lakh (₹20 lakh for good repeat borrowers)', 'बिना गारंटी कारोबार लोन, ₹10 लाख तक (अच्छे पुराने कर्ज़दारों को ₹20 लाख)'], url: 'https://www.mudra.org.in', docs: [AADHAAR, ['PAN card', 'पैन कार्ड'], BANK, ['Simple business plan', 'काम की छोटी योजना']],
    rule: (a) => a.age < 18 ? no('You must be 18 or older.', 'उम्र 18 साल या ज़्यादा होनी चाहिए।') : missing(a, 'work') || (a.work === 'business' ? yes('You run a small business. The bank still decides on the loan, and it must be repaid.', 'आपका अपना छोटा काम है। लोन का फ़ैसला बैंक करता है और इसे चुकाना होता है।') : check('Open to anyone starting or running a small non-farm business. This is a loan, not a grant.', 'जो भी खेती के अलावा छोटा काम शुरू करे या चलाए। यह कर्ज़ है, अनुदान नहीं।')) },
  { id: 'nsp', name: ['National scholarships', 'राष्ट्रीय छात्रवृत्ति'], gives: ['Many school and college scholarships on one website', 'स्कूल और कॉलेज की कई छात्रवृत्तियाँ एक वेबसाइट पर'], url: 'https://scholarships.gov.in', docs: [AADHAAR, INCOME, CASTE, ['Last marksheet', 'पिछली मार्कशीट'], BANK],
    rule: (a) => a.work && a.work !== 'student' ? check('For students. Children in your family may qualify.', 'यह छात्रों के लिए है। आपके परिवार के बच्चे पात्र हो सकते हैं।') : a.income === 'd' ? no('Most have an income limit below ₹9 lakh.', 'ज़्यादातर में आय सीमा ₹9 लाख से कम है।') : missing(a, 'work') || check('Each scholarship has its own limits for income, marks and category. Many stop at ₹2.5 lakh family income.', 'हर छात्रवृत्ति की आय, अंक और वर्ग की अपनी शर्तें हैं। कई में आय सीमा ₹2.5 लाख है।') },
  { id: 'sukanya', name: ['Sukanya Samriddhi', 'सुकन्या समृद्धि'], gives: ['Savings account for a daughter, 8.2% interest (Oct to Dec 2026)', 'बेटी के लिए बचत खाता, 8.2% ब्याज (अक्तूबर से दिसंबर 2026)'], url: 'https://www.indiapost.gov.in', docs: [["Daughter's birth certificate", 'बेटी का जन्म प्रमाण पत्र'], ["Parent's Aadhaar and PAN", 'माता-पिता का आधार और पैन']],
    rule: (a) => missing(a, 'girl') || (a.girl === 'y' ? yes('You can open one at a post office or bank before she turns 10.', 'बेटी के 10 साल की होने से पहले डाकघर या बैंक में खुलवा सकते हैं।') : no('The account must be opened before a daughter turns 10.', 'खाता बेटी के 10 साल की होने से पहले खुलता है।')) },
  { id: 'svamitva', name: ['SVAMITVA property card', 'स्वामित्व संपत्ति कार्ड'], gives: ['Ownership record for a village home', 'गाँव के घर का मालिकाना रिकॉर्ड'], url: 'https://svamitva.nic.in', docs: [AADHAAR, ['Any proof that you live there', 'वहाँ रहने का कोई सबूत']],
    rule: (a) => missing(a, 'area') || (a.area === 'urban' ? no('Only for homes in villages.', 'यह केवल गाँव के घरों के लिए है।') : check('Given village by village after a drone survey. Ask your gram panchayat if yours is done.', 'ड्रोन सर्वे के बाद गाँव-गाँव दिया जाता है। ग्राम पंचायत से पूछें कि आपके गाँव में हुआ या नहीं।')) },
];

const ORDER = { yes: 0, check: 1, no: 2 };
/** Every scheme with its result: likely first, then to check, then not eligible. */
function evaluate(answers) {
  return SCHEMES.map((scheme) => ({ scheme, ...scheme.rule(answers) }))
    .sort((a, b) => ORDER[a.s] - ORDER[b.s] || Boolean(a.needs) - Boolean(b.needs));
}

/** Documents for the likely and possible schemes, most often needed first. */
function documents(results) {
  const count = new Map();
  for (const r of results) if (r.s === 'yes') for (const d of r.scheme.docs) count.set(d, (count.get(d) || 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([doc, n]) => ({ doc, n }));
}

if (typeof module !== 'undefined') module.exports = { QUESTIONS, SCHEMES, evaluate, documents };
