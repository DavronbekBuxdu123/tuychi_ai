import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { formatEventDate } from "../../../lib/event-budget";
import { AccountShell } from "../../account-shell";
import { blockAvailability, removeAvailabilityBlock } from "../../management-actions";

export default async function BusinessCalendar({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const { error } = await searchParams;
  const resources = await db.bookableResource.findMany({
    where: { isActive: true, service: { business: { ownerId: user.id, status: "APPROVED" } } },
    include: { service: { select: { name: true } }, blocks: { orderBy: { startsAt: "asc" } } },
  });
  return <AccountShell title="Mavjudlik kalendari" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">{error === "booked" ? "Bu oraliqda tasdiqlangan bron bor." : "Vaqt oralig‘ini tekshiring."}</p>}
    {resources.length ? <form action={blockAvailability} className="mt-6 grid max-w-3xl gap-3 rounded-2xl border border-bronze/15 bg-white p-6 sm:grid-cols-2">
      <label className="field sm:col-span-2">Xizmat<select name="resourceId">{resources.map((resource) => <option key={resource.id} value={resource.id}>{resource.service.name} · {resource.name}</option>)}</select></label>
      <label className="field">Boshlanish<input name="startsAt" type="datetime-local" required /></label>
      <label className="field">Tugash<input name="endsAt" type="datetime-local" required /></label>
      <div><button type="submit" className="primary-button">Vaqtni band qilish</button></div>
    </form> : <p className="mt-6">Faol xizmat mavjud emas.</p>}
    <ul className="mt-6 space-y-3">{resources.flatMap((resource) => resource.blocks.map((block) => <li key={block.id} className="flex flex-wrap justify-between gap-3 rounded-2xl border border-bronze/15 bg-white p-4"><span>{resource.service.name} · {formatEventDate(block.startsAt)} — {formatEventDate(block.endsAt)}</span><form action={removeAvailabilityBlock.bind(null, block.id)}><button type="submit" className="text-sm font-semibold text-bronze underline">Bo‘shatish</button></form></li>))}</ul>
  </AccountShell>;
}
