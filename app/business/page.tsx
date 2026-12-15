import Link from "next/link";
import { requireRole } from "../../lib/current-user";
import { AccountShell } from "../account-shell";

export default async function BusinessDashboard() {
  const user = await requireRole("BUSINESS");
  return <AccountShell title="Hamkor kabineti" name={user.name}><Link href="/business/bookings" className="primary-button mt-8">Bronlar</Link> <Link href="/business/services" className="primary-button mt-8">Xizmatlarim</Link> <Link href="/business/calendar" className="primary-button mt-8">Kalendar</Link> <Link href="/business/catering" className="primary-button mt-8">Katering</Link></AccountShell>;
}
