<div align="center">
  <img src="public/images/tuychi-mark.webp" width="120" alt="To‘ychi AI logotipi" />
  <h1>To‘ychi AI</h1>
  <p><strong>To‘y va tadbirlarni rejalashtirish, xizmatlarni tanlash va bron qilish platformasi</strong></p>
  <p>Buxorodan boshlangan o‘zbekcha loyiha</p>
  <p>
    <a href="https://tuychiai.vercel.app/"><strong>Jonli saytni ochish</strong></a> ·
    <a href="https://tuychiai.vercel.app/table-builder"><strong>3D dasturxonni sinash</strong></a> ·
    <a href="docs/Toychi-AI-Hackathon.mp4"><strong>2 daqiqalik video</strong></a>
  </p>
</div>

## To‘ychi AI qanday muammoni hal qiladi?

200 kishilik to‘y rejalashtirayotgan oila zal, fotograf va katering takliflarini turli joylardan yig‘adi. Narxlarni solishtirish va byudjetni yangilab borish ham vaqt oladi. To‘ychi AI xizmat qidirish, tavsiyalar olish, bron yuborish va xarajatlarni kuzatishni bitta tadbirga bog‘laydi.

## Platforma nimalarni bajaradi?

| Imkoniyat | Saytda qanday ishlaydi |
| --- | --- |
| **Xizmatlar katalogi** | Hudud, narx, sig‘im va bo‘sh vaqt bo‘yicha qidiruv. To‘yxona, musiqa, dekor, foto, transport va boshqa toifalardagi xizmatlarni taqqoslash mumkin. |
| **AI rejalashtiruvchi** | Tadbir matnidan hudud, mehmonlar soni va byudjetni aniqlaydi. Katalogdagi mos xizmatlar, taxminiy xarajatlar va tayyorgarlik vazifalarini tavsiya qiladi. |
| **Bron va byudjet** | Mijoz bron yuboradi, hamkor uni tasdiqlaydi. Bron xarajati tadbir byudjetida ko‘rinadi. Click va Payme oqimlari simulyatsiya rejimida ishlaydi. |
| **3D dasturxon** | Stol shakli, o‘rinlar va taom miqdorini tanlash mumkin. Tizim mehmonlar sonidan stol sonini va jami xarajatni hisoblaydi. 2D ko‘rinish ham mavjud. |
| **Tadbir boshqaruvi** | Mehmonlar ro‘yxati, stolga joylashtirish, vazifalar, sarpo va QR kodli taklifnomalar. Mehmonlar qatnashishini onlayn bildirishi mumkin. |

Namoyish katalogida **41 ta demo xizmat** bor. Har biriga alohida illyustratsiya va bron oldidan tekshiriladigan tafsilotlar qo‘shilgan. Namuna e’lonlar va rasm illyustratsiyalari saytda belgilangan.

## Uchta rol

| Rol | Vazifasi |
| --- | --- |
| **Mijoz** | Tadbir yaratadi, AI reja tuzadi, xizmat bron qiladi va byudjetni kuzatadi. |
| **Hamkor** | Xizmatlarini boshqaradi, bron so‘rovlarini ko‘rib chiqadi, kalendar va statistikani kuzatadi hamda katering taklifi yuboradi. |
| **Administrator** | Hamkorlarni tasdiqlaydi, e’lon va sharhlarni moderatsiya qiladi, bronlar va demo to‘lovlarni kuzatadi. |

## Hakamlar uchun namoyish

1. [Katalogni oching](https://tuychiai.vercel.app/services). Hudud sifatida **Buxoro**ni tanlang va masalan, to‘yxonalarni solishtiring.
2. Mijoz hisobi bilan [AI rejalashtiruvchini oching](https://tuychiai.vercel.app/ai-planner). «Buxoroda 200 kishilik to‘y qilmoqchiman. Byudjetim 200 million so‘m» deb yozing. Reja, xizmat tavsiyalari va byudjet taqsimotini ko‘ring.
3. [3D dasturxonni oching](https://tuychiai.vercel.app/table-builder). 200 mehmon va 10 o‘rinli stol uchun **20 ta stol** hisoblanadi. Har bir stolga bitta Buxoro oshi qo‘shib, jami narx o‘zgarishini ko‘ring. Bu qismni hisobga kirmasdan sinash mumkin.
4. [Ovozli videoda](docs/Toychi-AI-Hackathon.mp4) mijoz bron yuboradi, hamkor uni tasdiqlaydi va administrator shu bronni o‘z panelida topadi.

[Uchta kabinetning desktop va mobil skrinshotlari](docs/screenshots/README.md) · [Namoyishning batafsil qadamlari](DEMO.md)

## Texnologiyalar

**Next.js · TypeScript · Tailwind CSS · Auth.js · Prisma · Neon PostgreSQL · Three.js · Vercel**

Mahalliy muhitda SQLite ishlatiladi. Groq kaliti berilsa, rejalashtiruvchi qo‘shimcha AI tavsiyalarini chiqaradi. Kalit bo‘lmasa, u katalog ma’lumotlari va rejalashtirish qoidalari asosida ishlaydi.

## Mahalliy ishga tushirish

Node.js **22.12+ (22.x)** yoki **24.x** hamda npm kerak. Windows PowerShell’da loyiha papkasidan quyidagilarni bajaring.

~~~powershell
npm.cmd ci
if (!(Test-Path -LiteralPath '.env')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
}
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"
~~~

Hosil bo‘lgan qiymatni mahalliy `.env` faylidagi `AUTH_SECRET`ga yozing. Demo hisoblar uchun shu faylda 12–128 belgili `DEMO_PASSWORD` belgilang. Mahalliy baza uchun `DATABASE_URL=file:./prisma/dev.db`.

~~~powershell
npm.cmd run db:init
npm.cmd run db:seed
$env:TUYCHI_LOCAL_DEMO = '1'
npm.cmd run dev -- --hostname localhost
~~~

[Mahalliy kirish sahifasi](http://localhost:3000/login) orqali **Mijoz**, **Hamkor** yoki **Super Admin** demo tugmasini tanlang. Bu tugmalar mahalliy muhitda ishlaydi. Ochiq saytda mijoz va hamkor [ro‘yxatdan o‘tishi](https://tuychiai.vercel.app/register) mumkin. Administrator hisobi yopiq tartibda yaratiladi.

## Tekshiruv va joylashtirish

~~~powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
~~~

[Neon va Vercel bo‘yicha yo‘riqnoma](docs/DEPLOYMENT.md) · [Texnik holat va funksional sinovlar](HANDOVER.md)
