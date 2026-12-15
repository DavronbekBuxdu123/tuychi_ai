import Link from "next/link";
import { register } from "../auth-actions";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; kind?: string }>;
}) {
  const { error, kind } = await searchParams;
  return (
    <main className="page-width py-14">
      <section className="mx-auto max-w-md rounded-3xl border border-bronze/15 bg-white p-7 sm:p-10">
        <h1 className="font-serif text-4xl">Ro‘yxatdan o‘tish</h1>
        {error && (
          <p role="alert" className="mt-4 text-red-800">
            {error === "duplicate"
              ? "Bu elektron pochta bilan hisob mavjud."
              : "Ism, elektron pochta va parolni tekshiring."}
          </p>
        )}
        <form action={register} className="mt-6 grid gap-4">
          {kind === "business" && (
            <>
              <input name="kind" type="hidden" value="business" />
              <label className="field">
                Kompaniya nomi
                <input name="company" minLength={2} maxLength={120} required />
              </label>
            </>
          )}
          <label className="field">
            Ism
            <input
              autoComplete="name"
              name="name"
              minLength={2}
              maxLength={120}
              required
            />
          </label>
          <label className="field">
            Elektron pochta
            <input
              autoComplete="email"
              type="email"
              name="email"
              maxLength={254}
              required
            />
          </label>
          <label className="field">
            Parol <span className="font-normal">Kamida 12 ta belgi</span>
            <input
              autoComplete="new-password"
              type="password"
              name="password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <button type="submit" className="primary-button">
            Hisob yaratish
          </button>
        </form>
        <Link
          href="/login"
          className="mt-5 inline-block text-sm font-semibold text-bronze underline"
        >
          Hisobga kirish
        </Link>
      </section>
    </main>
  );
}
