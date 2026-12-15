# To‘ychi AI

O‘zbek tilida tadbir rejalashtirish, xizmat qidirish, bron, byudjet va dasturxon platformasi. Joriy holat [HANDOVER.md](HANDOVER.md) faylida.

## Mahalliy ishga tushirish

Node.js 22.12+ (22.x) yoki 24.x va npm kerak. Windows PowerShell orqali loyiha papkasida:

~~~powershell
npm.cmd ci
if (!(Test-Path -LiteralPath '.env')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
}
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"
~~~

Buyruq natijasini mahalliy `.env` faylidagi `AUTH_SECRET` qiymatiga yozing. Demo hisoblarni yaratish uchun shu faylda 12–128 belgili alohida `DEMO_PASSWORD`ni belgilang.

~~~powershell
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run dev
~~~

[http://localhost:3000](http://localhost:3000). SQLite fayli odatda `prisma/dev.db` manzilida saqlanadi. Boshqa fayl ishlatish uchun `.env` ichida `DATABASE_URL` ni o‘zgartiring. Sxemaga o‘zgarish kiritganda ishlab chiqish bazasida `npm.cmd run db:migrate -- --name change_description` ishlating. Mavjud ma’lumotni avval zaxiralang.

### Demo hisoblar

| Rol | Elektron pochta |
| --- | --- |
| Mijoz | mijoz@demo.tuychi-ai.uz |
| Hamkor | hamkor@demo.tuychi-ai.uz |
| Administrator | admin@demo.tuychi-ai.uz |

Mahalliy `DEMO_PASSWORD` qiymatidan foydalaning. Seed 200 mehmon va 200 000 000 so‘m byudjetli Buxoro to‘yini, 41 ta demo xizmatni va 25 ta katering mahsulotini qo‘shadi. Demo hamkor Zarafshon zali bronlarini tasdiqlaydi.

Tezkor demo tugmalarini mahalliy sinovda yoqish uchun PowerShell orqali:

~~~powershell
$env:TUYCHI_LOCAL_DEMO = '1'
$env:AUTH_URL = 'http://localhost:3000'
npm.cmd run dev -- --hostname localhost
~~~

Sahifani aynan [localhost:3000](http://localhost:3000/login) orqali oching. Production rejimida demo tugmalari o‘chiriladi va seed orqali yaratilgan demo administrator hisobi bloklanadi.

Jonli AI tavsiyalari uchun `.env`da `GROQ_API_KEY`ni, kerak bo‘lsa `AI_MODEL` va `AI_BASE_URL`ni belgilang. Kalit bo‘lmasa, AI rejalashtiruvchi mahalliy demo rejimidan foydalanadi.

## Tekshirish

~~~powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
node scripts/smoke.mjs
npm.cmd run build
npm.cmd run start
~~~

`scripts/smoke.mjs` ishlayotgan serverni talab qiladi. To‘liq yozuv sinovi uchun alohida baza va portdan foydalaning. Aniq buyruqlar [HANDOVER.md](HANDOVER.md) faylida.

Hackathon namoyishi bosqichlari [DEMO.md](DEMO.md) faylida. Yangilangan sahifalarning desktop va mobil ko‘rinishlari [skrinshotlar galereyasida](docs/screenshots/README.md).

## Production

Neon PostgreSQL va Vercel uchun migratsiya, uch rol hisobi va GitHub importi qadamlari [deploy yo‘riqnomasida](docs/DEPLOYMENT.md). Mahalliy namoyish uchun SQLite va `demo-day-sqlite` Git branchi saqlangan.

Deploy kodi [GitHub main](https://github.com/DavronbekBuxdu123/tuychi_ai/tree/main) branchida. Neon migratsiyasi, demo seed va uch rolga kirish tekshirildi. Vercel’dagi ochiq manzil import va deploy tugagach tekshiriladi.
