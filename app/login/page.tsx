import { ArrowRight, CalendarHeart, ShieldCheck, Store } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { SubmitButton } from "../../components/submit-button";
import { demoAccounts, localDemoAllowed } from "../../lib/demo-login";
import { logIn, logInDemo } from "../auth-actions";
import { AuthFrame } from "../auth-frame";

const icons = { CUSTOMER: CalendarHeart, BUSINESS: Store, ADMIN: ShieldCheck };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; registered?: string }> }) {
  const [query, requestHeaders] = await Promise.all([searchParams, headers()]);
  const showDemo = Boolean(process.env.DEMO_PASSWORD) && localDemoAllowed(process.env.NODE_ENV, process.env.TUYCHI_LOCAL_DEMO, process.env.AUTH_URL, requestHeaders.get("host"));
  return <AuthFrame>
    <p className="eyebrow">Shaxsiy kabinet</p>
    <h1>Hisobga kirish</h1>
    <p className="auth-description">Tadbirlaringiz va buyurtmalaringizni boshqaring.</p>
    {query.registered === "1" && <p role="status" className="auth-status">Hisob yaratildi. Endi tizimga kiring.</p>}
    {query.error && <p role="alert" className="auth-error">Kirish muvaffaqiyatsiz. Pochta va parolni tekshiring yoki keyinroq qayta urinib ko‘ring.</p>}
    <form action={logIn} className="mt-5 grid gap-4">
      <label className="field">Elektron pochta<input autoComplete="email" type="email" name="email" maxLength={254} required /></label>
      <label className="field">Parol<input autoComplete="current-password" type="password" name="password" minLength={12} maxLength={128} required /></label>
      <SubmitButton>Kirish <ArrowRight size={17} aria-hidden="true" /></SubmitButton>
    </form>
    <p className="mt-4 text-sm">Hisobingiz yo‘qmi? <Link href="/register" className="text-link">Ro‘yxatdan o‘tish</Link></p>
    {showDemo && <div className="demo-options"><h2>Mahalliy demo hisoblari</h2><div className="grid grid-cols-3 gap-2">{(Object.keys(demoAccounts) as (keyof typeof demoAccounts)[]).map((role) => {
      const Icon = icons[role];
      return <form key={role} action={logInDemo.bind(null, role)}><SubmitButton className="view-button w-full flex-col !px-1.5"><Icon size={20} aria-hidden="true" />{demoAccounts[role].title}</SubmitButton></form>;
    })}</div></div>}
  </AuthFrame>;
}
