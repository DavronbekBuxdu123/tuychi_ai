export const eventTypes = {
  WEDDING: "To‘y",
  CIRCUMCISION: "Sunnat to‘yi",
  BIRTHDAY: "Tug‘ilgan kun",
  ANNIVERSARY: "Yubiley",
  ENGAGEMENT: "Unashtiruv",
  FAMILY: "Oilaviy tadbir",
  CORPORATE: "Korporativ tadbir",
  CONFERENCE: "Konferensiya",
  GRADUATION: "Bitiruv kechasi",
  BANQUET: "Banket",
  OTHER: "Boshqa tadbir",
} as const;

export const expenseStatuses = {
  PLANNED: "Rejalashtirilgan",
  COMMITTED: "Tasdiqlangan",
  PAID: "To‘langan",
} as const;

export const expenseSides = {
  SHARED: "Umumiy",
  BRIDE: "Kelin tomoni",
  GROOM: "Kuyov tomoni",
} as const;

export function summarizeBudget(
  budget: number,
  guests: number,
  expenses: ReadonlyArray<{ amountUzs: number; status: keyof typeof expenseStatuses }>,
) {
  let planned = 0;
  let unpaid = 0;
  let paid = 0;
  for (const expense of expenses) {
    if (expense.status === "PLANNED") planned += expense.amountUzs;
    if (expense.status === "COMMITTED") unpaid += expense.amountUzs;
    if (expense.status === "PAID") paid += expense.amountUzs;
  }
  const committed = unpaid + paid;
  return {
    planned, unpaid, paid, committed,
    remaining: budget - committed,
    projectedRemaining: budget - committed - planned,
    costPerGuest: guests > 0 ? Math.round((committed + planned) / guests) : 0,
  };
}

export function tashkentDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+05:00`);
  if (!Number.isFinite(date.getTime())) return null;
  const local = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  return local.toISOString().slice(0, 16) === value ? date : null;
}

export function formatEventDate(value: Date) {
  return new Intl.DateTimeFormat("uz-UZ", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Tashkent" }).format(value);
}
