import Link from "next/link";
import { logIn } from "../auth-actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; registered?: string }> }) {
  const query = await searchParams;
  return (
    <main className="page-width py-14">
      <section className="mx-auto max-w-md rounded-3xl border border-bronze/15 bg-white p-7 sm:p-10">
        <h1 className="font-serif text-4xl">Hisobga kirish</h1>
        {query.registered === "1" && <p role="status" className="mt-4 text-green-800">Hisob yaratildi. Endi tizimga kiring.</p>}
        {query.error && <p role="alert" className="mt-4 text-red-800">Kirish muvaffaqiyatsiz. Pochta va parolni tekshiring yoki keyinroq qayta urinib ko‘ring.</p>}
        <form action={logIn} className="mt-6 grid gap-4">
          <label className="field">Elektron pochta<input autoComplete="email" type="email" name="email" maxLength={254} required /></label>
          <label className="field">Parol<input autoComplete="current-password" type="password" name="password" minLength={12} maxLength={128} required /></label>
          <button type="submit" className="primary-button">Kirish</button>
        </form>
        <Link href="/register" className="mt-5 inline-block text-sm font-semibold text-bronze underline">Ro‘yxatdan o‘tish</Link>
      </section>
    </main>
  );
}
