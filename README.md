# UzbekAI

Minimalist oq dizayndagi, Gemini API bilan ishlaydigan AI chat demo-loyihasi.

## Kerak bo‘ladi
- Node.js 18 yoki undan yangi versiya (Node.js 22 tavsiya qilinadi)
- Gemini API kaliti: https://aistudio.google.com/apikey

## O‘rnatish (Windows)
1. ZIP faylni to‘liq oching.
2. VS Code'da `UzbekAI` papkasini oching.
3. Terminalni oching.
4. Paketlarni o‘rnating:

   ```bash
   npm install
   ```

5. `.env.example` faylidan nusxa oling va nusxasini `.env` deb nomlang.
   - File Explorer'da fayl kengaytmalari ko‘rinishini yoqing.
   - Fayl nomi aynan `.env` bo‘lsin, `.env.txt` emas.
6. `.env` faylini ochib, kalitingizni kiriting:

   ```env
   GEMINI_API_KEY=BU_YERGA_YANGI_API_KEYINGIZ
   PORT=3000
   ```

7. Serverni ishga tushiring:

   ```bash
   npm start
   ```

8. Brauzerda `http://localhost:3000` manzilini oching.

## Muhim
- Saytni Live Server orqali emas, `npm start` orqali oching.
- API kaliti serverdagi `.env` faylida qoladi; `app.js` yoki HTML ichiga qo‘ymang.
- `.env` faylini GitHub'ga yuklamang.
- API ishlashi Google AI Studio hisobingiz, model mavjudligi, limit va billing shartlariga bog‘liq.
- Suhbatlar hozircha brauzer xotirasida joriy sahifa davomida ishlaydi; akkauntlararo sinxronlash yoki doimiy server bazasi yo‘q.
- Bu boshlang‘ich loyiha. Ommaga chiqarishdan oldin foydalanuvchi autentifikatsiyasi, so‘rov cheklovi va qo‘shimcha xavfsizlik choralarini qo‘shing.
