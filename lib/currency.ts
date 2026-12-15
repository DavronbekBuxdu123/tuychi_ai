export function formatUzs(amount: number) {
  return `${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so‘m`;
}

export const pricingUnits = {
  PERSON: "kishi uchun",
  TABLE: "stol uchun",
  HOUR: "soatiga",
  DAY: "kuniga",
  ITEM: "dona uchun",
  PACKAGE: "paket uchun",
};
