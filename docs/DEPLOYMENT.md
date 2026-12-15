# Neon va Vercel

## 1. Neon

Neon konsolida PostgreSQL loyiha va bo‘sh database yarating. Connect oynasidan bir xil branch va database uchun pooled hamda direct ulanish satrlarini oling. Lokal loyiha ildizida Git tomonidan chetlab o‘tiladigan `.env.deploy.local` faylini yarating:

~~~dotenv
DATABASE_URL=
DIRECT_URL=
DEPLOY_CUSTOMER_EMAIL=
DEPLOY_CUSTOMER_PASSWORD=
DEPLOY_BUSINESS_EMAIL=
DEPLOY_BUSINESS_PASSWORD=
DEPLOY_ADMIN_EMAIL=
DEPLOY_ADMIN_PASSWORD=
~~~

`DATABASE_URL`ga pooled, `DIRECT_URL`ga direct satrni kiriting. Agar direct satr bo‘sh bo‘lsa, buyruq uni pooled hostdan hosil qiladi. Uch rol qiymatlari bo‘sh qolsa, buyruq mahalliy faylga alohida loginlar, kuchli parollar va AUTH_SECRET yozadi. Hisoblar seed vaqtida yaratiladi. Takroriy seed mavjud parollarni almashtirmaydi.

~~~powershell
npm.cmd ci
npm.cmd run deploy:prepare
~~~

Bu buyruq Neon migratsiyalarini qo‘llaydi, demo katalog va hisoblarni yaratadi, so‘ng mahalliy SQLite uchun Prisma clientni qayta generatsiya qiladi. `prisma/dev.db` mahalliy namoyish uchun saqlanadi. Neon’da yangi demo ma’lumotlar yaratiladi.

## 2. GitHub va Vercel

GitHub’da bo‘sh private repo oching. Tekshirilgan deploy branchni o‘sha repoga yuboring. Vercel’da **Add New → Project** orqali repozitoriyni import qiling va Production branchni tanlang. Framework preset **Next.js**. `vercel.json` build buyrug‘ini beradi.

Vercel **Production** muhiti uchun:

| Qiymat | Manba |
| --- | --- |
| DATABASE_URL | Neon pooled ulanish satri |
| AUTH_SECRET | Yangi, kamida 32 belgili tasodifiy sir |
| GROQ_API_KEY | Ixtiyoriy. Faqat jonli Groq rejimi uchun |

~~~powershell
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"
~~~

Auth.js Vercel hostini avtomatik aniqlaydi. Import vaqtida AUTH_URL qiymatini bo‘sh qoldirish mumkin. Neon migratsiya satri va seed parollari Vercel runtime uchun kerak emas. Preview’da deploy ishlatilsa, uning baza muhiti alohida belgilanadi. Production’da tezkor demo tugmalari o‘chiriladi. Maxfiy media va servis rasmlari Neon PostgreSQL’da `bytea` bo‘lib saqlanadi va mavjud ruxsat tekshiruvlari bilan o‘qiladi.

## 3. Tekshiruv

Avval Vercel bergan HTTPS manzilni oching. Katalog, uch rolga haqiqiy login, AI planner, tadbir va budjet, 3D dasturxon, bron tasdiqlash va simulyatsion to‘lov chekini tekshiring. Custom domainni Vercel Domains bo‘limida asosiy URL tekshirilganidan keyin ulang. Faqat Vercel ko‘rsatgan DNS qiymatlaridan foydalaning.

## Mahalliy SQLite zaxirasi

Agar mahalliy `.env` ichida Neon sozlamasi turgan bo‘lsa ham, PowerShell muhitida SQLite manzilini aniq belgilang. Quyidagi buyruqlar mavjud demo ma’lumotlarini saqlab, localhost’da alohida port ochadi.

~~~powershell
$env:DATABASE_URL = 'file:./prisma/dev.db'
$env:AUTH_URL = 'http://localhost:3007'
$env:TUYCHI_LOCAL_DEMO = '1'
$env:TUYCHI_BROWSER_SMOKE = '1'
npx.cmd prisma generate
npm.cmd run dev -- --hostname localhost --port 3007
~~~

Git checkpoint `demo-day-sqlite` → `807dde4`.
