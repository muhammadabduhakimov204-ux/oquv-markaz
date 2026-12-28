// Ikkinchi to'plam: mavjud bazaga ham bir marta qo'shiladi (db.js).
// sort: birinchi to'plam darslari orasiga daraja bo'yicha tushishi uchun
const t = (uz, ru, en) => ({ uz, ru, en });

export const seedItems2 = {
  lessons: [
    { sort: 1, level: 'A1', title: t('Raqamlar va vaqt', 'Числа и время', 'Numbers and time'),
      body: t(
        'Soatni so‘rash uchun “What time is it?” deymiz. Javob “It’s” bilan boshlanadi: It’s five o’clock.\n\nYarim uchun half past ishlatiladi: 7:30 — half past seven. Chorak uchun quarter: 7:15 — quarter past seven, 7:45 — quarter to eight.\n\nAniq soat oldida at qo‘yiladi: The lesson starts at nine.',
        'Чтобы узнать время, спрашиваем «What time is it?». Ответ начинается с «It’s»: It’s five o’clock.\n\nДля половины используем half past: 7:30 — half past seven. Для четверти — quarter: 7:15 — quarter past seven, 7:45 — quarter to eight.\n\nПеред точным временем ставим at: The lesson starts at nine.',
        'To ask the time, say “What time is it?” The answer starts with “It’s”: It’s five o’clock.\n\nUse half past for thirty minutes: 7:30 — half past seven. Use quarter for fifteen: 7:15 — quarter past seven, 7:45 — quarter to eight.\n\nPut at before an exact time: The lesson starts at nine.'),
      words: 'hour | soat | час\nminute | daqiqa | минута\nmorning | ertalab | утро\nevening | kechqurun | вечер\nlate | kech | поздно',
      quiz: 'The lesson starts ___ nine. | at | on | in\n7:30 is ___ past seven. | half | quarter | thirty\nWhat time ___ it? | is | are | does' },
    { sort: 1, level: 'A1', title: t('Do‘konda', 'В магазине', 'At the shop'),
      body: t(
        'Narxni so‘rash: bitta narsa uchun “How much is it?”, ko‘p narsa uchun “How much are they?”\n\nBiror narsani xushmuomalalik bilan so‘rash uchun “Can I have...?” yoki “I’d like...” deng: Can I have a bottle of water, please?\n\nSotuvchi “Can I help you?” desa va siz shunchaki ko‘rayotgan bo‘lsangiz: I’m just looking, thank you.',
        'Чтобы узнать цену одного предмета, спросите «How much is it?», нескольких — «How much are they?».\n\nВежливая просьба: «Can I have...?» или «I’d like...»: Can I have a bottle of water, please?\n\nЕсли продавец спросил «Can I help you?», а вы просто смотрите, ответьте: I’m just looking, thank you.',
        'To ask the price of one thing, say “How much is it?” For several things, say “How much are they?”\n\nTo ask for something politely, use “Can I have...?” or “I’d like...”: Can I have a bottle of water, please?\n\nIf the assistant asks “Can I help you?” and you are only browsing, say: I’m just looking, thank you.'),
      words: 'price | narx | цена\ncheap | arzon | дешёвый\nexpensive | qimmat | дорогой\npay | to‘lamoq | платить\nsize | o‘lcham | размер',
      quiz: 'How much ___ these shoes? | are | is | do\nCan I ___ a bottle of water, please? | have | has | having\nI’m just ___, thank you. | looking | look | looked' },
    { sort: 2, level: 'A2', title: t('Present Continuous: hozir nima bo‘lyapti?', 'Present Continuous: что происходит сейчас?', 'Present Continuous: what is happening now?'),
      body: t(
        'Ayni damda bo‘layotgan ish uchun am/is/are + fe’l + -ing ishlatamiz: I am reading. They are playing.\n\nPresent Simple odatni, Present Continuous esa hozirgi ishni bildiradi: I drink tea every day, but now I am drinking coffee.\n\nKnow, like, want kabi fe’llar odatda -ing shaklida ishlatilmaydi: I want some water.',
        'О том, что происходит прямо сейчас, говорим с am/is/are + глагол + -ing: I am reading. They are playing.\n\nPresent Simple описывает привычку, а Present Continuous — действие в данный момент: I drink tea every day, but now I am drinking coffee.\n\nГлаголы know, like, want обычно не используются в форме -ing: I want some water.',
        'For something happening right now, use am/is/are + verb + -ing: I am reading. They are playing.\n\nThe Present Simple describes a habit; the Present Continuous describes this moment: I drink tea every day, but now I am drinking coffee.\n\nVerbs such as know, like and want are not normally used in the -ing form: I want some water.'),
      words: 'now | hozir | сейчас\nat the moment | ayni damda | в данный момент\nwait | kutmoq | ждать\nlisten | tinglamoq | слушать\nwear | kiymoq | носить (одежду)',
      quiz: 'She ___ a book now. | is reading | reads | read\nThey ___ football at the moment. | are playing | is playing | play\nI ___ some water. | want | am wanting | wants' },
    { sort: 2, level: 'A2', title: t('Taqqoslash: katta, kattaroq, eng katta', 'Сравнение: больше, самый большой', 'Comparing: bigger, the biggest'),
      body: t(
        'Qisqa sifatlarga -er qo‘shiladi va than ishlatiladi: Tashkent is bigger than Samarkand.\n\nUzun sifatlar oldiga more qo‘yiladi: English is more useful than I thought.\n\n“Eng” ma’nosi uchun the -est yoki the most: the tallest building, the most interesting film. Istisnolar: good — better — the best, bad — worse — the worst.',
        'К коротким прилагательным добавляется -er, затем идёт than: Tashkent is bigger than Samarkand.\n\nПеред длинными ставится more: English is more useful than I thought.\n\nДля значения «самый» — the -est или the most: the tallest building, the most interesting film. Исключения: good — better — the best, bad — worse — the worst.',
        'Add -er to short adjectives and follow with than: Tashkent is bigger than Samarkand.\n\nPut more before long adjectives: English is more useful than I thought.\n\nFor the top of a group, use the -est or the most: the tallest building, the most interesting film. Exceptions: good — better — the best, bad — worse — the worst.'),
      words: 'better | yaxshiroq | лучше\nworse | yomonroq | хуже\nuseful | foydali | полезный\ntall | baland | высокий\neasy | oson | лёгкий',
      quiz: 'This book is ___ than that one. | more interesting | interestinger | most interesting\nHe is the ___ student in the class. | best | better | good\nMy bag is ___ than yours. | heavier | more heavy | heaviest' },
    { sort: 3, level: 'B1', title: t('Present Perfect: tajriba haqida', 'Present Perfect: об опыте', 'Present Perfect: talking about experience'),
      body: t(
        'Hayotiy tajriba haqida, qachonligini aytmasdan gapirsak, have/has + fe’lning uchinchi shakli ishlatiladi: I have visited London.\n\nAniq vaqt aytilsa, Past Simple kerak: I visited London in 2023.\n\nSavolda ever, inkorda never ishlatiladi: Have you ever eaten sushi? I have never seen snow.',
        'Об опыте без указания времени говорим с have/has + третья форма глагола: I have visited London.\n\nЕсли время названо, нужен Past Simple: I visited London in 2023.\n\nВ вопросах используем ever, в отрицаниях — never: Have you ever eaten sushi? I have never seen snow.',
        'To talk about experience without saying when, use have/has + past participle: I have visited London.\n\nIf you give the time, use the Past Simple: I visited London in 2023.\n\nUse ever in questions and never in negatives: Have you ever eaten sushi? I have never seen snow.'),
      words: 'ever | biror marta | когда-либо\nalready | allaqachon | уже\nyet | hali | ещё (не)\njust | hozirgina | только что\nexperience | tajriba | опыт',
      quiz: 'Have you ever ___ to London? | been | be | was\nI ___ him in 2020. | met | have met | meet\nShe has ___ seen snow. | never | ever | yet' },
  ],
  faq: [
    { title: t('Darajamni qanday bilaman?', 'Как узнать свой уровень?', 'How do I find out my level?'),
      answer: t('Saytdagi bepul testni topshiring: 12 ta savol, taxminan 5 daqiqa. Aniq darajani ustoz suhbat orqali belgilaydi.', 'Пройдите бесплатный тест на сайте: 12 вопросов, около 5 минут. Точный уровень преподаватель определит в беседе.', 'Take the free test on this site: 12 questions, about 5 minutes. A teacher will confirm your exact level in conversation.') },
    { title: t('Kursga qanday yozilaman?', 'Как записаться на курс?', 'How do I join a course?'),
      answer: t('Quyidagi formada ismingiz va telefon raqamingizni qoldiring yoki o‘zingiz qo‘ng‘iroq qiling. Biz siz bilan bog‘lanib, guruh va dars vaqtini kelishamiz.', 'Оставьте имя и телефон в форме ниже или позвоните сами. Мы свяжемся с вами и подберём группу и время занятий.', 'Leave your name and phone number in the form below, or call us. We will get in touch to agree on a group and a time.') },
    { title: t('Saytdagi darslar pullikmi?', 'Уроки на сайте платные?', 'Do the lessons on this site cost anything?'),
      answer: t('Yo‘q. Saytdagi barcha darslar va daraja testi bepul, ro‘yxatdan o‘tish ham shart emas.', 'Нет. Все уроки на сайте и тест на уровень бесплатны, регистрация не нужна.', 'No. Every lesson on this site and the level test are free, and you don’t need to sign up.') },
  ],
};
