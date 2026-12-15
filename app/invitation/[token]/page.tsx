import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { submitRsvp } from "../../coordination-actions";
import { db } from "../../../lib/db";
import { formatEventDate } from "../../../lib/event-budget";
import { InvitationTools } from "./sharing";

export const metadata: Metadata = { title: "Taklifnoma", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const templates = {
  GOLD: "border-8 bg-ivory text-ink",
  FLORAL: "border-4 bg-rose-50 text-rose-950",
  MINIMAL: "border-2 bg-white text-stone-900",
} as const;
const messages: Record<string, string> = {
  saved: "Javobingiz qabul qilindi.", invalid: "Ism va javobni tekshiring.",
  limit: "Javoblar chegarasiga yetildi. Keyinroq qayta urinib ko‘ring.", exists: "Bu ism bilan javob yuborilgan.",
};

async function loadInvitation(token: string) {
  const invitation = await db.digitalInvitation.findUnique({
    where: { token, isPublic: true },
    select: { title: true, hosts: true, address: true, message: true, template: true, accent: true, startsAt: true, coverId: true },
  });
  return invitation ? { invitation, remaining: Math.max(0, invitation.startsAt.getTime() - Date.now()) } : null;
}

export default async function Invitation({ params, searchParams }: {
  params: Promise<{ token: string }>; searchParams: Promise<{ reply?: string }>;
}) {
  const [{ token }, { reply }] = await Promise.all([params, searchParams]);
  if (!/^[\w-]{32}$/.test(token)) notFound();
  const result = await loadInvitation(token);
  if (!result) notFound();
  const { invitation, remaining } = result;

  return <main className="page-width py-12">
    <article className={`mx-auto max-w-2xl rounded-[2rem] p-7 text-center sm:p-12 ${templates[invitation.template]}`} style={{ borderColor: invitation.accent }}>
      {invitation.coverId && <Image className="mx-auto mb-5 max-h-80 rounded-2xl object-cover" src={`/api/media/${invitation.coverId}`} width={620} height={380} alt={invitation.title} unoptimized />}
      <p className="text-sm tracking-wide">{invitation.hosts}</p><h1 className="mt-3 font-serif text-5xl sm:text-6xl">{invitation.title}</h1>
      <p className="mt-4 whitespace-pre-line text-stone-800">{invitation.message}</p>
      <p className="mt-6 font-bold">{formatEventDate(invitation.startsAt)}</p><p className="mt-2">{invitation.address}</p>
      <a className="mt-2 inline-block text-sm font-semibold text-bronze underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(invitation.address)}`}>Xaritada ko‘rish</a>
      <InvitationTools startsAt={invitation.startsAt.getTime()} initial={remaining} />
      {reply && messages[reply] && <p role="status" className="mt-4">{messages[reply]}</p>}
      {remaining > 0 && reply !== "saved" && <form action={submitRsvp.bind(null, token)} className="mt-6 grid gap-3 rounded-2xl border border-bronze/15 bg-white p-4 text-left">
        <h2 className="font-serif text-2xl">Ishtirokingizni bildiring</h2>
        <label className="field">Ism va familiya<input name="name" minLength={2} maxLength={120} required /></label>
        <label className="field">Javob<select name="status"><option value="CONFIRMED">Boraman</option><option value="DECLINED">Bora olmayman</option></select></label>
        <label className="field">Hamrohlar soni<input name="plusOnes" type="number" min={0} max={15} defaultValue={0} /></label>
        <button className="primary-button justify-self-start" type="submit">RSVP yuborish</button>
      </form>}
    </article>
  </main>;
}
