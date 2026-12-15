export const bookingStatuses = {
  PENDING: "Javob kutilmoqda", CONFIRMED: "Tasdiqlangan", REJECTED: "Rad etilgan",
  CANCELLED: "Bekor qilingan", COMPLETED: "Yakunlangan",
} as const;

export const paymentMethods = { CLICK_DEMO: "Click Demo", PAYME_DEMO: "Payme Demo", CASH: "Naqd to‘lov (demo)" } as const;

export function overlaps(firstStart: Date, firstEnd: Date, secondStart: Date, secondEnd: Date) {
  return firstStart < secondEnd && firstEnd > secondStart;
}

export function bookingTotal(price: number, unit: string, guests: number, start: Date, end: Date) {
  const hours = (end.getTime() - start.getTime()) / 3_600_000;
  const quantity = unit === "PERSON" ? guests : unit === "TABLE" ? Math.ceil(guests / 10)
    : unit === "HOUR" ? Math.ceil(hours) : unit === "DAY" ? Math.ceil(hours / 24) : 1;
  return price * quantity;
}

export function availabilityDays(now: Date, count = 14) {
  const dayMs = 86_400_000;
  const offset = 5 * 3_600_000;
  const beginning = Math.floor((now.getTime() + offset) / dayMs) * dayMs - offset;
  return Array.from({ length: count }, (_, index) => {
    const startsAt = new Date(beginning + index * dayMs);
    return { startsAt, endsAt: new Date(startsAt.getTime() + dayMs) };
  });
}
