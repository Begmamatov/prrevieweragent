# PR Review Agent - O'rnatish va Sozlash Yo'riqnomasi

Ushbu loyiha GitLab-dagi Pull Request (Merge Request) larni sun'iy intelekt (AI) yordamida avtomatik tahlil qilish uchun mo'ljallangan.

## 🚀 Tezkor ishga tushirish

### 1. Loyihani nusxalash
Avval loyihani kompyuteringizga yuklab oling:
```bash
git clone <loyiha-manzili>
cd pr-review-agent
```

### 2. Sozlamalarni kiritish
`.env.example` faylidan nusxa olib, `.env` faylini yarating:
```bash
cp .env.example .env
```

`.env` faylini matn muharririda oching va quyidagi ma'lumotlarni kiriting:

- **GITLAB_URL**: GitLab instansingiz manzili (masalan: `https://gitlab.com` yoki o'zingizning serveringiz).
- **GITLAB_TOKEN**: GitLab-dan olingan Personal Access Token (shartli ruxsatlar: `api`, `read_repository`, `write_repository`).
- **GITLAB_WEBHOOK_SECRET**: Webhook-ni himoya qilish uchun ixtiyoriy sirli kalit (masalan: `my-super-secret`).
- **AI_PROVIDER**: Qaysi AI-dan foydalanmoqchisiz? (`openai` yoki `gemini`).
- **API_KEY**: Tanlangan AI provayderingiz uchun API kalit.

### 3. Docker orqali ishga tushirish
Eng oson yo'li - Docker-dan foydalanish:
```bash
docker-compose up -d
```

Agent standart holatda `3000`-portda ishga tushadi.

### 4. GitLab Webhook-ni sozlash
1. GitLab-dagi loyihangizga kiring.
2. **Settings** -> **Webhooks** bo'limiga o'ting.
3. Yangi webhook qo'shing:
   - **URL**: `http://server-manzili:3000/webhook`
   - **Secret Token**: `.env`-dagi `GITLAB_WEBHOOK_SECRET` bilan bir xil bo'lishi kerak.
   - **Triggers**: "Merge request events" ni belgilang.
4. "Add webhook" tugmasini bosing.

## 🛠 Mahalliy holda (Docker-siz) ishga tushirish

Agar sizga Docker kerak bo'lmasa, Node.js orqali ishlatishingiz mumkin:

1. Kutubxonalarni o'rnatish: `npm install`
2. Dasturni ishga tushirish: `npm run dev`
3. Testlarni tekshirish: `npm test`

## 📝 Xavfsizlik va Maslahatlar
- `.env` faylini hech qachon Git-ga yuklamang (u `.gitignore`-da bor).
- Katta hajmdagi (500 KB dan ko'p) o'zgarishlarni agent tahlil qilmasligi mumkin (sozlamalarda o'zgartirish mumkin).
- Xarajatlarni nazorat qilish uchun kichikroq modellar (masalan, `gpt-4-turbo`) tavsiya etiladi.

---
Batafsil ma'lumot uchun ingliz tilidagi [README.md](file:///Users/begmamatov/Desktop/own/pr-review-agent/README.md) faylini ko'ring.

## 🏠 Mahalliy (Office-da) ishlatish (jprq bilan)

Agar siz agentni o'zingizni kompyuteringizda ishlatmoqchi bo'lsangiz va u GitLab-ga ko'rinishi uchun `jprq` dan foydalansangiz, men maxsus skript tayyorladim.

### 1. Ishga tushirish:
Terminalda quyidagi buyruqni bosing:
```bash
./start-local.sh
```

### 2. Bu skript nima qiladi?
- Agentni **Docker** yordamida `4242`-portda ishga tushiradi (`docker-compose up -d`).
- Avtomatik ravishda `jprq http 4242 -s review-agent` buyrug'ini ishga tushiradi.
- Terminalda `jprq` sizga doimiy URL beradi (masalan: `https://review-agent.jprq.app`).

### 3. GitLab-da yangilash:
Subdomain ishlatilgani uchun URL o'zgarmaydi. Faqat birinchi marta `https://review-agent.jprq.app/webhook` manzilini GitLab sozlamalariga kiritsangiz kifoya. 

### 4. To'xtatish:
Ish kuningiz tugaganda terminalda `Ctrl + C` bossangiz, agent ham, jprq ham o'zi to'xtaydi.
