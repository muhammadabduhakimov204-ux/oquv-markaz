# O‘quv markazi sayti

Uch tilli (o‘zbek, rus, ingliz) sayt va admin panel. Node.js, Express, Postgres.

- Sayt: `/uz`, `/ru`, `/en`
- Daraja testi: `/uz/test`, bepul darslar: `/uz/lessons`
- Admin panel: `/admin` (parol: `ADMIN_PASSWORD`)

## Kompyuterda ishga tushirish

1. `npm install`
2. `.env.example` nusxasini `.env` deb saqlang va `ADMIN_PASSWORD` yozing (kamida 10 belgi)
3. `npm run dev`, so‘ng http://localhost:3000

`DATABASE_URL` bo‘sh bo‘lsa, ma’lumotlar foydalanuvchi papkasidagi `.oquv-markaz-data` ichida saqlanadi (OneDrive’dan tashqarida). Testlar: `npm test`.

## Serverda

Render bepul web service (`render.yaml`) va Neon Postgres. Kerakli o‘zgaruvchilar: `DATABASE_URL`, `ADMIN_PASSWORD`. Ixtiyoriy: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (yangi ariza haqida xabar).
Matnlar tarjimasi `src/i18n.js` faylida, qolgan hamma kontent admin panelda o‘zgaradi.
