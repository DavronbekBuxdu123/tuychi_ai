import Link from "next/link";
import { requireRole } from "../lib/current-user";
import { listEvents } from "../lib/events";
import { formatEventDate } from "../lib/event-budget";
import { formatUzs } from "../lib/currency";
import { AccountShell } from "./account-shell";

export async function EventWorkspace({ title, area }: { title: string; area: "budget" | "coordination" | "sarpo" }) {
  const user = await requireRole("CUSTOMER");
  const records = await listEvents(user.id);
  const events = area === "sarpo" ? records.filter((event) => event.type === "WEDDING" || event.type === "ENGAGEMENT") : records;
  return <AccountShell title={title} name={user.name}>
    {events.length === 0 ? <Link href="/dashboard/events" className="primary-button mt-5">Tadbirlarim</Link> : <ul className="mt-5 grid gap-4 sm:grid-cols-2">{events.map((event) => <li className="rounded-2xl border border-bronze/15 bg-white p-5" key={event.id}>
      <Link className="font-bold text-bronze underline" href={`/dashboard/events/${event.id}${area === "budget" ? "" : `/${area}`}`}>{event.name}</Link>
      <p className="mt-2 text-sm">{formatEventDate(event.startsAt)} · {formatUzs(event.budgetUzs)}</p>
    </li>)}</ul>}
  </AccountShell>;
}
