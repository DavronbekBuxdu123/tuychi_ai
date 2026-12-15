import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { formatEventDate } from "../../../lib/event-budget";
import { AccountShell } from "../../account-shell";
import { markNotification } from "../../community-actions";

export default async function Notifications() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const items = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 70 });

  return <AccountShell title="Bildirishnomalar" name={user.name}>
    {items.length === 0 && <p className="mt-6">Bildirishnomalar hali yo‘q.</p>}
    <ul className="mt-6 space-y-4">{items.map((item) => <li key={item.id} className={`rounded-2xl border border-bronze/15 p-5 ${item.readAt ? "bg-white" : "bg-champagne/20"}`}>
      <p className="font-bold">{item.title}</p><p className="mt-1">{item.body}</p><p className="mt-1 text-sm text-stone-600">{formatEventDate(item.createdAt)}</p>
      <div className="mt-2 flex gap-4 text-sm text-bronze">{item.path && <Link className="underline" href={item.path}>Ochish</Link>}{!item.readAt && <form action={markNotification.bind(null, item.id)}><button className="underline" type="submit">O‘qildi</button></form>}</div>
    </li>)}</ul>
  </AccountShell>;
}
