// VoiceVerse AI front end: voice dialog state machine (Web Speech API, no keys needed).
const LANGS = { en: ['English', 'en-IN'], hi: ['हिंदी', 'hi-IN'], ta: ['தமிழ்', 'ta-IN'], te: ['తెలుగు', 'te-IN'] };
const T = {
  en: { welcome: 'Welcome to VoiceVerse AI. How can I help you today?', age: 'I can help with that. Please tell me your age.', loc: 'Which state or village do you live in?',
    occ: 'What work do you do? For example farmer, labourer, or retired.', inc: 'What is your yearly family income in rupees? You can also say low, middle or high.',
    found: n => `Based on your details, you qualify for ${n} government schemes.`, none: 'I could not find a matching scheme. You can change an answer by saying change that.',
    read: s => `${s.name}. ${s.benefit}. Documents needed: ${s.docs.join(', ')}. Deadline: ${s.deadline}.`, pick: 'Say apply for scheme 1, 2 or 3.',
    name: 'Please tell me your full name.', mobile: 'Please tell me your mobile number.', ask: 'Is that correct?', heard: (k, v) => `I heard your ${k} is ${v}.`,
    review: 'I have completed your application. Would you like to submit it?', done: id => `Your application is submitted. Your tracking number is ${id.split('').join(' ')}.`,
    noise: 'I could not hear you clearly. Please repeat your answer.', again: 'Please say yes or no.', status: (s, st) => `Status of ${s}: ${st}.`, cancelled: 'Okay, I have not submitted it.',
    k: { age: 'age', income: 'income', name: 'name', mobile: 'mobile number' } },
  hi: { welcome: 'वॉइसवर्स एआई में आपका स्वागत है। मैं आपकी कैसे मदद कर सकता हूँ?', age: 'मैं मदद करूँगा। कृपया अपनी उम्र बताइए।', loc: 'आप किस राज्य या गाँव में रहते हैं?',
    occ: 'आप क्या काम करते हैं? जैसे किसान, मजदूर, या सेवानिवृत्त।', inc: 'आपके परिवार की सालाना आय कितनी है? आप कम, मध्यम या ज्यादा भी कह सकते हैं।',
    found: n => `आपकी जानकारी के अनुसार आप ${n} सरकारी योजनाओं के पात्र हैं।`, none: 'कोई योजना नहीं मिली। जवाब बदलने के लिए बदलिए कहें।',
    read: s => `${s.name}। ${s.benefit}। जरूरी दस्तावेज: ${s.docs.join(', ')}।`, pick: 'योजना 1, 2 या 3 के लिए आवेदन कहिए।',
    name: 'कृपया अपना पूरा नाम बताइए।', mobile: 'कृपया अपना मोबाइल नंबर बताइए।', ask: 'क्या यह सही है?', heard: (k, v) => `मैंने सुना, आपकी ${k} ${v} है।`,
    review: 'आपका आवेदन तैयार है। क्या मैं इसे जमा कर दूँ?', done: id => `आपका आवेदन जमा हो गया। आपका ट्रैकिंग नंबर ${id.split('').join(' ')} है।`,
    noise: 'मुझे साफ सुनाई नहीं दिया। कृपया दोबारा बोलिए।', again: 'कृपया हाँ या ना कहिए।', status: (s, st) => `${s} की स्थिति: ${st}।`, cancelled: 'ठीक है, मैंने जमा नहीं किया।',
    k: { age: 'उम्र', income: 'आय', name: 'नाम', mobile: 'मोबाइल नंबर' } },
  ta: { welcome: 'வாய்ஸ்வெர்ஸ் ஏஐக்கு வரவேற்கிறோம். நான் எப்படி உதவலாம்?', age: 'உதவுகிறேன். உங்கள் வயதைச் சொல்லுங்கள்.', loc: 'நீங்கள் எந்த மாநிலம் அல்லது கிராமத்தில் வசிக்கிறீர்கள்?',
    occ: 'நீங்கள் என்ன வேலை செய்கிறீர்கள்? விவசாயி, கூலி அல்லது ஓய்வு பெற்றவர் என்று சொல்லலாம்.', inc: 'உங்கள் குடும்ப ஆண்டு வருமானம் எவ்வளவு? குறைவு, நடுத்தரம் அல்லது அதிகம் என்றும் சொல்லலாம்.',
    found: n => `உங்கள் விவரங்களின்படி ${n} அரசு திட்டங்களுக்கு நீங்கள் தகுதி பெறுகிறீர்கள்.`, none: 'பொருத்தமான திட்டம் இல்லை. பதிலை மாற்ற மாற்று என்று சொல்லுங்கள்.',
    read: s => `${s.name}. ${s.benefit}. தேவையான ஆவணங்கள்: ${s.docs.join(', ')}.`, pick: 'திட்டம் 1, 2 அல்லது 3க்கு விண்ணப்பிக்க என்று சொல்லுங்கள்.',
    name: 'உங்கள் முழு பெயரைச் சொல்லுங்கள்.', mobile: 'உங்கள் மொபைல் எண்ணைச் சொல்லுங்கள்.', ask: 'இது சரியா?', heard: (k, v) => `உங்கள் ${k} ${v} என்று கேட்டேன்.`,
    review: 'உங்கள் விண்ணப்பம் தயார். சமர்ப்பிக்கலாமா?', done: id => `விண்ணப்பம் சமர்ப்பிக்கப்பட்டது. உங்கள் கண்காணிப்பு எண் ${id.split('').join(' ')}.`,
    noise: 'தெளிவாகக் கேட்கவில்லை. மீண்டும் சொல்லுங்கள்.', again: 'ஆம் அல்லது இல்லை என்று சொல்லுங்கள்.', status: (s, st) => `${s} நிலை: ${st}.`, cancelled: 'சரி, சமர்ப்பிக்கவில்லை.',
    k: { age: 'வயது', income: 'வருமானம்', name: 'பெயர்', mobile: 'மொபைல் எண்' } },
  te: { welcome: 'వాయిస్‌వర్స్ ఏఐకి స్వాగతం. నేను ఎలా సహాయం చేయగలను?', age: 'సహాయం చేస్తాను. మీ వయసు చెప్పండి.', loc: 'మీరు ఏ రాష్ట్రం లేదా గ్రామంలో ఉంటారు?',
    occ: 'మీరు ఏ పని చేస్తారు? రైతు, కూలీ లేదా రిటైర్డ్ అని చెప్పవచ్చు.', inc: 'మీ కుటుంబ వార్షిక ఆదాయం ఎంత? తక్కువ, మధ్యస్థం లేదా ఎక్కువ అని కూడా చెప్పవచ్చు.',
    found: n => `మీ వివరాల ప్రకారం మీరు ${n} ప్రభుత్వ పథకాలకు అర్హులు.`, none: 'సరిపోయే పథకం లేదు. సమాధానం మార్చడానికి మార్చు అని చెప్పండి.',
    read: s => `${s.name}. ${s.benefit}. అవసరమైన పత్రాలు: ${s.docs.join(', ')}.`, pick: 'పథకం 1, 2 లేదా 3 కోసం దరఖాస్తు అని చెప్పండి.',
    name: 'మీ పూర్తి పేరు చెప్పండి.', mobile: 'మీ మొబైల్ నంబర్ చెప్పండి.', ask: 'ఇది సరైనదేనా?', heard: (k, v) => `మీ ${k} ${v} అని విన్నాను.`,
    review: 'మీ దరఖాస్తు సిద్ధం. సమర్పించమంటారా?', done: id => `దరఖాస్తు సమర్పించబడింది. మీ ట్రాకింగ్ నంబర్ ${id.split('').join(' ')}.`,
    noise: 'స్పష్టంగా వినపడలేదు. మళ్లీ చెప్పండి.', again: 'అవును లేదా కాదు అని చెప్పండి.', status: (s, st) => `${s} స్థితి: ${st}.`, cancelled: 'సరే, సమర్పించలేదు.',
    k: { age: 'వయసు', income: 'ఆదాయం', name: 'పేరు', mobile: 'మొబైల్ నంబర్' } },
};

