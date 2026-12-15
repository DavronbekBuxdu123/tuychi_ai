# To‘ychi AI

To‘ychi AI — Buxorodan boshlangan o‘zbek tilidagi tadbir rejalashtirish va xizmatlar platformasi. Loyiha holatini [HANDOVER.md](HANDOVER.md), keyingi bosqichlarni [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) faylidan ko‘ring.

## Mahalliy ishga tushirish

Node.js 22.12+ (22.x) yoki 24.x va npm kerak. Windows PowerShell orqali loyiha papkasida quyidagilarni bajaring:

~~~powershell
npm.cmd ci
if (!(Test-Path -LiteralPath '.env')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
}
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run dev
~~~

Brauzerda [http://localhost:3000](http://localhost:3000) manzilini oching. Odatiy SQLite fayli `prisma/dev.db`. Boshqa baza fayli uchun `.env` ichida `DATABASE_URL` ni ko‘rsating.

- `npm.cmd run db:init` repozitoriydagi migratsiyalarni bazaga qo‘llaydi.
- `npm.cmd run db:migrate -- --name change_description` sxema o‘zgarishidan keyin ishlab chiqish migratsiyasini yaratadi. Mavjud ma’lumotni avval zaxiralang.
- `npm.cmd run db:seed` namunaviy katalog yozuvlarini qo‘shadi. Mavjud yozuvlar qayta bajarishda saqlanadi.

AI va kirish uchun ajratilgan muhit o‘zgaruvchilari `.env.example` da ko‘rsatilgan. Joriy bosqichda demo akkauntlar mavjud emas.

## Tekshirish

~~~powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run start
~~~
