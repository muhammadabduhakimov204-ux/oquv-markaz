const $ = (s, root = document) => root.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const store = {
  get: () => { try { return sessionStorage.getItem('level') || ''; } catch { return ''; } },
  set: (v) => { try { sessionStorage.setItem('level', v); } catch { /* xotira yopiq bo'lsa ham test ishlaydi */ } },
};

/* Talaffuz */
if ('speechSynthesis' in window) {
  for (const b of document.querySelectorAll('.say')) {
    b.hidden = false;
    b.onclick = () => {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(b.dataset.say);
      u.lang = 'en-GB'; u.rate = 0.85;
      b.classList.add('on');
      u.onend = u.onerror = () => b.classList.remove('on');
      speechSynthesis.speak(u);
    };
  }
}

/* Mobil menyu */
const menu = $('.menu');
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
document.addEventListener('click', (e) => { if (menu?.open && !menu.contains(e.target)) menu.open = false; });

/* Ariza */
const form = $('#lead');
if (form) {
  const t = JSON.parse(form.dataset.t);
  const status = $('.status', form);
  const level = store.get();
  if (level) { const n = $('.levelnote', form); n.textContent = `${t.level} ${level}`; n.hidden = false; }

  for (const a of document.querySelectorAll('[data-course]'))
    a.addEventListener('click', () => { form.course.value = a.dataset.course; });

  const fail = (code) => {
    status.className = 'status bad';
    status.textContent = t[code] || t.net;
    const input = ['name', 'phone', 'consent'].includes(code) && form.elements[code];
    if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); }
  };
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    if (f.name.value.trim().length < 2) return fail('name');
    if (f.phone.value.replace(/\D/g, '').length < 9) return fail('phone');
    if (!f.consent.checked) return fail('consent');
    const button = $('button', form);
    button.disabled = true;
    status.className = 'status'; status.textContent = t.sending;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.name.value, phone: f.phone.value, age: f.age.value, course: f.course.value, message: f.message.value,
          website: f.website.value, consent: true, level, lang: document.documentElement.lang,
        }),
      });
      if (!res.ok) return fail((await res.json()).error);
      form.reset();
      status.className = 'status good'; status.textContent = t.ok;
    } catch { fail('net'); } finally { button.disabled = false; }
  });
}

/* Dars mashqi */
const quiz = $('.quiz');
if (quiz) {
  const button = $('button', quiz);
  const items = JSON.parse($('script', quiz).textContent).map(([q, right, ...wrong], i) => {
    const note = el('p', { role: 'status' });
    const box = el('fieldset', {}, el('legend', { textContent: q, lang: 'en' }),
      ...shuffle([right, ...wrong]).map((o) => el('label', { className: 'opt', lang: 'en' }, el('input', { type: 'radio', name: `q${i}`, value: o }), o)), note);
    button.before(box);
    return { right, note, i };
  });
  button.hidden = false;
  quiz.addEventListener('submit', (e) => {
    e.preventDefault();
    for (const { right, note, i } of items) {
      const ok = quiz.elements[`q${i}`].value === right;
      note.className = ok ? 'good' : 'bad';
      note.textContent = ok ? quiz.dataset.right : `${quiz.dataset.wrong} ${right}`;
    }
  });
}

/* Daraja testi */
const test = $('#test');
if (test) {
  const t = JSON.parse(test.dataset.t);
  const questions = JSON.parse($('script', test).textContent);
  const run = () => {
    let i = 0, score = 0;
    const show = () => {
      if (i === questions.length) return finish(score);
      const [q, right, ...wrong] = questions[i];
      const answer = (o) => { if (o === right) score++; i++; show(); };
      const head = el('p', { className: 'q', textContent: q, lang: 'en', tabIndex: -1 });
      test.replaceChildren(
        el('p', { textContent: `${i + 1} / ${questions.length}` }),
        el('progress', { max: questions.length, value: i }), head,
        el('div', { className: 'answers' },
          ...shuffle([right, ...wrong]).map((o) => el('button', { type: 'button', textContent: o, lang: 'en', onclick: () => answer(o) })),
          el('button', { type: 'button', className: 'skip', textContent: t.dontKnow, onclick: () => answer(null) })));
      head.focus({ preventScroll: true });
    };
    show();
  };
  const finish = (score) => {
    const level = score <= 3 ? 'A1' : score <= 6 ? 'A2' : score <= 9 ? 'B1' : 'B2';
    store.set(`${level} (${score}/${questions.length})`);
    const h = el('h1', { textContent: t.done, tabIndex: -1 });
    test.replaceChildren(h, el('p', { className: 'level', textContent: level }),
      el('p', { textContent: `${score} / ${questions.length} ${t.correct}. ${t.note}` }),
      el('p', { className: 'actions' }, el('a', { className: 'btn', href: `/${t.lang}#contact`, textContent: t.signup }),
        el('button', { className: 'btn line', type: 'button', textContent: t.again, onclick: run })));
    h.focus({ preventScroll: true });
  };
  const start = $('button', test);
  start.hidden = false;
  start.onclick = run;
}