Object.assign(T.en, { gender: 'Are you male, female or other?', aadhaar: 'Please tell me the last four digits of your Aadhaar number.', filled: (k, v) => `${k}: ${v}.`, formTitle: 'Application form' });
Object.assign(T.hi, { gender: 'आप पुरुष हैं, महिला हैं या अन्य?', aadhaar: 'कृपया अपने आधार नंबर के आखिरी चार अंक बताइए।', filled: (k, v) => `${k}: ${v}।`, formTitle: 'आवेदन फॉर्म' });
Object.assign(T.ta, { gender: 'நீங்கள் ஆணா, பெண்ணா அல்லது மற்றவரா?', aadhaar: 'உங்கள் ஆதார் எண்ணின் கடைசி நான்கு இலக்கங்களைச் சொல்லுங்கள்.', filled: (k, v) => `${k}: ${v}.`, formTitle: 'விண்ணப்பப் படிவம்' });
Object.assign(T.te, { gender: 'మీరు పురుషులా, స్త్రీనా లేదా ఇతరులా?', aadhaar: 'మీ ఆధార్ నంబర్ చివరి నాలుగు అంకెలు చెప్పండి.', filled: (k, v) => `${k}: ${v}.`, formTitle: 'దరఖాస్తు ఫారం' });
Object.assign(T.en.k, { gender: 'gender', aadhaar: 'Aadhaar last four digits', location: 'location' });
Object.assign(T.hi.k, { gender: 'लिंग', aadhaar: 'आधार के आखिरी चार अंक', location: 'स्थान' });
Object.assign(T.ta.k, { gender: 'பாலினம்', aadhaar: 'ஆதார் கடைசி நான்கு இலக்கங்கள்', location: 'இடம்' });
Object.assign(T.te.k, { gender: 'లింగం', aadhaar: 'ఆధార్ చివరి నాలుగు అంకెలు', location: 'ప్రదేశం' });
// Form fields that are filled by voice, in order, and the words that name each one for corrections.
const FORM = ['name', 'mobile', 'gender', 'aadhaar'];
const FIELD_WORDS = { name: /name|नाम|பெயர்|పేరు/i, mobile: /mobile|phone|number|मोबाइल|फोन|நம்பர்|மொபைல்|మొబైల్|నంబర్/i, gender: /gender|लिंग|பாலினம்|లింగం/i, aadhaar: /aadhaar|aadhar|आधार|ஆதார்|ఆధార్/i };
// Intent words in each language, including common Hinglish forms.
const YES = /\b(yes|yeah|yep|ok|okay|correct|right|sure|haan|han|ha|sahi|submit)\b|हाँ|हां|सही|जी|ஆம்|சரி|అవును|సరే/i;
const NO = /\b(no|nope|nahi|nahin|wrong|cancel)\b|नहीं|नही|गलत|இல்லை|தவறு|కాదు|వద్దు/i;
const CHANGE = /\b(change|correct my|go back|back|edit)\b|बदल|वापस|सुधार|மாற்று|திரும்ப|మార్చు|వెనక్కి/i;
const STATUS = /\b(status|track)\b|स्थिति|ट्रैक|நிலை|స్థితి/i;
const OCC = [[/farm|kisan|agricultur|किसान|खेती|விவசாய|రైతు|వ్యవసాయ/i, 'farmer'], [/migrant|प्रवासी|புலம்பெயர்|వలస/i, 'migrant'],
  [/labou?r|worker|mazdoor|majdoor|मजदूर|कामगार|கூலி|தொழிலாளி|కూలీ|కార్మిక/i, 'worker'], [/retire|senior|old|सेवानिवृत्त|बुजुर्ग|ஓய்வு|రిటైర్/i, 'retired']];
