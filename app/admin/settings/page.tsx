import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { tariffDefaults, tariffLabels } from "../../../lib/commerce";
import { AccountShell } from "../../account-shell";
import { saveTariffs } from "../../monetization-actions";

export default async function Tariffs({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("ADMIN");
  const [{ error }, records] = await Promise.all([searchParams, db.platformSetting.findMany()]);
  const current = new Map(records.map((record) => [record.key, record.value]));
  return <AccountShell title="Tariflar va komissiyalar" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Qiymatlarni tekshiring.</p>}
    <form action={saveTariffs} className="mt-6 grid max-w-2xl gap-4 rounded-3xl border border-bronze/15 bg-white p-6 sm:grid-cols-2">
      {Object.entries(tariffDefaults).map(([key, initial]) => <label key={key} className="field">{tariffLabels[key as keyof typeof tariffLabels]}<input type="number" name={key} min={0} max={key.endsWith("Bps") ? 10000 : 2147483647} defaultValue={current.get(key) ?? initial} required /></label>)}
      <button className="primary-button justify-self-start" type="submit">Tariflarni saqlash</button>
    </form>
  </AccountShell>;
}
