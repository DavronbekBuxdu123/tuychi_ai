# To‘ychi AI hackathon demosini o‘tkazish

## Tayyorlash

Windows PowerShell’da loyiha ildizidan `npm.cmd run db:init`, `npm.cmd run db:seed` va `npm.cmd run dev` buyruqlarini bajaring. Paketlar o‘rnatilmagan bo‘lsa, [README.md](README.md) dagi `npm.cmd ci` bosqichidan boshlang. [http://localhost:3000](http://localhost:3000) manzilini oching.

Mijoz, hamkor va admin hisoblarining elektron pochta manzillari README.md da. Parol mahalliy `.env` faylidagi `DEMO_PASSWORD`. Boshqa mavjud baza yoki parolni demo uchun alohida sozlama bilan almashtirmang. Rollar orasida chiqish va qayta kirish yoki alohida brauzer sessiyasidan foydalanish mumkin.

## Buxorodagi 200 mehmonlik to‘y

1. Bosh sahifadagi qidiruvdan Buxoro xizmatlarini ko‘rsating. AI rejalashtiruvchiga mijoz sifatida kiring.
2. “Buxoroda 200 kishilik to‘y qilmoqchiman. Byudjetim 200 million so‘m.” deb yozing. Muvozanatli rejani yarating. Xizmatning katalog narxi bilan taxminiy xarajatni solishtiring.
3. Rejani demo to‘yga qo‘shing. Byudjetga xarajatlar, tadbir koordinatsiyasiga vazifalar tushganini ko‘rsating.
4. Zarafshon tantanalar zalining xizmat sahifasini oching. Kelajakdagi bo‘sh vaqtni tanlang, demo tadbirga bron so‘rovi yuboring.
5. Hamkor hisobida bronni tasdiqlang. Mijoz hisobida Click Demo yoki Payme Demo orqali simulyatsiya to‘lovini yakunlang. Chek va tadbirning to‘langan xarajatlar summasini ko‘rsating.
6. 3D dasturxonni oching, 200 mehmon va 10 o‘rin bilan 20 ta stol hisoblanishini ko‘rsating. Taomlar miqdorini o‘zgartiring, taxminiy isrof tavsiyasini qo‘llang, dasturxonni tadbirga bog‘lab saqlang.
7. Zarafshon hamkoriga dasturxon so‘rovi yuboring. Hamkor kabinetida narx taklifini yozing. Mijoz tasdiqlagach, taklif bitta byudjet majburiyati bo‘lganini ko‘rsating.
8. Tadbir sahifasida mehmonni stolga joylashtiring va taklifnomani yaratib, ochiq havola va QR kodni ko‘rsating. Bitta RSVP yuboring va kabinetga qaytib javobni tekshiring.
9. Administrator hisobida tadbirlar, bronlar va simulyatsiya to‘lovlari sonini ko‘rsating. Vaqt bo‘lsa, mahsulot savati va reklama moderatsiyasi demosini oching.

Standart QR havolasi localhost uchun. QR ni tadbir namoyishidan oldin shu muhitda tekshirib qo‘ying.

## Sinovlar

`npm.cmd test` hisob-kitoblar va SQLite qoidalarini tekshiradi. [HANDOVER.md](HANDOVER.md) yakuniy production tekshiruvini alohida SQLite faylida bajarish buyruqlarini beradi. O‘zgarish yozadigan demo sinovni asosiy foydalanuvchi bazasida ishga tushirmang.

## Bosh sahifa rasmi

[Mahalliy rasm](public/images/buxoro-venue.png) ImageGen vositasining ichki rejimida yaratildi. Asl reklama rasmi [tuychi.jpg](tuychi.jpg) dizayn namunasi. Rasm uchun ishlatilgan prompt:

> Create a photorealistic editorial wedding venue photograph for the To‘ychi AI marketplace homepage, inspired by premium cream, black and champagne-gold Uzbek wedding imagery. Wide landscape 3:2 frame to crop into a wide feature card. A warm evening Bukhara banquet hall with a beautiful tall arched floral backdrop, cream roses and lush white florals, candlelit elegant wedding tables with crisp ivory linen, finely carved geometric Uzbek stucco detailing, soft warm fairy lights and moody bronze shadows. Event photographer eye-level view, physically plausible lighting and composition, restrained inviting atmosphere, realistic natural materials. No people, no typography, no watermarks, no device mockups, no border. Main floral arch centered and fully visible with comfortable crop margins.
