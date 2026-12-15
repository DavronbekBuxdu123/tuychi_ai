import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { AccountShell } from "../../account-shell";
import { saveCatalogNode } from "../../catalog-management";

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("ADMIN");
  const [{ error }, categories, regions] = await Promise.all([
    searchParams, db.category.findMany({ include: { parent: { select: { name: true } } }, orderBy: { name: "asc" } }),
    db.region.findMany({ include: { districts: true }, orderBy: { name: "asc" } }),
  ]);
  return <AccountShell title="Toifa va hududlar" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Nom va manzil kodini tekshiring.</p>}
    <div className="mt-6 grid items-start gap-5 lg:grid-cols-3">{(["category", "region", "district"] as const).map((kind) => <section key={kind} className="rounded-3xl border border-bronze/15 bg-white p-6">
      <h2 className="font-serif text-3xl">{kind === "category" ? "Toifa" : kind === "region" ? "Hudud" : "Tuman yoki shahar"}</h2>
      <form className="mt-4 grid gap-3" action={saveCatalogNode.bind(null, kind)}>
        <label className="field">Nomi<input name="name" minLength={2} maxLength={100} required /></label>
        <label className="field">Manzil kodi<input name="slug" pattern="[a-z0-9-]+" maxLength={70} placeholder="buxoro-shahri" required /></label>
        {kind === "category" && <label className="field">Yuqori toifa<select name="parentId"><option value="">Asosiy toifa</option>{categories.filter((category) => !category.parentId).map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>}
        {kind === "district" && <label className="field">Hudud<select name="parentId">{regions.map((region) => <option value={region.id} key={region.id}>{region.name}</option>)}</select></label>}
        <button className="primary-button justify-self-start" type="submit">Saqlash</button>
      </form>
      <ul className="mt-4 max-h-60 space-y-1 overflow-auto text-sm">{(kind === "category" ? categories.map((category) => [category.id, category.parent ? category.parent.name + " · " + category.name : category.name]) : kind === "region" ? regions.map((region) => [region.id, region.name]) : regions.flatMap((region) => region.districts.map((district) => [district.id, district.name]))).map(([id, name]) => <li key={id}>{name}</li>)}</ul>
    </section>)}</div>
  </AccountShell>;
}
