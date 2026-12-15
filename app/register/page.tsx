import { AuthFrame } from "../auth-frame";
import { SubmitButton } from "../../components/submit-button";
import Link from "next/link";
import { register } from "../auth-actions";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; kind?: string }>;
}) {
  const { error, kind } = await searchParams;
  return (
    <AuthFrame>
        <p className="eyebrow">To‘ychi AI hisoblari</p>
        <h1 className="font-serif text-4xl">Ro‘yxatdan o‘tish</h1>
        {error && (
          <p role="alert" className="mt-4 text-red-800">
            {error === "duplicate"
              ? "Bu elektron pochta bilan hisob mavjud."
              : "Ism, elektron pochta va parolni tekshiring."}
          </p>
        )}
                <div className="register-choice">
          <Link href="/register" aria-current={kind !== "business" ? "page" : undefined}>Mijoz</Link>
          <Link href="/register?kind=business" aria-current={kind === "business" ? "page" : undefined}>Hamkor</Link>
        </div>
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
          <SubmitButton>
            Hisob yaratish
          </SubmitButton>
        </form>
        <Link
          href="/login"
          className="mt-5 inline-block text-sm font-semibold text-bronze underline"
        >
          Hisobga kirish
        </Link>
    </AuthFrame>
  );
}
