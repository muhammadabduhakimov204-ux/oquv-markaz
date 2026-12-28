const $ = (s, root = document) => root.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k != null && k !== false));
  return n;
};
const LANGS = ['uz', 'ru', 'en'];
const STATUS = { new: 'Yangi', called: 'Bog‘lanildi', enrolled: 'Yozildi', rejected: 'Rad etdi' };
const view = $('#view'), editor = $('#editor');
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
let schema;

function toast(msg, bad = false) {
  const t = $('#toast');
  t.textContent = msg; t.className = bad ? 'bad' : '';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.textContent = ''; }, 4000);
}

async function api(path, method = 'GET', body) {
  const raw = body instanceof Blob;
  let res;
  try {
    res = await fetch(`/api/admin${path}`, {
      method, headers: body ? { 'Content-Type': raw ? body.type : 'application/json' } : {},
      body: raw ? body : body && JSON.stringify(body),
    });
  } catch { throw new Error('Serverga ulanib bo‘lmadi. Internetni tekshiring.'); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login') { editor.close(); showLogin(); }
  if (!res.ok) throw new Error(data.error === 'too_many' ? 'Juda ko‘p urinish. 15 daqiqadan keyin qayta urining.' : data.error || 'Xatolik yuz berdi');
  return data;
}
/** Tugmani ish tugaguncha o'chirib turadi va xatoni ko'rsatadi. */
const busy = async (button, fn) => {
  button.disabled = true;
  try { await fn(); } catch (e) { toast(e.message, true); } finally { button.disabled = false; }
};

/* ---------- Kirish ---------- */
const login = $('#login');
function showLogin() { $('#app').hidden = true; login.hidden = false; login.password.focus(); }
login.addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('.err', login); err.textContent = '';
  const button = $('button', login); button.disabled = true;
  try { await api('/login', 'POST', { password: login.password.value }); login.reset(); await boot(); }
  catch (x) { err.textContent = x.message; } finally { button.disabled = false; }
});
$('#logout').onclick = (e) => busy(e.target, async () => { await api('/logout', 'POST'); showLogin(); });

/* ---------- Formalar ---------- */
async function shrink(file) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('Bu faylni rasm sifatida ochib bo‘lmadi'); });
  const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
}

function field(f, value) {
  const input = (v, long) => (long ? el('textarea', { value: v || '', rows: 4 }) : el('input', { value: v || '' }));
  const label = f.label + (f.required ? ' *' : '');
  if (f.kind === 'i18n') {
    const inputs = Object.fromEntries(LANGS.map((l) => [l, input(value?.[l], f.long)]));
    return {
      node: el('fieldset', {}, el('legend', { textContent: label }), ...LANGS.map((l) => el('label', { className: 'lng' }, l.toUpperCase(), inputs[l]))),
      read: () => Object.fromEntries(LANGS.map((l) => [l, inputs[l].value])),
    };
  }
  if (f.kind === 'image') {
    let url = value || '';
    const img = el('img', { className: 'preview', alt: '' });
    const remove = el('button', { type: 'button', textContent: 'Rasmni olib tashlash', onclick: () => { url = ''; paint(); } });
    const paint = () => { img.hidden = remove.hidden = !url; if (url) img.src = url; };
    const file = el('input', { type: 'file', accept: 'image/*' });
    file.onchange = () => file.files[0] && busy(file, async () => {
      url = (await api('/images', 'POST', await shrink(file.files[0]))).url; paint();
    });
    paint();
    return { node: el('fieldset', {}, el('legend', { textContent: label }), img, file, el('div', {}, remove)), read: () => url };
  }
  const i = input(value, f.kind === 'lines');
  if (f.kind === 'url') i.type = 'url';
  return { node: el('label', {}, label, i), read: () => i.value };
}

function buildForm(fields, data, extra, onSave, onCancel) {
  const parts = fields.map((f) => [f.key, field(f, data?.[f.key])]);
  const save = el('button', { className: 'main', textContent: 'Saqlash' });
  const form = el('form', { className: 'edit', noValidate: true }, ...parts.map(([, p]) => p.node), ...extra,
    el('div', { className: 'buttons' }, save, onCancel && el('button', { type: 'button', textContent: 'Bekor qilish', onclick: onCancel })));
  form.onsubmit = (e) => {
    e.preventDefault();
    busy(save, () => onSave(Object.fromEntries(parts.map(([k, p]) => [k, p.read()]))));
  };
  return form;
}

