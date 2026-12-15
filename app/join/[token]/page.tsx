import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "../../../lib/current-user";
import { joinEvent } from "../../coordination-actions";

export const metadata: Metadata = { title: "Oilaviy havola", robots: { index: false, follow: false } };

export default async function JoinEvent({ params }: { params: Promise<{ token: string }> }) {
  const [{ token }, user] = await Promise.all([params, currentUser()]);
  if (!/^[\w-]{32}$/.test(token)) notFound();
  return <main className="page-width py-12"><section className="mx-auto max-w-lg rounded-3xl border border-bronze/15 bg-white p-6 sm:p-9">
    <h1 className="font-serif text-4xl">Oilaviy tadbirga qo‘shilish</h1>
    {!user ? <><p className="mt-4">Taklif yuborilgan elektron pochta bilan tizimga kiring va havolani qayta oching.</p><Link href="/login" className="primary-button mt-4">Hisobga kirish</Link></> : <form className="mt-5" action={joinEvent.bind(null, token)}><button className="primary-button" type="submit">Tadbirga qo‘shilish</button></form>}
  </section></main>;
}
