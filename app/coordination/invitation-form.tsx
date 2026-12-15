import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import type { DigitalInvitation, RSVP } from "../../generated/prisma/client";
import { invitationLabels, publicInvitationPath, rsvpLabels, tashkentFormDate } from "../../lib/coordination";
import { inviteEventMember, saveInvitation } from "../coordination-actions";

export async function InvitationForm({ eventId, eventName, start, invitation, responses, editable, owner, team }: {
  eventId: string; eventName: string; start: Date; invitation: DigitalInvitation | null; responses: RSVP[];
  editable: boolean; owner: boolean; team?: string;
}) {
  const path = invitation?.isPublic ? publicInvitationPath(invitation.token) : null;
  const origin = process.env.AUTH_URL || "http://localhost:3000";
  const qr = path ? await QRCode.toDataURL(new URL(path, origin).href, { width: 196, margin: 2 }) : null;
  const teamLink = owner && team && /^[\w-]{32}$/.test(team) ? new URL(`/join/${team}`, origin).href : null;
  return <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
    <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Raqamli taklifnoma</h2>
      {path && <div className="mt-4"><Link className="text-bronze underline" href={path}>Ochiq taklifnomani ko‘rish</Link>{qr && <Image className="mt-2" src={qr} width={196} height={196} alt="Taklifnoma havolasining QR kodi" unoptimized />}</div>}
      {editable && <form action={saveInvitation.bind(null, eventId)} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="field">Sarlavha<input name="title" defaultValue={invitation?.title ?? eventName} maxLength={100} required /></label>
        <label className="field">Andoza<select name="template" defaultValue={invitation?.template ?? "GOLD"}>{Object.entries(invitationLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
        <label className="field">Mezbonlar<input name="hosts" defaultValue={invitation?.hosts} maxLength={130} required /></label>
        <label className="field">Boshlanish<input type="datetime-local" name="startsAt" defaultValue={tashkentFormDate(invitation?.startsAt ?? start)} required /></label>
        <label className="field">Manzil<input name="address" defaultValue={invitation?.address} maxLength={240} required /></label>
        <label className="field">Rang<input type="color" name="accent" defaultValue={invitation?.accent ?? "#89500a"} /></label>
        <label className="field sm:col-span-2">Taklif matni<textarea name="message" maxLength={800} defaultValue={invitation?.message} required /></label>
        <label className="field sm:col-span-2">Muqova rasmi (850 KB gacha)<input name="cover" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPublic" value="yes" defaultChecked={invitation?.isPublic ?? true} /> Ochiq havolani yoqish</label>
        <button className="primary-button justify-self-start" type="submit">Taklifnomani saqlash</button>
      </form>}
    </section>
    <div className="space-y-5">
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Taklifnoma javoblari</h2>
        {responses.length === 0 ? <p className="mt-3 text-sm">Javoblar hali yo‘q.</p> : <ul className="mt-3 divide-y divide-stone-200">{responses.map((response) => <li key={response.id} className="py-2 text-sm">{response.name} · {rsvpLabels[response.status]}{response.plusOnes > 0 && ` · ${response.plusOnes} hamroh`}</li>)}</ul>}
      </section>
      {owner && <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Oila bilan rejalash</h2><p className="mt-2 text-sm">Havola berilgan emailga bog‘lanadi va 7 kun amal qiladi.</p>
        <form action={inviteEventMember.bind(null, eventId)} className="mt-4 grid gap-3">
          <label className="field">Elektron pochta<input type="email" name="email" required maxLength={254} /></label>
          <label className="field">Ruxsat<select name="role"><option value="VIEWER">Ko‘ruvchi</option><option value="EDITOR">Tahrirlovchi</option></select></label>
          <button className="primary-button justify-self-start" type="submit">Oilaviy havola yaratish</button>
        </form>
        {teamLink && <p className="mt-4 break-all text-sm"><Link className="text-bronze underline" href={teamLink}>{teamLink}</Link></p>}
      </section>}
    </div>
  </div>;
}
