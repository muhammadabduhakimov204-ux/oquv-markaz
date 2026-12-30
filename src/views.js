import { QUESTIONS, T } from './i18n.js';
import { LANGS, parseLines } from './schema.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const json = (v) => JSON.stringify(v).replaceAll('<', '\\u003c');
const tr = (v, lang) => v?.[lang] || v?.uz || '';
const paras = (s) => esc(s).split(/\n{2,}/).filter(Boolean).map((p) => `<p>${p.replaceAll('\n', '<br>')}</p>`).join('');
const tel = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;

const speakerIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const phoneIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 3h3l1.6 4.6-2.2 1.7a12 12 0 0 0 5.700 5.700l1.700-2.200L21 14.400v3c0 2-1.600 3.600-3.600 3.600C9.500 21 3 14.500 3 6.600 3 4.600 4.600 3 6.600 3z"/></svg>';

const say = (word, t) => `<button class="say" type="button" data-say="${esc(word)}" aria-label="${esc(t.listen)}: ${esc(word)}" hidden>${speakerIcon}</button>`;
const badge = (item, t) => (item.sample ? ` <span class="sample">${t.sample}</span>` : '');

/** Bo'lim sarlavhasi lug'at maqolasi ko'rinishida: inglizcha so'z, transkripsiya, ma'nosi. */
const entry = (word, ipa, pos, title, t) => `<header class="entry">
  <h2>${esc(title)}</h2>
  <p class="headword" lang="en"><b>${word}</b> <span class="ipa">/${ipa}/</span> <i>${pos}</i> ${say(word, t)}</p>
</header>`;

function layout({ lang, site, path, base }, title, body, desc) {
  const t = T[lang];
  const rest = path.replace(/^\/(uz|ru|en)(?=\/|$)/, '');
  const home = `/${lang}`;
  const links = [['#courses', t.courses], ['#teachers', t.teachers], ['#results', t.results], ['/lessons', t.lessons], ['/test', t.test], ['#contact', t.contact]]
    .map(([h, l]) => `<a href="${home}${h}">${l}</a>`).join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc || tr(site.intro, lang))}">
