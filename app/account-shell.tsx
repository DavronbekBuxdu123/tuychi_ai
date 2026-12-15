import Link from "next/link";
import type { ReactNode } from "react";
import { logOut } from "./auth-actions";

export function AccountShell({ title, name, children }: { title: string; name: string; children?: ReactNode }) {
  return (
    <main className="page-width min-h-[60vh] py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="font-serif text-4xl sm:text-5xl">{title}</h1><p className="mt-2 text-stone-700">Xush kelibsiz, {name}!</p></div>
        <div className="flex flex-wrap items-center gap-4"><Link className="text-sm font-semibold text-bronze underline" href="/dashboard/notifications">Bildirishnomalar</Link><form action={logOut}><button className="primary-button" type="submit">Chiqish</button></form></div>
      </div>
      {children}
    </main>
  );
}
