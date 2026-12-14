const BASE = 'https://localhost:3443';
const KEY = process.env.API_KEY;
const rows = [];

async function call(method, path, { body, headers = {}, raw } = {}) {
  const h = { Accept: 'application/json', ...headers };
  let payload;
  if (raw !== undefined) payload = raw;
  else if (body !== undefined) { h['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch(BASE + path, { method, headers: h, body: payload });
  const text = await res.text();
  let code = '';
  try { code = JSON.parse(text).error?.code || ''; } catch {}
  return { status: res.status, code, text };
}
const login = (u, p, key = KEY) =>
  call('POST', '/auth/login', { body: { username: u, password: p }, headers: { 'x-api-key': key } });

function add(no, skenario, harapan, got) {
  const status = got.code ? `${got.status} ${got.code}` : `${got.status}`;
  const ok = status.startsWith(harapan) ? 'PASS' : 'FAIL';
  rows.push({ No: no, Skenario: skenario, Harapan: harapan, Aktual: status, Hasil: ok });
}

(async () => {
  const admin = (await login('admin', process.env.ADMIN_PASSWORD)).text;
  const reader = (await login('pembaca', process.env.READER_PASSWORD)).text;
  const A = { Authorization: 'Bearer ' + JSON.parse(admin).data.access_token };
  const R = { Authorization: 'Bearer ' + JSON.parse(reader).data.access_token };

  add('01', 'GET /api/buku tanpa Authorization', '401 TOKEN_REQUIRED', await call('GET', '/api/buku'));
  add('02', 'Login x-api-key salah', '401 INVALID_API_KEY', await login('admin', 'x', 'salah'));
  add('03', 'Login password salah', '401 INVALID_CREDENTIALS', await login('admin', 'passwordsalah123'));
  add('05', 'Reader POST /api/buku', '403 FORBIDDEN',
    await call('POST', '/api/buku', { body: { judul: 'X', tersedia: true }, headers: R }));
  add('06', 'Admin POST tersedia string', '400 INVALID_BOOK',
    await call('POST', '/api/buku', { body: { judul: 'X', tersedia: 'true' }, headers: A }));
  add('07', 'GET /api/buku/abc', '400 INVALID_ID', await call('GET', '/api/buku/abc', { headers: A }));
  add('08', 'GET /api/buku/999', '404 BOOK_NOT_FOUND', await call('GET', '/api/buku/999', { headers: A }));
  add('09', 'Token acak', '401 INVALID_TOKEN',
    await call('GET', '/api/buku', { headers: { Authorization: 'Bearer ' + 'a'.repeat(64) } }));
  add('11', 'Content-Type text/plain POST admin', '415 UNSUPPORTED_MEDIA_TYPE',
    await call('POST', '/api/buku', { raw: 'x', headers: { ...A, 'Content-Type': 'text/plain' } }));
  add('12', 'Body lebih dari 10kb', '413 PAYLOAD_TOO_LARGE',
    await call('POST', '/api/buku', { body: { judul: 'a'.repeat(11000), tersedia: true }, headers: A }));
  add('13', 'GET /health', '200', await call('GET', '/health'));
  add('14', 'GET /openapi.json', '200', await call('GET', '/openapi.json'));
  add('15', 'GET /docs/', '200', await call('GET', '/docs/'));
  // 10: logout lalu pakai token yang sama
  const lo = await call('POST', '/auth/logout', { headers: A });
  add('10a', 'Logout admin', '204', lo);
  add('10', 'Token setelah logout', '401 INVALID_TOKEN', await call('GET', '/api/buku', { headers: A }));
  // 04: 6 login salah berturut-turut, lalu satu lagi
  let last;
  for (let i = 1; i <= 6; i++) last = await login('admin', 'salahsalah123');
  add('04', '6 login salah beruntun (percobaan ke-6)', '429 TOO_MANY_ATTEMPTS', last);
  add('04b', 'Percobaan ke-7', '429 TOO_MANY_ATTEMPTS', await login('admin', 'salahsalah123'));

  rows.sort((a, b) => a.No.localeCompare(b.No));
  console.table(rows);
  console.log('Lulus:', rows.filter((r) => r.Hasil === 'PASS').length + '/' + rows.length);
})().catch((e) => console.error('GAGAL:', e.message));