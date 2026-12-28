const t = (uz, ru, en) => ({ uz, ru, en });

export const seedSettings = {
  name: 'English Markaz',
  phone: '+998 00 000 00 00',
  phone2: '',
  headline: t('Ingliz tilida bemalol gapiring', 'Говорите по-английски свободно', 'Speak English with ease'),
  intro: t(
    'Noldan boshlovchilar, maktab o‘quvchilari va IELTS topshiruvchilar uchun ingliz tili kurslari. Darajangizni bepul testda bilib oling.',
    'Курсы английского для начинающих, школьников и тех, кто готовится к IELTS. Узнайте свой уровень с помощью бесплатного теста.',
    'English courses for beginners, school students and IELTS candidates. Find out your level with a free test.'),
  address: t('', '', ''), hours: t('', '', ''),
  map: '', telegram: '', instagram: '',
};

export const seedItems = {
  courses: [
    { level: 'A1–A2', title: t('Boshlang‘ich ingliz tili', 'Английский с нуля', 'Beginner English'),
      desc: t('Alifbo va talaffuzdan boshlab, kundalik mavzularda oddiy suhbat qurishgacha.', 'От алфавита и произношения до простого разговора на бытовые темы.', 'From the alphabet and pronunciation to simple everyday conversation.') },
    { level: 'B1–B2', title: t('Umumiy ingliz tili', 'Общий английский', 'General English'),
      desc: t('Grammatika, tinglash, o‘qish va ayniqsa ko‘p gapirish mashqlari.', 'Грамматика, аудирование, чтение и особенно много разговорной практики.', 'Grammar, listening, reading and, above all, plenty of speaking.') },
    { level: 'B2–C1', title: t('IELTSga tayyorlov', 'Подготовка к IELTS', 'IELTS preparation'),
      desc: t('Imtihonning to‘rt bo‘limi: Listening, Reading, Writing va Speaking.', 'Четыре части экзамена: Listening, Reading, Writing и Speaking.', 'All four papers: Listening, Reading, Writing and Speaking.') },
    { level: 'Kids', title: t('Bolalar uchun ingliz tili', 'Английский для детей', 'English for kids'),
      desc: t('O‘yin, qo‘shiq va rasmlar orqali birinchi so‘z va gaplar.', 'Первые слова и фразы через игры, песни и картинки.', 'First words and phrases through games, songs and pictures.') },
  ].map((c) => ({ duration: t('', '', ''), schedule: t('', '', ''), price: t('', '', ''), ...c })),
  teachers: [1, 2, 3].map((n) => ({
    sample: true, name: `Ustoz ismi ${n}`, photo: '', certificate: '',
    role: t('Ingliz tili o‘qituvchisi', 'Преподаватель английского', 'English teacher'),
    bio: t('Bu yerda ustoz haqida qisqacha ma’lumot bo‘ladi.', 'Здесь будет краткая информация о преподавателе.', 'A short introduction to the teacher goes here.'),
  })),
  results: [1, 2, 3].map((n) => ({
    sample: true, name: `O‘quvchi ismi ${n}`, exam: 'IELTS', score: '0.0', year: '', photo: '', quote: t('', '', ''),
  })),
  lessons: [
    { level: 'A1', title: t('Salomlashish va tanishish', 'Приветствие и знакомство', 'Greetings and introductions'),
      body: t(
        '“Hello” har qanday vaziyatga mos, “Hi” esa do‘stlar orasida ishlatiladi.\n\nO‘zingizni tanishtirish uchun “I am...” yoki qisqa shaklda “I’m...” deng: I’m Aziza. I’m from Tashkent.\n\n“How are you?” savoliga odatda “I’m fine, thank you. And you?” deb javob beriladi.',
        '«Hello» подходит к любой ситуации, а «Hi» используют среди друзей.\n\nЧтобы представиться, скажите «I am...» или коротко «I’m...»: I’m Aziza. I’m from Tashkent.\n\nНа вопрос «How are you?» обычно отвечают: «I’m fine, thank you. And you?»',
        '“Hello” works in any situation, while “Hi” is for friends.\n\nTo introduce yourself, say “I am...” or the short form “I’m...”: I’m Aziza. I’m from Tashkent.\n\nThe usual answer to “How are you?” is “I’m fine, thank you. And you?”'),
      words: 'hello | salom | здравствуйте\nname | ism | имя\nfriend | do‘st | друг\nthank you | rahmat | спасибо\ngoodbye | xayr | до свидания',
      quiz: 'I ___ Aziza. | am | is | are\nHow ___ you? | are | is | am\n___ to meet you! | Nice | Fine | Well' },
    { level: 'A1', title: t('Present Simple: odatlar', 'Present Simple: привычки', 'Present Simple: habits'),
      body: t(
        'Har doim yoki tez-tez takrorlanadigan ishlar haqida Present Simple bilan gapiramiz: I drink tea every morning.\n\nHe, she va it bilan fe’lga -s yoki -es qo‘shiladi: She drinks tea. He watches films.\n\nInkor uchun don’t, he/she/it bilan esa doesn’t ishlatiladi: He doesn’t drink coffee.',
        'О том, что происходит всегда или регулярно, говорим в Present Simple: I drink tea every morning.\n\nС he, she и it к глаголу добавляется -s или -es: She drinks tea. He watches films.\n\nДля отрицания нужно don’t, а с he/she/it — doesn’t: He doesn’t drink coffee.',
        'We use the Present Simple for things that happen always or regularly: I drink tea every morning.\n\nWith he, she and it, add -s or -es to the verb: She drinks tea. He watches films.\n\nFor negatives use don’t, or doesn’t with he/she/it: He doesn’t drink coffee.'),
      words: 'every day | har kuni | каждый день\nusually | odatda | обычно\nwake up | uyg‘onmoq | просыпаться\nwork | ishlamoq | работать\nnever | hech qachon | никогда',
      quiz: 'She ___ to school every day. | goes | go | going\nThey ___ like coffee. | don’t | doesn’t | isn’t\n___ he work here? | Does | Do | Is' },
    { level: 'A2', title: t('Past Simple: kecha nima bo‘ldi?', 'Past Simple: что было вчера?', 'Past Simple: what happened yesterday?'),
      body: t(
        'Tugagan ish haqida Past Simple bilan gapiramiz. To‘g‘ri fe’llarga -ed qo‘shiladi: I worked yesterday.\n\nNoto‘g‘ri fe’llarni yodlash kerak: go — went, see — saw, buy — bought.\n\nSavol va inkorda did ishlatiladi, fe’l esa asl shakliga qaytadi: Did you see him? I didn’t see him.',
        'О завершённых действиях говорим в Past Simple. К правильным глаголам добавляется -ed: I worked yesterday.\n\nНеправильные глаголы нужно выучить: go — went, see — saw, buy — bought.\n\nВ вопросах и отрицаниях используем did, а глагол возвращается в начальную форму: Did you see him? I didn’t see him.',
        'We use the Past Simple for finished actions. Regular verbs take -ed: I worked yesterday.\n\nIrregular verbs have to be learned: go — went, see — saw, buy — bought.\n\nQuestions and negatives use did, and the verb returns to its base form: Did you see him? I didn’t see him.'),
      words: 'yesterday | kecha | вчера\nlast week | o‘tgan hafta | на прошлой неделе\nago | oldin | назад\nbought | sotib oldi | купил\nwent | bordi | пошёл',
      quiz: 'We ___ to Samarkand last week. | went | go | goed\nDid you ___ the film? | see | saw | seen\nI ___ buy it. | didn’t | don’t | wasn’t' },
  ],
};