/* ---------- Bo'limlar ---------- */
const title = (d) => d.title?.uz || d.name || '';

async function showItems(type) {
  const s = schema.types[type];
  const items = await api(`/items/${type}`);
  const edit = (item) => {
    const published = el('input', { type: 'checkbox', checked: item?.published ?? true });
    const sort = el('input', { type: 'number', value: item?.sort ?? items.length });
    const form = buildForm(s.fields, item?.data, [
      el('label', {}, 'Tartib raqami (kichigi birinchi chiqadi)', sort),
      el('label', { className: 'inline' }, published, 'Saytda ko‘rsatish'),
    ], async (data) => {
      await api(`/items/${type}${item ? `/${item.id}` : ''}`, item ? 'PUT' : 'POST', { data, sort: sort.value, published: published.checked });
      editor.close(); toast('Saqlandi'); await route();
    }, () => editor.close());
    form.prepend(el('h1', { textContent: item ? title(item.data) : `Yangi ${s.one}` }));
    editor.replaceChildren(form);
    editor.showModal();
  };
  return [
    el('div', { className: 'head' }, el('h1', { textContent: s.label }),
      el('button', { className: 'main', textContent: `Yangi ${s.one} qo‘shish`, onclick: () => edit() })),
    items.some((i) => i.sample) && el('p', { className: 'notice', textContent: 'Bu yerda namuna yozuvlar bor. Ularni haqiqiy ma’lumot bilan almashtiring yoki o‘chiring: tahrirlab saqlasangiz, “Namuna” belgisi yo‘qoladi.' }),
    items.length ? el('div', { className: 'list' }, ...items.map((i) => el('div', { className: 'row' },
      i.data.photo && el('img', { src: i.data.photo, alt: '' }),
      el('div', {}, el('strong', { textContent: title(i.data) }), el('div', { className: 'sub', textContent: [i.data.level, i.data.exam, i.data.score, i.data.certificate].filter(Boolean).join(', ') })),
      i.sample && el('span', { className: 'tag warn', textContent: 'Namuna' }),
      !i.published && el('span', { className: 'tag', textContent: 'Yashirilgan' }),
      el('button', { textContent: 'Tahrirlash', onclick: () => edit(i) }),
      el('button', { className: 'danger', textContent: 'O‘chirish', onclick: (e) => confirm(`“${title(i.data)}” o‘chirilsinmi? Buni qaytarib bo‘lmaydi.`) &&
        busy(e.target, async () => { await api(`/items/${type}/${i.id}`, 'DELETE'); toast('O‘chirildi'); await route(); }) }),
    ))) : el('p', { className: 'empty', textContent: `Hozircha bo‘sh. Birinchi ${s.one}ni qo‘shing.` }),
  ];
}

