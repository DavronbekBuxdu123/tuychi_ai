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
