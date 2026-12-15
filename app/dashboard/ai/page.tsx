import Link from "next/link";
import { requireRole } from "../../../lib/current-user";
import { listEvents } from "../../../lib/events";
import { AccountShell } from "../../account-shell";
import { AssistantForm } from "./form";

export default async function AssistantPage() {
  const user = await requireRole("CUSTOMER");
  const events = await listEvents(user.id);
  return <AccountShell title="Tadbir yordamchisi" name={user.name}>
    <p className="mt-4 text-sm text-bronze">{process.env.GROQ_API_KEY?.trim() ? "Tadbir ma’lumotlari va Groq tavsiyalari" : "Mahalliy demo yordamchi"} · Byudjet, bron, dasturxon va tayyorgarlik savollari</p>
    {events.length ? <AssistantForm events={events.map(({ id, name }) => ({ id, name }))} /> : <Link href="/dashboard/events" className="primary-button mt-6">Tadbir yaratish</Link>}
  </AccountShell>;
}
