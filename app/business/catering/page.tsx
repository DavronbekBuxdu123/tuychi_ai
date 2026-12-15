import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { formatUzs } from "../../../lib/currency";
import { quoteStatuses, readQuoteSnapshot } from "../../../lib/quotations";
import { AccountShell } from "../../account-shell";
import { sendCateringQuote } from "../../quotation-actions";

export default async function BusinessCatering({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const { error } = await searchParams;
  const requests = await db.cateringRequest.findMany({
    where: { business: { ownerId: user.id } }, orderBy: { createdAt: "desc" }, take: 50,
  });
  return <AccountShell title="Katering so‘rovlari" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Narx va izohni tekshiring.</p>}
    {requests.length === 0 && <p className="mt-6">Katering so‘rovlari hali yo‘q.</p>}
    <div className="mt-6 grid gap-4 lg:grid-cols-2">{requests.map((request) => {
      const design = readQuoteSnapshot(request.snapshot);
      if (!design) return null;
      return <article key={request.id} className="rounded-3xl border border-bronze/15 bg-white p-6">
        <h2 className="font-serif text-3xl">{design.name}</h2><p className="mt-2 text-sm">{quoteStatuses[request.status]} · {design.guests} mehmon · {design.tables} stol</p>
        <ul className="my-4 list-disc space-y-1 pl-5 text-sm">{design.items.map((item, index) => <li key={index}>{item.name}: har stolga {item.perTable}, jami {item.total}</li>)}</ul>
        <p className="text-sm">Dastlabki hisob: {formatUzs(design.totalUzs)}</p>
        {(request.status === "REQUESTED" || request.status === "QUOTED") && <form action={sendCateringQuote.bind(null, request.id)} className="mt-4 grid gap-3">
          <label className="field">Taklif (so‘m)<input name="totalUzs" type="number" min={1} max={2147483647} defaultValue={request.quoteUzs ?? design.totalUzs} required /></label>
          <label className="field">Izoh<textarea name="note" maxLength={1000} defaultValue={request.quoteNote ?? ""} /></label>
          <button className="primary-button justify-self-start" type="submit">Narx taklifini yuborish</button>
        </form>}
        {(request.status === "ACCEPTED" || request.status === "DECLINED") && request.quoteUzs && <p className="mt-4 font-bold">{formatUzs(request.quoteUzs)}</p>}
      </article>;
    })}</div>
  </AccountShell>;
}