async function showLeads() {
  const leads = await api('/leads');
  const box = el('div', { className: 'list' });
  const search = el('input', { type: 'search', placeholder: 'Ism yoki telefon', ariaLabel: 'Qidirish' });
  const filter = el('select', { ariaLabel: 'Holat' }, el('option', { value: '', textContent: 'Barcha holatlar' }),
    ...Object.entries(STATUS).map(([value, textContent]) => el('option', { value, textContent })));
  const row = (l) => {
    const status = el('select', { ariaLabel: 'Holat' }, ...Object.entries(STATUS).map(([value, textContent]) => el('option', { value, textContent, selected: value === l.status })));
    const note = el('input', { value: l.note, placeholder: 'Izoh', ariaLabel: 'Izoh', maxLength: 1000 });
    const node = el('div', { className: `lead ${l.status}` },
      el('div', {}, el('strong', { textContent: l.name }), l.age && `, ${l.age} yosh`, el('br'),
        el('a', { className: 'tel', href: `tel:${l.phone.replace(/[^\d+]/g, '')}`, textContent: l.phone }),
        el('div', { className: 'sub', textContent: `${new Date(l.created_at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}, ${l.lang.toUpperCase()}` })),
      el('div', {}, el('div', { textContent: l.course || 'Kurs tanlanmagan' }), l.level && el('div', { textContent: `Test: ${l.level}` }), l.message && el('div', { className: 'sub', textContent: l.message })),
      el('div', { className: 'stack' }, status, note),
      el('button', { className: 'danger', textContent: 'O‘chirish', onclick: (e) => confirm(`${l.name} arizasi o‘chirilsinmi? Buni qaytarib bo‘lmaydi.`) &&
        busy(e.target, async () => { await api(`/leads/${l.id}`, 'DELETE'); leads.splice(leads.indexOf(l), 1); paint(); }) }));
    const save = (input) => () => busy(input, async () => {
      Object.assign(l, await api(`/leads/${l.id}`, 'PATCH', { status: status.value, note: note.value }));
      node.className = `lead ${l.status}`; count(leads); toast('Saqlandi');
    });
    status.onchange = save(status); note.onchange = save(note);
    return node;
  };
  const paint = () => {
    const q = search.value.trim().toLowerCase(), digits = q.replace(/\D/g, '');
    const found = leads.filter((l) => (!filter.value || l.status === filter.value) &&
      (!q || l.name.toLowerCase().includes(q) || (digits && l.phone.replace(/\D/g, '').includes(digits))));
    box.replaceChildren(...(found.length ? found.map(row)
      : [el('p', { className: 'empty', textContent: leads.length ? 'Mos ariza topilmadi.' : 'Hali ariza yo‘q. Saytdagi forma orqali yuborilgan arizalar shu yerda chiqadi.' })]));
    count(leads);
  };
  search.oninput = filter.onchange = paint;
  paint();
  // Yangi arizalar sahifani yangilamasdan chiqadi; yozilayotgan izohga tegilmaydi
  let seen = JSON.stringify(leads);
  const timer = setInterval(async () => {
    if (!box.isConnected) return clearInterval(timer);
    if (document.hidden || $('#app').hidden || box.contains(document.activeElement)) return;
    const fresh = await api('/leads').catch(() => null);
    if (!fresh || JSON.stringify(fresh) === seen || box.contains(document.activeElement)) return;
    seen = JSON.stringify(fresh);
    leads.splice(0, leads.length, ...fresh);
    paint();
  }, 20000);
  return [LOCAL && el('p', { className: 'notice', textContent: 'Bu kompyuteringizdagi sinov nusxasi. Internetdagi saytdan yuborilgan arizalar bu yerda chiqmaydi: ularni internetdagi saytning admin panelida ko‘ring.' }),
    el('div', { className: 'head' }, el('h1', { textContent: 'Arizalar' }), search, filter,
    el('a', { className: 'button', href: '/api/admin/leads.csv', textContent: 'Excelga yuklash' })), box];
}

async function showSettings() {
  const form = buildForm(schema.settings, await api('/settings'), [], async (data) => { await api('/settings', 'PUT', data); toast('Saqlandi'); });
  form.classList.add('page');
  return [el('div', { className: 'head' }, el('h1', { textContent: 'Sozlamalar' })), form];
}

/* ---------- Yo'naltirish ---------- */
function count(leads) {
  const n = leads.filter((l) => l.status === 'new').length;
  $('#newcount').textContent = n || '';
}
async function route() {
  const page = location.hash.slice(1) || 'leads';
  for (const a of $('#nav').children) a.hash === `#${page}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  try {
    const nodes = await (page === 'settings' ? showSettings() : Object.hasOwn(schema.types, page) ? showItems(page) : showLeads());
    if ((location.hash.slice(1) || 'leads') === page) view.replaceChildren(...nodes.filter(Boolean));
  } catch (e) { toast(e.message, true); }
}
async function boot() {
  schema = await api('/schema');
  $('#nav').replaceChildren(
    el('a', { href: '#leads' }, 'Arizalar', el('span', { id: 'newcount' })),
    ...Object.entries(schema.types).map(([k, s]) => el('a', { href: `#${k}`, textContent: s.label })),
    el('a', { href: '#settings', textContent: 'Sozlamalar' }));
  login.hidden = true; $('#app').hidden = false;
  count(await api('/leads'));
  await route();
}
addEventListener('hashchange', () => schema && route());
boot().catch(() => showLogin());
