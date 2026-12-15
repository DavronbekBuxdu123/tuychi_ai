import type { Guest, SeatingTable } from "../../generated/prisma/client";
import { guestGroups, rsvpLabels } from "../../lib/coordination";
import { createSeatingTable, saveGuest } from "../coordination-actions";

export function GuestList({ eventId, editable, guests, tables }: {
  eventId: string; editable: boolean; guests: Guest[]; tables: SeatingTable[];
}) {
  const attendees = guests.filter((guest) => guest.rsvp === "CONFIRMED").reduce((sum, guest) => sum + 1 + guest.plusOnes, 0);
  function guestForm(guest?: Guest) {
    return <form action={saveGuest.bind(null, eventId, guest?.id ?? null)} className="mt-3 grid gap-3 sm:grid-cols-2">
      <label className="field">Ism va familiya<input name="name" defaultValue={guest?.name} minLength={2} maxLength={120} required /></label>
      <label className="field">Bog‘lanish<input name="contact" maxLength={150} defaultValue={guest?.contact ?? ""} /></label>
      <label className="field">Guruh<select name="groupName" defaultValue={guest?.groupName}>{guestGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
      <label className="field">RSVP<select name="rsvp" defaultValue={guest?.rsvp ?? "PENDING"}>{Object.entries(rsvpLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
      <label className="field">Hamrohlari<input type="number" name="plusOnes" min={0} max={15} defaultValue={guest?.plusOnes ?? 0} /></label>
      <label className="field">Stol<select name="tableId" defaultValue={guest?.tableId ?? ""}><option value="">Tanlanmagan</option>{tables.map((table) => <option key={table.id} value={table.id}>{table.label}</option>)}</select></label>
      <label className="field">Izoh<input name="notes" maxLength={600} defaultValue={guest?.notes ?? ""} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="invited" value="yes" defaultChecked={guest?.invited} /> Taklif yuborildi</label>
      <button className="primary-button justify-self-start" type="submit">{guest ? "Saqlash" : "Mehmon qo‘shish"}</button>
    </form>;
  }
  return <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
    <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Mehmonlar</h2><p className="mt-2 text-sm">{guests.length} ta yozuv · kelishi tasdiqlangan {attendees} kishi</p>
      <ul className="mt-3 divide-y divide-stone-200">{guests.map((guest) => <li key={guest.id} className="py-3"><p className="font-semibold">{guest.name} · {rsvpLabels[guest.rsvp]}</p><p className="text-sm">{guest.groupName}{guest.contact && ` · ${guest.contact}`}{guest.plusOnes > 0 && ` · ${guest.plusOnes} hamroh`}</p>{editable && <details className="mt-2"><summary className="cursor-pointer text-sm text-bronze underline">Tahrirlash</summary>{guestForm(guest)}</details>}</li>)}</ul>
      {editable && guestForm()}
    </section>
    <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Stollarga joylashuv</h2>
      <ul className="my-3 divide-y divide-stone-200">{tables.map((table) => {
        const seated = guests.filter((guest) => guest.tableId === table.id);
        const used = seated.reduce((sum, guest) => sum + 1 + guest.plusOnes, 0);
        return <li key={table.id} className="py-3"><p className="font-semibold">{table.label} · {used}/{table.capacity} joy</p><p className="text-sm">{seated.map((guest) => guest.name).join(", ")}</p></li>;
      })}</ul>
      {editable && <form action={createSeatingTable.bind(null, eventId)} className="grid gap-3 sm:grid-cols-2"><label className="field">Stol nomi<input name="label" maxLength={60} required /></label><label className="field">Joylar soni<input name="capacity" type="number" min={1} max={30} defaultValue={10} required /></label><button className="primary-button justify-self-start" type="submit">Stol qo‘shish</button></form>}
    </section>
  </div>;
}