<meta name="theme-color" content="#06382a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="canonical" href="${esc(base + path)}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(`${base}/${l}${rest}`)}">`).join('')}
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc || tr(site.intro, lang))}"><meta property="og:url" content="${esc(base + path)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..600;1,8..60,400&display=swap">
<link rel="stylesheet" href="/style.css">
<script src="/site.js" defer></script>
</head>
<body>
<header class="top">
  <div class="wrap bar">
    <a class="brand" href="${home}"><img src="/favicon.svg" alt="" width="34" height="34">${esc(site.name)}</a>
    <nav class="links">${links}</nav>
    <nav class="langs" aria-label="Language">${LANGS.map((l) => `<a href="/${l}${esc(rest)}" hreflang="${l}" lang="${l}" title="${T[l].langName}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</nav>
    <a class="callbtn" href="${tel(site.phone)}" aria-label="${t.call}: ${esc(site.phone)}">${phoneIcon}<span>${esc(site.phone)}</span></a>
    <details class="menu"><summary>${t.menu}</summary><nav>${links}</nav></details>
  </div>
</header>
<main>${body}</main>
<footer><div class="wrap foot">
  <strong>${esc(site.name)}</strong>
  <nav aria-label="${t.menu}">${links}</nav>
  <div class="reach"><a href="${tel(site.phone)}">${esc(site.phone)}</a>
  ${site.telegram ? `<a href="${esc(site.telegram)}" rel="noopener">Telegram</a>` : ''}
  ${site.instagram ? `<a href="${esc(site.instagram)}" rel="noopener">Instagram</a>` : ''}</div>
</div></footer>
</body></html>`;
}

const lessonList = (lessons, lang) => `<ul class="lessons">${lessons.map((l) => `<li><a href="/${lang}/lessons/${l.id}">
  <span class="lvl">${esc(l.data.level)}</span><span>${esc(tr(l.data.title, lang))}</span></a></li>`).join('')}</ul>`;

export function homePage(ctx, { courses, teachers, results, lessons, faq }) {
  const { lang, site } = ctx;
  const t = T[lang];
  const row = (k, v) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '');
  const photo = (url, name) => (url
    ? `<img src="${esc(url)}" alt="${esc(name)}" loading="lazy">`
    : `<span class="noimg" aria-hidden="true">${esc(name.slice(0, 1))}</span>`);

  const body = `
<section class="hero home"><div class="wrap stage">
  <div>
    <h1>${esc(tr(site.headline, lang))}</h1>
    <p>${esc(tr(site.intro, lang))}</p>
    <p class="actions"><a class="btn" href="#contact">${t.signup}</a><a class="btn line" href="/${lang}/test">${t.takeTest}</a></p>
  </div>
  <div class="sound" lang="en"><span class="word">speak</span>
    <span class="giantmeta"><span class="ipa">/spiːk/</span> <i>verb</i> <span lang="${lang}">${t.speakDef}</span></span>
    ${say('speak', t)}</div>
</div></section>

${courses.length ? `<section id="courses"><div class="wrap">
  ${entry('course', 'kɔːs', 'noun', t.coursesHead, t)}
  <div class="courses">${courses.map((c) => {
    const d = c.data; const name = tr(d.title, lang);
    return `<article>
      <p class="lvl big">${esc(d.level)}</p>
      <div><h3>${esc(name)}${badge(c, t)}</h3><p>${esc(tr(d.desc, lang))}</p></div>
      <div><dl>${row(t.duration, tr(d.duration, lang))}${row(t.schedule, tr(d.schedule, lang))}${row(t.price, tr(d.price, lang) || t.askPrice)}</dl>
      <a class="more" href="#contact" data-course="${esc(name)}">${t.choose}</a></div>
    </article>`;
  }).join('')}</div>
</div></section>` : ''}

${teachers.length ? `<section id="teachers" class="tint"><div class="wrap">
  ${entry('teacher', 'ˈtiːtʃə', 'noun', t.teachersHead, t)}
  <div class="teachers">${teachers.map((x) => {
    const d = x.data;
    return `<article>${photo(d.photo, d.name)}
      <h3>${esc(d.name)}${badge(x, t)}</h3>
      <p class="role">${esc([tr(d.role, lang), d.certificate].filter(Boolean).join(', '))}</p>
      <p>${esc(tr(d.bio, lang))}</p></article>`;
  }).join('')}</div>
</div></section>` : ''}

${results.length ? `<section id="results"><div class="wrap">
  ${entry('result', 'rɪˈzʌlt', 'noun', t.resultsHead, t)}
  <div class="results">${results.map((x) => {
    const d = x.data; const q = tr(d.quote, lang);
    return `<article><p class="score"><mark>${esc(d.score)}</mark> <span>${esc([d.exam, d.year].filter(Boolean).join(', '))}</span></p>
      ${d.photo ? photo(d.photo, d.name) : ''}
      <h3>${esc(d.name)}${badge(x, t)}</h3>${q ? `<blockquote>${esc(q)}</blockquote>` : ''}</article>`;
  }).join('')}</div>
</div></section>` : ''}

${lessons.length ? `<section class="ink" id="learn"><div class="wrap split">
  <div>${entry('learn', 'lɜːn', 'verb', t.lessonsHead, t)}<p>${t.lessonsLead}</p>
  <p class="actions"><a class="btn" href="/${lang}/lessons">${t.allLessons}</a></p></div>
  ${lessonList(lessons.slice(0, 5), lang)}
</div></section>` : ''}

${faq.length ? `<section id="faq"><div class="wrap split">
  ${entry('ask', 'ɑːsk', 'verb', t.faqHead, t)}
  <div class="faq">${faq.map((x) => `<details><summary>${esc(tr(x.data.title, lang))}</summary>${paras(tr(x.data.answer, lang))}</details>`).join('')}</div>
</div></section>` : ''}

<section id="contact" class="tint"><div class="wrap split">
  <div>
    ${entry('call', 'kɔːl', 'verb', t.contactHead, t)}
    <dl class="contacts">
      <div><dt>${t.phone}</dt><dd><a class="phone" href="${tel(site.phone)}">${esc(site.phone)}</a>${site.phone2 ? `<br><a class="phone" href="${tel(site.phone2)}">${esc(site.phone2)}</a>` : ''}</dd></div>
      ${row(t.address, tr(site.address, lang))}${row(t.hours, tr(site.hours, lang))}
    </dl>
    ${site.map ? `<a class="more" href="${esc(site.map)}" rel="noopener" target="_blank">${t.map}</a>` : ''}
  </div>
  <form id="lead" novalidate data-t="${esc(json({ name: t.eName, phone: t.ePhone, consent: t.eConsent, too_many: t.eMany, net: t.eNet, ok: t.ok, sending: t.sending, level: t.yourLevel }))}">
    <label>${t.fName}<input name="name" autocomplete="name" maxlength="100" required></label>
    <label>${t.fPhone}<input name="phone" type="tel" autocomplete="tel" maxlength="30" placeholder="+998" required></label>
    <div class="two">
      <label>${t.fCourse}<select name="course"><option value="">${t.fAny}</option>${courses.map((c) => `<option>${esc(tr(c.data.title, lang))}</option>`).join('')}</select></label>
      <label><span>${t.fAge} <small>(${t.optional})</small></span><input name="age" type="number" min="3" max="99" inputmode="numeric"></label>
    </div>
    <label><span>${t.fMsg} <small>(${t.optional})</small></span><textarea name="message" rows="3" maxlength="1000"></textarea></label>
    <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="levelnote" hidden></p>
    <label class="check"><input name="consent" type="checkbox" required><span>${t.consent}</span></label>
    <button class="btn">${t.send}</button>
    <p class="status" role="status"></p>
  </form>
</div></section>`;
  return layout(ctx, `${site.name}: ${tr(site.headline, lang)}`, body);
}

export function lessonsPage(ctx, lessons) {
  const t = T[ctx.lang];
  return layout(ctx, `${t.lessons} | ${ctx.site.name}`, `<section class="ink fill"><div class="wrap split">
    <div><h1>${t.lessonsHead}</h1><p>${t.lessonsLead}</p></div>
    ${lessons.length ? lessonList(lessons, ctx.lang) : `<p>${t.empty}</p>`}</div></section>`, t.lessonsLead);
}

export function lessonPage(ctx, lesson, next) {
  const { lang } = ctx; const t = T[lang]; const d = lesson.data;
  const words = parseLines(d.words); const quiz = parseLines(d.quiz);
  const title = tr(d.title, lang);
  return layout(ctx, `${title} | ${ctx.site.name}`, `<section class="hero small"><div class="wrap">
    <p><a href="/${lang}/lessons">${t.lessons}</a></p><h1>${esc(title)}</h1></div></section>
  <section><div class="wrap lesson">
    <div class="prose">${paras(tr(d.body, lang))}</div>
    ${words.length ? `<div><h2>${t.words}</h2><ul class="words">${words.map(([en, uz, ru]) =>
      `<li><b lang="en">${esc(en)}</b>${say(en, t)}${lang === 'en' ? '' : `<span>${esc(lang === 'ru' ? ru || uz : uz)}</span>`}</li>`).join('')}</ul></div>` : ''}
    ${quiz.length ? `<form class="quiz" data-right="${t.right}" data-wrong="${t.wrong}"><h2>${t.quiz}</h2>
      <noscript>${t.noJs}</noscript>
      <script type="application/json">${json(quiz)}</script>
      <button class="btn" hidden>${t.check}</button></form>` : ''}
    ${next ? `<p><a class="more" href="/${lang}/lessons/${next.id}">${t.next}: ${esc(tr(next.data.title, lang))}</a></p>` : ''}
    <p class="actions"><a class="btn line" href="/${lang}#contact">${t.signup}</a></p>
  </div></section>`, tr(d.body, lang).slice(0, 150));
}

export function testPage(ctx) {
  const { lang } = ctx; const t = T[lang];
  return layout(ctx, `${t.testHead} | ${ctx.site.name}`, `<section class="hero fill"><div class="wrap">
    <div id="test" data-t="${esc(json({ dontKnow: t.dontKnow, done: t.testDone, correct: t.correct, note: t.testNote, again: t.again, signup: t.signup, lang }))}">
      <h1>${t.testHead}</h1><p>${t.testLead}</p>
      <noscript>${t.noJs}</noscript>
      <button class="btn" type="button" hidden>${t.start}</button>
      <script type="application/json">${json(QUESTIONS)}</script>
    </div></div></section>`, t.testLead);
}

export const notFoundPage = (ctx) => layout(ctx, T[ctx.lang].nf,
  `<section class="hero fill"><div class="wrap"><h1>${T[ctx.lang].nf}</h1><p class="actions"><a class="btn" href="/${ctx.lang}">${T[ctx.lang].home}</a></p></div></section>`);