const NUM_WORDS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

const $ = id => document.getElementById(id);
const S = { lang: 'en', step: 'idle', profile: {}, schemes: [], scheme: null, form: {}, pending: null, listening: false, retries: 0 };
const order = ['age', 'loc', 'occ', 'inc'];

function say(text, after) {
  $('say').textContent = text;
  if (!('speechSynthesis' in window)) return after && setTimeout(after, 300);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANGS[S.lang][1];
  u.onend = () => after && after();
  speechSynthesis.speak(u);
}
const t = () => T[S.lang];
const sayThenListen = text => say(text, listen);

function toDigits(s) { // Devanagari, Tamil and Telugu digits to ASCII, plus English number words
  const map = { '०': 0, '१': 1, '२': 2, '३': 3, '४': 4, '५': 5, '६': 6, '७': 7, '८': 8, '९': 9, '௦': 0, '௧': 1, '௨': 2, '௩': 3, '௪': 4, '௫': 5, '௬': 6, '௭': 7, '௮': 8, '௯': 9, '౦': 0, '౧': 1, '౨': 2, '౩': 3, '౪': 4, '౫': 5, '౬': 6, '౭': 7, '౮': 8, '౯': 9 };
  return s.replace(/[०-९௦-௯౦-౯]/g, c => map[c]).toLowerCase().replace(/(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[\s-]+(one|two|three|four|five|six|seven|eight|nine)/g, (_, a, b) => NUM_WORDS[a] + NUM_WORDS[b])
    .replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/g, w => NUM_WORDS[w]);
}
function parseIncome(raw) {
  const s = toDigits(raw);
  if (/low|kam|कम|குறை|తక్కువ|bpl|poor|गरीब/i.test(s)) return 60000;
  if (/middle|medium|madhyam|मध्यम|நடுத்தர|మధ్యస్థ/i.test(s)) return 200000;
  if (/high|zyada|ज्यादा|அதிக|ఎక్కువ/i.test(s)) return 500000;
  const n = parseFloat((s.replace(/,/g, '').match(/\d+(\.\d+)?/) || [])[0]);
  if (isNaN(n)) return null;
  return /lakh|lac|लाख|லட்சம்|లక్ష/i.test(s) ? n * 100000 : /thousand|hazar|हज़ार|हजार|ஆயிரம்|వేల/i.test(s) ? n * 1000 : n;
}
function parseSlot(step, raw) {
  const s = toDigits(raw);
  if (step === 'age') { const n = parseInt((s.match(/\d+/) || [])[0], 10); return n > 0 && n < 120 ? n : null; }
  if (step === 'occ') { const hit = OCC.find(([re]) => re.test(raw)); return hit ? hit[1] : 'worker'; }
  if (step === 'inc') return parseIncome(raw);
  if (step === 'mobile') { const d = s.replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : null; }
  if (step === 'gender') return /female|woman|girl|mahila|लड़की|महिला|स्त्री|பெண்|స్త్రీ|ఆడ/i.test(raw) ? 'Female' : /male|man|boy|purush|पुरुष|आदमी|ஆண்|పురుష|మగ/i.test(raw) ? 'Male' : /other|अन्य|மற்ற|ఇతర/i.test(raw) ? 'Other' : null;
  if (step === 'aadhaar') { const d = s.replace(/\D/g, ''); return d.length >= 4 ? d.slice(-4) : null; }
  return raw.trim() || null; // loc and name accept free text
}

