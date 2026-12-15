import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { bookingStatuses } from "../../../lib/booking-core";
import { formatUzs } from "../../../lib/currency";
import { AccountShell } from "../../account-shell";
import { LedgerChart } from "../../ledger-chart";

export default async function BusinessAnalytics() {
  const user = await requireRole("BUSINESS");
  const business = await db.businessProfile.findUnique({ where: { ownerId: user.id } });
  if (!business) return <AccountShell title="Hamkor analitikasi" name={user.name} />;
  const match = { resource: { service: { businessId: business.id } } };
  const [bookings, paid, commissions, productsSold, quotes, ratings] = await Promise.all([
    db.booking.groupBy({ by: ["status"], where: match, _count: true }),
    db.payment.aggregate({ where: { order: { booking: match }, status: "SIMULATED_SUCCESS" }, _sum: { amountUzs: true } }),
    db.order.aggregate({ where: { booking: match, status: "PAID" }, _sum: { commissionUzs: true } }),
    db.productOrderItem.findMany({ where: { product: { businessId: business.id } }, select: { quantity: true, unitUzs: true } }),
    db.cateringOrder.aggregate({ where: { request: { businessId: business.id } }, _sum: { totalUzs: true } }),
    db.review.aggregate({ where: { service: { businessId: business.id }, status: "APPROVED" }, _avg: { rating: true } }),
  ]);
  const chart = bookings.map((entry) => ({ label: bookingStatuses[entry.status], value: entry._count }));
  const totals = [
    ["Demo bron daromadi", formatUzs(paid._sum.amountUzs ?? 0)],
    ["Demo bron komissiyasi", formatUzs(commissions._sum.commissionUzs ?? 0)],
    ["Mahsulot savdosi", formatUzs(productsSold.reduce((sum, item) => sum + item.quantity * item.unitUzs, 0))],
    ["Katering takliflari summasi", formatUzs(quotes._sum.totalUzs ?? 0)],
    ["O‘rtacha reyting", ratings._avg.rating?.toFixed(1) ?? "—"],
  ];
  return <AccountShell title="Hamkor analitikasi" name={user.name}><dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">{totals.map(([label, value]) => <div key={label} className="rounded-2xl border border-bronze/15 bg-white p-4"><dt className="text-sm">{label}</dt><dd className="mt-2 font-bold">{value}</dd></div>)}</dl><section className="mt-6 rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="mb-4 font-serif text-3xl">Bron holatlari</h2><LedgerChart data={chart} money={false} /></section></AccountShell>;
}
