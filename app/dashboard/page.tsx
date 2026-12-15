import Link from "next/link";
import { requireRole } from "../../lib/current-user";
import { AccountShell } from "../account-shell";

export default async function Dashboard() {
  const user = await requireRole("CUSTOMER");
  return <AccountShell title="Mijoz kabineti" name={user.name}><Link className="primary-button mt-8" href="/dashboard/events">Tadbirlarim</Link> <Link className="primary-button mt-8" href="/dashboard/bookings">Bronlarim</Link> <Link className="primary-button mt-8" href="/dashboard/ai">Tadbir yordamchisi</Link> <Link className="primary-button mt-8" href="/dashboard/favorites">Saralanganlar</Link> <Link className="primary-button mt-8" href="/dashboard/cart">Savatcha</Link> <Link className="primary-button mt-8" href="/dashboard/orders">Mahsulot buyurtmalari</Link> <Link className="primary-button mt-8" href="/dashboard/budget">Byudjetlar</Link> <Link className="primary-button mt-8" href="/dashboard/tasks">Vazifalar</Link> <Link className="primary-button mt-8" href="/dashboard/guests">Mehmonlar</Link></AccountShell>;
}
