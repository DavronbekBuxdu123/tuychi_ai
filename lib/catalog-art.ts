const art: Record<string, string> = {
  venues: "/images/premium/venues.webp",
  music: "/images/premium/music.webp",
  photo: "/images/premium/photo.webp",
  catering: "/images/premium/catering.webp",
  decor: "/images/premium/decor.webp",
  transport: "/images/premium/transport.webp",
};

export const heroPhoto = "/images/buxoro-venue.png";
export const tablePhoto = "/images/premium/table.webp";

export function categoryPhoto(slug: string) {
  return art[slug];
}

const productArt: Record<string, string> = {
  "demo-atlas-quti": "/images/premium/gift.webp",
  "demo-oltin-taklifnoma": "/images/premium/invitation.webp",
  "demo-stol-shamdoni": "/images/premium/candle.webp",
  "demo-chinni-likopcha": "/images/premium/plates.webp",
};

export function productPhoto(slug: string) {
  return productArt[slug];
}

const illustratedServices = new Set([
  "chinor-zali", "samar-zali", "bog-marosim", "hovli-ziyofat", "oilaviy-menu", "ziyofat-menu", "shirinlik-stoli", "choy-dasturxoni", "zarafshon-katering",
  "karnay-surnay", "jonli-kvartet", "dutor-ijro", "ziyofat-dj", "sevgi-hikoyasi", "oilaviy-foto", "foto-burchak", "jonli-efir", "mikroavtobus",
  "kelin-kuyov-avto", "kelin-libosi", "kelin-pardoz", "atlas-noma", "oltin-noma", "mehmon-esdaligi", "sarpo-quti", "sahna-tovush", "hovli-chodir",
  "oq-arka", "anor-fotozona", "oltin-markaz", "bahor-markaz", "tadbir-kuni", "toliq-xizmat", "nikoh-oqshomi", "korporativ-boshlovchi", "atlas-boshlovchi",
]);

const originalServiceArt: Record<string, string> = {
  "zarafshon-zali": heroPhoto,
  "buxoro-sadosi": art.music,
  "karvon-foto": art.photo,
  "buxoro-dasturxoni": art.catering,
  "anor-bezak": art.decor,
};

export function demoServicePhoto(slug: string) {
  if (!slug.startsWith("demo-")) return undefined;
  const key = slug.slice(5);
  return illustratedServices.has(key) ? `/images/listings/${key}.webp` : originalServiceArt[key];
}

export function isIllustrativeServicePhoto(path: string) {
  return path === heroPhoto || path.startsWith("/images/listings/") || Object.values(art).includes(path);
}
