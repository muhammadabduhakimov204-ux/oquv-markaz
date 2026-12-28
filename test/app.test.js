import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

process.env.PGLITE_DIR = 'memory://';
process.env.ADMIN_PASSWORD = 'faqat-test-uchun';
delete process.env.DATABASE_URL;
const { initDb } = await import('../src/db.js');
const { createApp } = await import('../src/app.js');

let server, base, cookie;
const call = (path, method = 'GET', body, headers = {}) => fetch(base + path, {
  method, redirect: 'manual', headers: { 'Content-Type': 'application/json', cookie: cookie || '', ...headers }, body: body && JSON.stringify(body),
});
before(async () => {
  await initDb();
  await initDb(); // qayta ishga tushish kontentni takrorlamasligi kerak
  server = (await createApp()).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); setTimeout(() => process.exit(), 200).unref(); });

test('sahifalar uch tilda ochiladi', async () => {
  for (const [lang, word] of [['uz', 'Kursga yozilish'], ['ru', 'Записаться на курс'], ['en', 'Join a course']]) {
    const html = await (await call(`/${lang}`)).text();
    assert.match(html, new RegExp(word));
    assert.equal(html.match(/data-course=/g).length, 4);
    for (const p of ['/test', '/lessons', '/lessons/1x']) assert.equal((await call(`/${lang}${p}`)).status, p.endsWith('x') ? 404 : 200);
  }
  assert.equal((await call('/', 'GET', undefined, { 'accept-language': 'ru-RU,ru' })).headers.get('location'), '/ru');
});

test('parolsiz admin yopiq', async () => {
  for (const p of ['/leads', '/leads.csv', '/settings', '/items/courses']) assert.equal((await call(`/api/admin${p}`)).status, 401);
  assert.equal((await call('/api/admin/login', 'POST', { password: 'xato' })).status, 401);
  cookie = `admin=${Date.now() + 1e9}.${'a'.repeat(64)}`;
  assert.equal((await call('/api/admin/leads')).status, 401);
});

test('ariza yuboriladi va adminga tushadi', async () => {
  const ok = { name: '=Ali <b>', phone: '+998 90 123 45 67', consent: true, age: '17', lang: 'ru' };
  assert.equal((await call('/api/leads', 'POST', { ...ok, phone: '123' })).status, 400);
  assert.equal((await call('/api/leads', 'POST', { ...ok, consent: false })).status, 400);
  assert.equal((await call('/api/leads', 'POST', ok)).status, 201);
  const res = await call('/api/admin/login', 'POST', { password: process.env.ADMIN_PASSWORD });
  assert.equal(res.status, 200);
  cookie = res.headers.get('set-cookie').split(';')[0];
  const [lead] = await (await call('/api/admin/leads')).json();
  assert.equal(lead.age, 17);
  assert.equal((await (await call(`/api/admin/leads/${lead.id}`, 'PATCH', { status: 'called', note: 'ok' })).json()).status, 'called');
  assert.match(await (await call('/api/admin/leads.csv')).text(), /"'=Ali <b>";"\+998 90 123 45 67"/);
});

test('kontent tahriri saytda ko‘rinadi, HTML ekranlanadi', async () => {
  const [t] = await (await call('/api/admin/items/teachers')).json();
  const data = { ...t.data, name: '<script>x</script>', evil: 1 };
  const saved = await (await call(`/api/admin/items/teachers/${t.id}`, 'PUT', { data, sort: 0, published: true })).json();
  assert.equal(saved.sample, false);
  assert.equal(saved.data.evil, undefined);
  const html = await (await call('/uz')).text();
  assert.ok(html.includes('&#60;script&#62;x') && !html.includes('<script>x'));
  assert.equal((await call('/api/admin/items/constructor')).status, 404);
  const s = await (await call('/api/admin/settings')).json();
  assert.equal((await call('/api/admin/settings', 'PUT', { ...s, map: 'javascript:alert(1)' })).status, 400);
});

test('rasm yuklanadi', async () => {
  const res = await fetch(`${base}/api/admin/images`, { method: 'POST', headers: { cookie, 'Content-Type': 'image/png' }, body: Buffer.from([1, 2, 3]) });
  const { url } = await res.json();
  const img = await fetch(base + url);
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.equal((await img.arrayBuffer()).byteLength, 3);
});
