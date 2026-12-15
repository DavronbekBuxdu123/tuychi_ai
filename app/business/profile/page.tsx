import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { AccountShell } from "../../account-shell";
import { saveBusinessProfile } from "../../catalog-management";

export default async function BusinessProfile({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const [{ error }, business] = await Promise.all([searchParams, db.businessProfile.findUnique({ where: { ownerId: user.id } })]);
  return <AccountShell title="Hamkor profili" name={user.name}>
    {!business ? <p className="mt-5">Hamkor profili topilmadi.</p> : <section className="mt-6 max-w-xl rounded-3xl border border-bronze/15 bg-white p-6">
      <p className="text-sm">{business.status === "APPROVED" ? "Tasdiqlangan" : "E’lon joylash uchun administrator tasdig‘i kerak"}</p>
      {error && <p role="alert" className="mt-3 text-red-800">Profil ma’lumotlarini tekshiring.</p>}
      <form action={saveBusinessProfile} className="mt-4 grid gap-4">
        <label className="field">Hamkor nomi<input name="name" minLength={2} maxLength={120} defaultValue={business.name} required /></label>
        <label className="field">Ochiq tavsif<textarea name="description" maxLength={1000} defaultValue={business.description ?? ""} /></label>
        <label className="field">Ochiq bog‘lanish ma’lumoti<input name="contact" maxLength={120} defaultValue={business.contact ?? ""} /></label>
        <button className="primary-button justify-self-start" type="submit">Profilni saqlash</button>
      </form>
    </section>}
  </AccountShell>;
}
