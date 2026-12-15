import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { catalogOptions } from "../../../lib/catalog";
import { pricingUnits } from "../../../lib/currency";
import { AccountShell } from "../../account-shell";
import { saveService, setServicePublished } from "../../management-actions";

export default async function BusinessServices({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const [business, { regions, categories }, { error }] = await Promise.all([
    db.businessProfile.findUnique({ where: { ownerId: user.id }, include: { services: { orderBy: { name: "asc" } } } }), catalogOptions(), searchParams,
  ]);
  const options = (service?: NonNullable<typeof business>["services"][number]) => <>
    <label className="field">Nomi<input name="name" minLength={3} maxLength={120} defaultValue={service?.name} required /></label>
    <label className="field">Toifa<select name="categoryId" defaultValue={service?.categoryId} required>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
    <label className="field sm:col-span-2">Tavsif<textarea name="description" minLength={10} maxLength={2000} rows={3} defaultValue={service?.description} required /></label>
    <label className="field">Narx (so‘m)<input name="priceUzs" type="number" min={0} max={2147483647} defaultValue={service?.priceUzs} required /></label>
    <label className="field">Narx birligi<select name="pricingUnit" defaultValue={service?.pricingUnit}>{Object.entries(pricingUnits).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
    <label className="field">Sig‘im<input name="capacity" type="number" min={0} max={100000} defaultValue={service?.capacity ?? undefined} /></label>
    <label className="field">Joylashuv<select name="districtId" defaultValue={service?.districtId} required>{regions.flatMap((region) => region.districts.map((district) => <option key={district.id} value={district.id}>{region.name} · {district.name}</option>))}</select></label>
  </>;
  return <AccountShell title="Xizmatlarim" name={user.name}>
    {business?.status !== "APPROVED" ? <p className="mt-6">Xizmatlarni boshqarish uchun hamkor hisobini administrator tasdiqlashi kerak.</p> : <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Yangi xizmat</h2>
        {error && <p role="alert" className="mt-3 text-red-800">Xizmat ma’lumotlarini tekshiring.</p>}
        <form action={saveService.bind(null, null)} className="mt-4 grid gap-3 sm:grid-cols-2">{options()}<div><button type="submit" className="primary-button">Yaratish</button></div></form>
      </section>
      <div className="space-y-4">{business.services.map((service) => <article key={service.id} className="rounded-3xl border border-bronze/15 bg-white p-6">
        <details><summary className="cursor-pointer font-bold">{service.name} · {service.isPublished ? "E’lon qilingan" : "Qoralama"}</summary><form action={saveService.bind(null, service.id)} className="mt-4 grid gap-3 sm:grid-cols-2">{options(service)}<div><button type="submit" className="primary-button">Saqlash</button></div></form></details>
        <form className="mt-4" action={setServicePublished.bind(null, service.id, !service.isPublished)}><button className="text-sm font-semibold text-bronze underline" type="submit">{service.isPublished ? "Yashirish" : "E’lon qilish"}</button></form>
      </article>)}</div>
    </div>}
  </AccountShell>;
}
