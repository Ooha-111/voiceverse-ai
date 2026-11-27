// VoiceVerse AI backend: zero dependencies. Static files + scheme/eligibility/application API.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const PUBLIC = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

// Illustrative scheme data for the prototype. Verify with official portals before production use.
const SCHEMES = [
  { id: 'pmkisan', name: 'PM-KISAN', benefit: 'Rs 6,000 per year in three instalments', deadline: 'Open all year',
    docs: ['Aadhaar', 'Land record', 'Bank passbook'], rule: p => p.occupation === 'farmer' },
  { id: 'pension', name: 'Old Age Pension (NSAP)', benefit: 'Monthly pension for senior citizens', deadline: 'Open all year',
    docs: ['Aadhaar', 'Age proof', 'Income certificate'], rule: p => p.age >= 60 && p.income <= 150000 },
  { id: 'ayushman', name: 'Ayushman Bharat PM-JAY', benefit: 'Health cover up to Rs 5 lakh per family', deadline: 'Open all year',
    docs: ['Aadhaar', 'Ration card'], rule: p => p.income <= 120000 },
  { id: 'eshram', name: 'e-Shram Card', benefit: 'Rs 2 lakh accident insurance and benefit linking', deadline: 'Open all year',
    docs: ['Aadhaar', 'Mobile linked to Aadhaar', 'Bank account'], rule: p => p.age >= 16 && p.age <= 59 && ['worker', 'migrant', 'farmer'].includes(p.occupation) },
  { id: 'apy', name: 'Atal Pension Yojana', benefit: 'Pension of Rs 1,000 to 5,000 per month after 60', deadline: 'Open all year',
    docs: ['Aadhaar', 'Bank account'], rule: p => p.age >= 18 && p.age <= 40 },
];

const applications = new Map(); // trackingId -> application record
const STAGES = ['Received', 'Under verification', 'Approved'];

function send(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e5) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
  });
}
function validProfile(p) {
  return Number.isFinite(p.age) && p.age > 0 && p.age < 120 && Number.isFinite(p.income) && typeof p.occupation === 'string';
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/api/eligibility') {
    const p = await readBody(req);
    if (!validProfile(p)) return send(res, 400, { error: 'invalid profile' });
    const matches = SCHEMES.filter(s => s.rule(p)).map(({ rule, ...s }) => s);
    return send(res, 200, { schemes: matches });
  }
  if (req.method === 'POST' && url.pathname === '/api/apply') {
    const { schemeId, form } = await readBody(req);
    const scheme = SCHEMES.find(s => s.id === schemeId);
    if (!scheme || !form || !form.name || !form.mobile) return send(res, 400, { error: 'missing fields' });
    const id = 'VV' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
    applications.set(id, { id, scheme: scheme.name, form, created: Date.now() });
    return send(res, 200, { trackingId: id, scheme: scheme.name });
  }
  if (req.method === 'GET' && url.pathname.startsWith('/api/status/')) {
    const app = applications.get(url.pathname.split('/').pop().toUpperCase());
    if (!app) return send(res, 404, { error: 'not found' });
    // Demo only: status advances every 20 seconds so the flow can be shown live.
    const stage = Math.min(STAGES.length - 1, Math.floor((Date.now() - app.created) / 20000));
    return send(res, 200, { trackingId: app.id, scheme: app.scheme, status: STAGES[stage] });
  }
  const file = path.join(PUBLIC, url.pathname === '/' ? 'index.html' : path.normalize(url.pathname));
  if (!file.startsWith(PUBLIC)) || !/\.(html|js|css)$/.test(file) || file.endsWith('server.js')) return send(res, 403, { error: 'forbidden' });
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, { error: 'not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
});
server.listen(PORT, () => console.log('VoiceVerse AI running on port ' + PORT));