function listen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $('heard').textContent = 'Voice input is not supported in this browser. Please type your answer.'; return; }
  const r = new SR();
  r.lang = LANGS[S.lang][1];
  r.onstart = () => { S.listening = true; $('mic').classList.add('listening'); };
  r.onend = () => { S.listening = false; $('mic').classList.remove('listening'); };
  r.onerror = e => { // stop retrying when the mic itself is the problem, otherwise try at most twice
    if (e.error === 'aborted') return;
    if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { S.retries = 0; return say('Please allow the microphone in your browser, then tap the mic.'); }
    if (++S.retries > 2) { S.retries = 0; return say('I still cannot hear you. Tap the mic to try again, or type your answer below.'); }
    sayThenListen(t().noise);
  };
  r.onresult = e => { S.retries = 0; handle(e.results[0][0].transcript, e.results[0][0].confidence); };
  r.start();
}

async function handle(raw, confidence = 1) {
  $('heard').textContent = '“' + raw + '”';
  if (!raw.trim()) return sayThenListen(t().noise);
  if (STATUS.test(raw) && S.lastId) return showStatus();
  const inForm = FORM.includes(S.step) || S.step === 'submit';
  if (inForm && CHANGE.test(raw)) { // "change my mobile number" jumps straight to that field
    const field = FORM.find(f => FIELD_WORDS[f].test(raw));
    if (field) { S.pending = null; S.editing = true; S.step = field; renderForm(); return sayThenListen(t()[field]); }
  }
  if (CHANGE.test(raw)) return goBack();
  if (S.step === 'confirm') { // important or low-confidence answers are read back first
    if (YES.test(raw)) { const p = S.pending; S.pending = null; return store(p.step, p.value); }
    if (NO.test(raw)) { S.step = S.pending.step; S.pending = null; return sayThenListen(t()[S.step]); }
    return sayThenListen(t().again);
  }
  if (S.step === 'idle') return begin();
  if (S.step === 'pick') return pickScheme(raw);
  if (S.step === 'submit') {
    if (YES.test(raw)) return submit();
    if (NO.test(raw)) { S.step = 'pick'; S.form = {}; $('appform') && $('appform').remove(); return sayThenListen(t().cancelled + ' ' + t().pick); }
    return sayThenListen(t().again);
  }
  const value = parseSlot(S.step, raw);
  if (value === null || confidence < 0.4) return sayThenListen(t().noise);
  const CONFIRM = { age: 'age', inc: 'income', mobile: 'mobile', aadhaar: 'aadhaar' };
  const key = CONFIRM[S.step] || (confidence < 0.75 && S.step === 'name' ? 'name' : null);
  if (key) {
    S.pending = { step: S.step, value }; S.step = 'confirm';
    return sayThenListen(t().heard(t().k[key], value) + ' ' + t().ask);
  }
  store(S.step, value);
}
function begin() { S.step = 'age'; sayThenListen(t().age); }

