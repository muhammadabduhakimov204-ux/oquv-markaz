// Kontent turlari. Server tekshiruvi ham, admin formasi ham shu ro'yxatdan quriladi.
export const LANGS = ['uz', 'ru', 'en'];

export const TYPES = {
  courses: {
    label: 'Kurslar', one: 'kurs',
    fields: [
      { key: 'title', label: 'Kurs nomi', kind: 'i18n', required: true },
      { key: 'level', label: 'Daraja (masalan, A1–A2)', kind: 'text' },
      { key: 'desc', label: 'Tavsif', kind: 'i18n', long: true },
      { key: 'duration', label: 'Davomiyligi', kind: 'i18n' },
      { key: 'schedule', label: 'Dars jadvali', kind: 'i18n' },
      { key: 'price', label: 'Narxi (bo‘sh bo‘lsa, “narxini so‘rang” chiqadi)', kind: 'i18n' },
    ],
  },
  teachers: {
    label: 'Ustozlar', one: 'ustoz',
    fields: [
      { key: 'name', label: 'Ism, familiya', kind: 'text', required: true },
      { key: 'photo', label: 'Rasm', kind: 'image' },
      { key: 'role', label: 'Yo‘nalishi', kind: 'i18n' },
      { key: 'certificate', label: 'Sertifikat (masalan, IELTS 8.0)', kind: 'text' },
      { key: 'bio', label: 'Qisqacha ma’lumot', kind: 'i18n', long: true },
    ],
  },
  results: {
    label: 'Natijalar', one: 'natija',
    fields: [
      { key: 'name', label: 'O‘quvchi ismi', kind: 'text', required: true },
      { key: 'exam', label: 'Imtihon (IELTS, CEFR...)', kind: 'text' },
      { key: 'score', label: 'Natija', kind: 'text', required: true },
      { key: 'year', label: 'Yil', kind: 'text' },
      { key: 'photo', label: 'Rasm yoki sertifikat', kind: 'image' },
      { key: 'quote', label: 'O‘quvchi fikri', kind: 'i18n', long: true },
    ],
  },
  lessons: {
    label: 'Bepul darslar', one: 'dars',
    fields: [
      { key: 'title', label: 'Dars mavzusi', kind: 'i18n', required: true },
      { key: 'level', label: 'Daraja', kind: 'text' },
      { key: 'body', label: 'Tushuntirish', kind: 'i18n', long: true },
      { key: 'words', label: 'So‘zlar. Har qatorda: inglizcha | o‘zbekcha | ruscha', kind: 'lines' },
      { key: 'quiz', label: 'Mashq. Har qatorda: savol | to‘g‘ri javob | xato | xato', kind: 'lines' },
    ],
  },
  faq: {
    label: 'Savol-javob', one: 'savol',
    fields: [
      { key: 'title', label: 'Savol', kind: 'i18n', required: true },
      { key: 'answer', label: 'Javob', kind: 'i18n', long: true, required: true },
    ],
  },
};

export const SETTINGS = [
  { key: 'name', label: 'Markaz nomi', kind: 'text', required: true },
  { key: 'phone', label: 'Telefon raqami', kind: 'text', required: true },
  { key: 'phone2', label: 'Ikkinchi telefon', kind: 'text' },
  { key: 'headline', label: 'Bosh sahifadagi asosiy gap', kind: 'i18n', required: true },
  { key: 'intro', label: 'Bosh sahifadagi qisqa matn', kind: 'i18n', long: true },
  { key: 'address', label: 'Manzil', kind: 'i18n' },
  { key: 'hours', label: 'Ish vaqti', kind: 'i18n' },
  { key: 'map', label: 'Xarita havolasi (https://...)', kind: 'url' },
  { key: 'telegram', label: 'Telegram havolasi (https://...)', kind: 'url' },
  { key: 'instagram', label: 'Instagram havolasi (https://...)', kind: 'url' },
];

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Faqat ma'lum maydonlarni oladi; xato bo'lsa { error } qaytaradi. */
export function clean(fields, input) {
  const data = {};
  for (const f of fields) {
    const v = input?.[f.key];
    if (f.kind === 'i18n') {
      data[f.key] = Object.fromEntries(LANGS.map((l) => [l, str(v?.[l], 5000)]));
      if (f.required && !data[f.key].uz) return { error: `“${f.label}” o‘zbekcha to‘ldirilishi kerak` };
      continue;
    }
    data[f.key] = str(v, f.kind === 'lines' ? 10000 : 500);
    if (f.required && !data[f.key]) return { error: `“${f.label}” to‘ldirilishi kerak` };
    if (f.kind === 'url' && data[f.key] && !/^https?:\/\/[^\s]+$/i.test(data[f.key]))
      return { error: `“${f.label}” https:// bilan boshlanishi kerak` };
    if (f.kind === 'image' && data[f.key] && !/^\/img\/\d+$/.test(data[f.key]))
      return { error: 'Rasm manzili noto‘g‘ri' };
  }
  return { data };
}

export const parseLines = (text) =>
  (text || '').split('\n').map((l) => l.split('|').map((p) => p.trim())).filter((p) => p.length > 1 && p[0]);
