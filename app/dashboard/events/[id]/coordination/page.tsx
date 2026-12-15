import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountShell } from "../../../../account-shell";
import { Agenda } from "../../../../coordination/agenda";
import { GuestList } from "../../../../coordination/guests";
import { InvitationForm } from "../../../../coordination/invitation-form";
import { requireRole } from "../../../../../lib/current-user";
import { db } from "../../../../../lib/db";
import { eventScope } from "../../../../../lib/events";

export default async function Coordination({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; team?: string }>;
}) {
  const user = await requireRole("CUSTOMER");
  const [{ id }, { error, team }] = await Promise.all([params, searchParams]);
  const event = await db.event.findFirst({
    where: { id, ...eventScope(user.id) },
    include: {
      owner: { select: { id: true, name: true } },
      members: { include: { user: { select: { id: true, name: true } } } },
      tasks: { orderBy: [{ done: "asc" }, { priority: "asc" }, { dueAt: "asc" }] },
      timeline: { orderBy: { startsAt: "asc" } }, guestList: { orderBy: { name: "asc" } }, tables: { orderBy: { label: "asc" } },
      digitalInvitation: { include: { responses: { orderBy: { createdAt: "desc" }, take: 200 } } },
    },
  });
  if (!event) notFound();
  const owner = event.ownerId === user.id;
  const editable = owner || event.members.some((member) => member.userId === user.id && member.role === "EDITOR");
  return <AccountShell title={event.name} name={user.name}>
    <Link href={`/dashboard/events/${event.id}`} className="mt-3 inline-block text-bronze underline">Tadbir byudjeti</Link>
    {error && <p role="alert" className="mt-4 text-red-800">{error === "capacity" ? "Bu stolda yetarli joy yo‘q." : error === "timeline" ? "Dastur vaqti tadbir doirasida bo‘lishi kerak." : "Ma’lumotlarni tekshiring."}</p>}
    <Agenda eventId={event.id} editable={editable} start={event.startsAt} tasks={event.tasks} timeline={event.timeline} people={[event.owner, ...event.members.map((member) => member.user)]} />
    <GuestList eventId={event.id} editable={editable} guests={event.guestList} tables={event.tables} />
    <InvitationForm eventId={event.id} eventName={event.name} start={event.startsAt} editable={editable} owner={owner} team={team} invitation={event.digitalInvitation} responses={event.digitalInvitation?.responses ?? []} />
  </AccountShell>;
}
