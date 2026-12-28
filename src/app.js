import crypto from 'node:crypto';
import express from 'express';
import { getSetting, listItems, query, setSetting } from './db.js';
import { LANGS, SETTINGS, TYPES, clean } from './schema.js';
import { notifyLead } from './telegram.js';
import { esc, homePage, lessonPage, lessonsPage, notFoundPage, testPage } from './views.js';

const STATUSES = ['new', 'called', 'enrolled', 'rejected'];
const SESSION_MS = 7 * 24 * 3600e3;
const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

/** Bitta IP uchun oddiy cheklov: `ms` ichida ko'pi bilan `max` marta. */
function limiter(max, ms) {
  const hits = new Map();
  setInterval(() => { for (const [k, v] of hits) if (v.until < Date.now()) hits.delete(k); }, ms).unref();
  return (req, res, next) => {
    let h = hits.get(req.ip);
    if (!h || h.until < Date.now()) hits.set(req.ip, (h = { n: 0, until: Date.now() + ms }));
    if (++h.n > max) return res.status(429).json({ error: 'too_many' });
    next();
  };
}

const id = (req) => (/^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : -1);
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function createApp() {
  const secret = await getSetting('secret');
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy':
        "default-src 'self'; img-src 'self' data: blob:; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    next();
  });
  app.get('/healthz', (req, res) => res.send('ok'));
  app.use(express.static('public', { extensions: ['html'], maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
  app.use(express.json({ limit: '200kb' }));

  /* ---------- Sayt ---------- */
  app.get('/', (req, res) => {
    res.vary('Accept-Language');
    res.redirect(`/${req.acceptsLanguages(...LANGS) || 'uz'}`);
  });
  app.get('/img/:id', async (req, res) => {
    const [img] = await query('select mime, data from images where id=$1', [id(req)]);
    if (!img) return res.sendStatus(404);
    res.set('Cache-Control', 'public, max-age=31536000, immutable').type(img.mime).send(Buffer.from(img.data));
  });

  const base = (req) => process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`;
  app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${base(req)}/sitemap.xml\n`));
  app.get('/sitemap.xml', async (req, res) => {
    const paths = ['', '/test', '/lessons', ...(await listItems('lessons')).map((l) => `/lessons/${l.id}`)];
    const urls = LANGS.flatMap((l) => paths.map((p) => `<url><loc>${esc(`${base(req)}/${l}${p}`)}</loc></url>`));
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
  });

  const page = (render) => async (req, res, next) => {
    if (!LANGS.includes(req.params.lang)) return next();
    const html = await render({ lang: req.params.lang, site: await getSetting('site'), path: req.path.replace(/\/$/, ''), base: base(req) }, req);
    if (!html) return next();
    res.send(html);
  };
  app.get('/:lang', page(async (ctx) => {
    const [courses, teachers, results, lessons, faq] = await Promise.all(['courses', 'teachers', 'results', 'lessons', 'faq'].map((t) => listItems(t)));
    return homePage(ctx, { courses, teachers, results, lessons, faq });
  }));
  app.get('/:lang/test', page((ctx) => testPage(ctx)));
  app.get('/:lang/lessons', page(async (ctx) => lessonsPage(ctx, await listItems('lessons'))));
  app.get('/:lang/lessons/:id', page(async (ctx, req) => {
    const all = await listItems('lessons');
    const i = all.findIndex((l) => l.id === id(req));
    return i >= 0 && lessonPage(ctx, all[i], all[i + 1]);
  }));

  app.post('/api/leads', limiter(6, 10 * 60e3), async (req, res) => {
    const b = req.body || {};
    if (b.website) return res.json({ ok: true }); // robotlar uchun tuzoq maydon
    const name = text(b.name, 100);
    const phone = text(b.phone, 30);
    const digits = phone.replace(/\D/g, '').length;
    if (name.length < 2) return res.status(400).json({ error: 'name' });
    if (digits < 9 || digits > 15 || /[^\d+()\s-]/.test(phone)) return res.status(400).json({ error: 'phone' });
    if (b.consent !== true) return res.status(400).json({ error: 'consent' });
    const age = Number.isInteger(Number(b.age)) && b.age >= 3 && b.age <= 99 ? Number(b.age) : null;
    const lead = { name, phone, age, course: text(b.course, 200), message: text(b.message, 1000), level: text(b.level, 30) };
    await query('insert into leads (name, phone, age, course, message, level, lang) values ($1,$2,$3,$4,$5,$6,$7)',
      [...Object.values(lead), LANGS.includes(b.lang) ? b.lang : 'uz']);
    notifyLead(lead); // kutilmaydi: Telegram ishlamasa ham ariza qabul qilinadi
    res.status(201).json({ ok: true });
  });

  /* ---------- Admin ---------- */
  const password = process.env.ADMIN_PASSWORD || '';
  // Kalit parolga ham bog'liq: parol almashsa, eski sessiyalar bekor bo'ladi
  const key = crypto.createHash('sha256').update(`${secret}:${password}`).digest();
  const sign = (s) => crypto.createHmac('sha256', key).update(s).digest('hex');
  const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));
  const cookie = (req, value, maxAge) => ({
    'Set-Cookie': `admin=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${req.secure ? '; Secure' : ''}`,
  });
  const loggedIn = (req) => {
    const m = /(?:^|;\s*)admin=(\d+)\.([0-9a-f]{64})/.exec(req.headers.cookie || '');
    return Boolean(password && m && Number(m[1]) > Date.now() && same(sign(m[1]), m[2]));
  };

  const admin = express.Router();
  admin.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  admin.post('/login', limiter(10, 15 * 60e3), (req, res) => {
    if (password.length < 10) return res.status(503).json({ error: 'Serverda ADMIN_PASSWORD kiritilmagan yoki 10 belgidan qisqa' });
    if (!same(String(req.body?.password ?? ''), password)) return res.status(401).json({ error: 'Parol noto‘g‘ri' });
    const until = String(Date.now() + SESSION_MS);
    res.set(cookie(req, `${until}.${sign(until)}`, SESSION_MS / 1000)).json({ ok: true });
  });
  admin.use((req, res, next) => (loggedIn(req) ? next() : res.status(401).json({ error: 'Qaytadan kiring' })));
  admin.post('/logout', (req, res) => res.set(cookie(req, '', 0)).json({ ok: true }));
  admin.get('/schema', (req, res) => res.json({ types: TYPES, settings: SETTINGS }));

  admin.get('/leads', async (req, res) => res.json(await query('select * from leads order by id desc limit 2000')));
  admin.patch('/leads/:id', async (req, res) => {
    if (!STATUSES.includes(req.body?.status)) return res.status(400).json({ error: 'Holat noto‘g‘ri' });
    const [row] = await query('update leads set status=$1, note=$2 where id=$3 returning *',
      [req.body.status, text(req.body.note, 1000), id(req)]);
    row ? res.json(row) : res.status(404).json({ error: 'Ariza topilmadi' });
  });
  admin.delete('/leads/:id', async (req, res) => {
    await query('delete from leads where id=$1', [id(req)]);
    res.json({ ok: true });
  });
  admin.get('/leads.csv', async (req, res) => {
    const cols = ['id', 'created_at', 'name', 'phone', 'age', 'course', 'level', 'message', 'status', 'note', 'lang'];
    const cell = (v) => {
      let s = v instanceof Date ? v.toISOString() : String(v ?? '');
      if (/^[=@\t\r-]/.test(s) || /^\+(?![\d\s()-]+$)/.test(s)) s = `'${s}`; // Excel formulasiga aylanmasin
      return `"${s.replaceAll('"', '""')}"`;
    };
    const rows = await query('select * from leads order by id desc');
    res.attachment('arizalar.csv').type('text/csv')
      .send('\ufeff' + [cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(cell).join(';')).join('\r\n'));
  });

  admin.get('/settings', async (req, res) => res.json(await getSetting('site')));
  admin.put('/settings', async (req, res) => {
    const { data, error } = clean(SETTINGS, req.body);
    if (error) return res.status(400).json({ error });
    await setSetting('site', data);
    res.json(data);
  });

  admin.post('/images', express.raw({ type: IMAGE_MIMES, limit: '2mb' }), async (req, res) => {
    const mime = req.is(IMAGE_MIMES);
    if (!mime || !req.body?.length) return res.status(400).json({ error: 'JPG, PNG yoki WebP rasm yuklang' });
    const [row] = await query('insert into images (mime, data) values ($1,$2) returning id', [mime, req.body]);
    res.status(201).json({ url: `/img/${row.id}` });
  });

  admin.param('type', (req, res, next, type) =>
    Object.hasOwn(TYPES, type) ? next() : res.status(404).json({ error: 'Bo‘lim topilmadi' }));
  admin.get('/items/:type', async (req, res) => res.json(await listItems(req.params.type, true)));
  const save = async (req, res) => {
    const { type } = req.params;
    const { data, error } = clean(TYPES[type].fields, req.body?.data);
    if (error) return res.status(400).json({ error });
    const values = [type, Math.trunc(Number(req.body.sort)) || 0, req.body.published !== false, JSON.stringify(data)];
    const [row] = req.params.id
      ? await query('update items set sort=$2, published=$3, data=$4, sample=false where type=$1 and id=$5 returning *', [...values, id(req)])
      : await query('insert into items (type, sort, published, data) values ($1,$2,$3,$4) returning *', values);
    row ? res.json(row) : res.status(404).json({ error: 'Topilmadi' });
  };
  admin.post('/items/:type', save);
  admin.put('/items/:type/:id', save);
  admin.delete('/items/:type/:id', async (req, res) => {
    await query('delete from items where type=$1 and id=$2', [req.params.type, id(req)]);
    res.json({ ok: true });
  });
  app.use('/api/admin', admin);

  /* ---------- Xatolar ---------- */
  app.use(async (req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'not_found' });
    const lang = LANGS.find((l) => req.path.startsWith(`/${l}/`)) || 'uz';
    res.status(404).send(notFoundPage({ lang, site: await getSetting('site'), path: `/${lang}`, base: base(req) }));
  });
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    if (res.headersSent) return next(err);
    const msg = status === 413 ? 'Fayl juda katta' : status < 500 ? 'So‘rov noto‘g‘ri' : 'Serverda xatolik';
    req.path.startsWith('/api/') ? res.status(status).json({ error: msg }) : res.status(status).send(msg);
  });
  return app;
}