function goBack() {
  const cur = S.step === 'confirm' ? S.pending.step : S.step;
  S.pending = null;
  const fi = FORM.indexOf(cur);
  if (fi >= 0) S.step = FORM[Math.max(0, fi - 1)];
  else if (cur === 'submit') S.step = FORM[FORM.length - 1];
  else S.step = order[Math.max(0, order.indexOf(cur) - 1)] || 'age';
  if (FORM.includes(S.step)) renderForm();
  sayThenListen(t()[S.step]);
}

function store(step, value) {
  if (FORM.includes(step)) { // each spoken answer appears in the form straight away
    S.form[step] = value;
    const fi = FORM.indexOf(step), got = t().filled(t().k[step], value);
    S.step = S.editing || fi === FORM.length - 1 ? 'submit' : FORM[fi + 1];
    S.editing = false;
    renderForm();
    return sayThenListen(S.step === 'submit' ? got + ' ' + t().review : got + ' ' + t()[S.step]);
  }
  S.profile[step === 'inc' ? 'income' : step === 'occ' ? 'occupation' : step === 'loc' ? 'location' : step] = value;
  const next = order[order.indexOf(step) + 1];
  if (next) { S.step = next; return sayThenListen(t()[next]); }
  return findSchemes();
}

async function findSchemes() {
  const res = await fetch('/api/eligibility', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(S.profile) });
  S.schemes = (await res.json()).schemes || [];
  renderSchemes();
  if (!S.schemes.length) { S.step = 'inc'; return sayThenListen(t().none); }
  S.step = 'pick';
  const top = S.schemes.slice(0, 3);
  say(t().found(S.schemes.length) + ' ' + top.map((s, i) => `${i + 1}. ${t().read(s)}`).join(' ') + ' ' + t().pick, listen);
}

