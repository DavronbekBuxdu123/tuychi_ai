import Link from "next/link";
import { currentUser } from "../../lib/current-user";
import { listEvents } from "../../lib/events";

export default async function Invitations() {
  const user = await currentUser();
  const events = user?.role === "CUSTOMER" ? await listEvents(user.id) : [];
  return <main className="page-width py-12">
    <h1 className="font-serif text-5xl">Raqamli taklifnomalar</h1>
    <p className="mt-4 max-w-xl text-stone-700">Andoza tanlang, mezbonlar va manzilni yozing, QR kod yoki havolani ulashing. Javoblar tadbir kabinetida ko‘rinadi.</p>
    {!user ? <Link href="/login" className="primary-button mt-6">Taklifnoma yaratish uchun kirish</Link> : events.length ? <ul className="mt-6 grid gap-4 sm:grid-cols-2">{events.map((event) => <li key={event.id}><Link className="block rounded-2xl border border-bronze/15 bg-white p-5 font-semibold text-bronze underline" href={`/dashboard/events/${event.id}/coordination`}>{event.name}</Link></li>)}</ul> : user.role === "CUSTOMER" && <Link href="/dashboard/events" className="primary-button mt-6">Tadbir yaratish</Link>}
  </main>;
}