function pickScheme(raw) {
  const n = parseInt((toDigits(raw).match(/\d/) || [])[0], 10) || (/first|पहली|முதல|మొదటి/i.test(raw) ? 1 : 0);
  S.scheme = S.schemes[n - 1];
  if (!S.scheme) return sayThenListen(t().pick);
  S.form = { age: S.profile.age, location: S.profile.location };
  S.step = 'name'; renderForm(); sayThenListen(t().name);
}

async function submit() {
  const res = await fetch('/api/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ schemeId: S.scheme.id, form: S.form }) });
  const data = await res.json();
  S.lastId = data.trackingId; S.step = 'pick'; $('appform') && $('appform').remove();
  $('cards').insertAdjacentHTML('afterbegin', `<div class="card status"><h3>Application submitted</h3><p>${esc(data.scheme)}</p><p>Tracking number: <span class="pill">${data.trackingId}</span></p></div>`);
  say(t().done(data.trackingId));
}
async function showStatus() {
  const d = await (await fetch('/api/status/' + S.lastId)).json();
  $('cards').insertAdjacentHTML('afterbegin', `<div class="card status"><h3>${esc(d.scheme)}</h3><p>Status: <span class="pill">${esc(d.status)}</span></p></div>`);
  say(t().status(d.scheme, d.status));
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderSchemes() {
  $('cards').innerHTML = S.schemes.map((s, i) => `<div class="card"><h3>${i + 1}. ${esc(s.name)}</h3><p>${esc(s.benefit)}</p><p><b>Documents:</b> ${s.docs.map(esc).join(', ')}</p><p><b>Deadline:</b> ${esc(s.deadline)}</p></div>`).join('');
}
function renderForm() {
  const rows = [['name', 'Full name'], ['mobile', 'Mobile number'], ['gender', 'Gender'], ['aadhaar', 'Aadhaar (last 4 digits)'], ['age', 'Age'], ['location', 'State / village']];
  const html = `<form id="appform" class="card form" aria-label="${esc(t().formTitle)}"><h3>${esc(t().formTitle)}: ${esc(S.scheme.name)}</h3>` +
    rows.map(([k, label]) => `<label class="field ${S.step === k ? 'active' : ''} ${S.form[k] ? 'filled' : ''}"><span>${label}</span><input data-k="${k}" value="${esc(S.form[k] || '')}" ${['age', 'location'].includes(k) ? 'readonly' : ''}></label>`).join('') +
    `<button type="button" id="sendform" ${S.step === 'submit' ? '' : 'disabled'}>Submit application</button></form>`;
  const old = $('appform');
  old ? old.outerHTML = html : $('cards').insertAdjacentHTML('afterbegin', html);
  $('appform').oninput = e => { S.form[e.target.dataset.k] = e.target.value; }; // typing also works as a fallback
  $('sendform').onclick = () => S.step === 'submit' && submit();
}
function setLang(code) {
  S.lang = code;
  document.documentElement.lang = code;
  document.querySelectorAll('#langs button').forEach(b => b.classList.toggle('on', b.dataset.code === code));
}
$('langs').innerHTML = Object.entries(LANGS).map(([c, [n]]) => `<button data-code="${c}">${n}</button>`).join('');
$('langs').onclick = e => e.target.dataset.code && setLang(e.target.dataset.code);
$('mic').onclick = () => {
  if (S.step === 'idle') return say(t().welcome, begin);
  speechSynthesis.cancel(); S.retries = 0; listen();
};
$('typed').onsubmit = e => { e.preventDefault(); const v = $('text').value; $('text').value = ''; if (S.step === 'idle') return begin(); handle(v); };
setLang('en');
