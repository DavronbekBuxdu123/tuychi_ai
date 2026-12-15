"use client";

import { Apple, CakeSlice, Coffee, CookingPot, Minus, Plus, RotateCcw, Utensils } from "lucide-react";
import { SubmitButton } from "../../components/submit-button";
import dynamic from "next/dynamic";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { toast } from "sonner";
import { useState } from "react";
import { formatUzs } from "../../lib/currency";
import { cateringTotals, cloths, tablePoint, type Cloth, type Design, type Food, type Portion, type Shape } from "../../lib/catering-core";
import { recommendPortions } from "../../lib/food-optimizer";
import { BuilderHelp } from "./help";
import { saveTable } from "../catering-actions";

const Scene = dynamic(() => import("./scene").then((module) => module.TableScene), {
  ssr: false, loading: () => <p className="p-5">3D sahna yuklanmoqda…</p>,
});
const foodIcons = { BOWL: CookingPot, PLATE: Utensils, FRUIT: Apple, DRINK: Coffee, DESSERT: CakeSlice };
const clothLabels: Record<Cloth, string> = { IVORY: "Krem", GOLD: "Oltin", ROSE: "Pushti", SAGE: "Yashil" };

export type Saved = {
  id: string; name: string; eventId: string | null; design: Design;
  guests: number; budget: number; selection: Portion[];
};
type Props = { catalog: Food[]; events: { id: string; name: string; guests: number }[]; editable: boolean; saved?: Saved; locked?: boolean; preset?: Portion[] };

export function Builder({ catalog, events, editable, saved, locked, preset }: Props) {
  const [design, setDesign] = useState<Design>(saved?.design ?? { shape: "ROUND", seats: 10, cloth: "IVORY", centerpiece: true, rotation: 0 });
  const [guests, setGuests] = useState(saved?.guests ?? 200);
  const [budget, setBudget] = useState(saved?.budget ?? 45_000_000);
  const [portionStore] = useState(() => createStore<{
    selection: Portion[]; setSelection: (change: (previous: Portion[]) => Portion[]) => void;
  }>((set) => ({
    selection: saved?.selection ?? preset ?? [],
    setSelection: (change) => set((state) => ({ selection: change(state.selection) })),
  })));
  const selection = useStore(portionStore, (state) => state.selection);
  const setSelection = useStore(portionStore, (state) => state.setSelection);
  const [show3D, setShow3D] = useState(false);
  const [top, setTop] = useState(false);
  const [reset, setReset] = useState(0);
  const [notice, setNotice] = useState("");
  const [hours, setHours] = useState(4);
  const [foodFilter, setFoodFilter] = useState("");
  const categories = [...new Set(catalog.map((item) => item.category))];
  const visibleFood = foodFilter ? catalog.filter((item) => item.category === foodFilter) : catalog;
  const items = selection.flatMap(({ itemId, quantity }) => {
    const item = catalog.find((product) => product.id === itemId);
    return item ? [{ ...item, quantity }] : [];
  });
  const totals = cateringTotals(guests, design.seats, items, budget);

  function adjust(itemId: string, delta: number) {
    setSelection((previous) => {
      const current = previous.find((item) => item.itemId === itemId);
      const quantity = Math.min(100, Math.max(0, (current?.quantity ?? 0) + delta));
      if (!quantity) return previous.filter((item) => item.itemId !== itemId);
      if (current) return previous.map((item) => item.itemId === itemId ? { itemId, quantity } : item);
      return [...previous, { itemId, quantity }];
    });
  }

  function enable3D() {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      if (!context) throw new Error();
      context.getExtension("WEBGL_lose_context")?.loseContext();
      setNotice("");
      setShow3D(true);
    } catch {
      setNotice("3D bu qurilmada mavjud emas. 2D ko‘rinishdan foydalaning.");
    }
  }

  const suggestions = recommendPortions(items, guests, totals.tables, hours);
  const figures = [
    ["Stollar soni", String(totals.tables)], ["Bir stol", formatUzs(totals.pricePerTable)],
    ["Xizmat haqi (5%)", formatUzs(totals.fee)], ["Jami", formatUzs(totals.total)],
    ["Mehmonga", formatUzs(totals.costPerGuest)], ["Byudjet qoldig‘i", formatUzs(totals.remaining)],
  ] as const;
  return <div className="builder-grid">
    <div className="space-y-4">
      <section className="builder-stage">
        <div className="builder-stage-toolbar"><h2><Utensils size={19} aria-hidden="true" /> Stol ko‘rinishi</h2><div className="flex flex-wrap gap-2 text-sm">
          <button type="button" className="view-button" aria-pressed={!show3D} onClick={() => setShow3D(false)}>2D</button>
          <button type="button" className="view-button" aria-pressed={show3D} onClick={enable3D}>3D</button>
          {show3D && <><button type="button" className="view-button" onClick={() => setTop(!top)}>{top ? "Yon ko‘rinish" : "Yuqoridan"}</button><button type="button" className="view-button" onClick={() => setReset(reset + 1)}><RotateCcw size={15} aria-hidden="true" /> Kamerani tiklash</button></>}
          <BuilderHelp />
        </div></div>
        {notice && <p role="status" className="px-4 pb-3 text-sm">{notice}</p>}
        <div className="builder-canvas relative aspect-[4/3]">
          {show3D ? <Scene design={design} items={items} top={top} reset={reset} /> :
            <div aria-label="Dasturxonning yuqoridan ko‘rinishi" className="absolute inset-0">
              <div className={`absolute left-1/2 top-1/2 h-[52%] w-[64%] -translate-1/2 border-4 border-amber-800/25 shadow-lg ${design.shape === "ROUND" ? "rounded-[50%]" : "rounded-2xl"}`} style={{ backgroundColor: cloths[design.cloth] }} />
              {Array.from({ length: design.seats }, (_, index) => {
                const [x, y] = tablePoint(index, design.seats, design.shape, 1);
                const round = design.shape === "ROUND";
                return <span aria-hidden="true" key={index} className="absolute size-4 -translate-1/2 rounded-full border border-bronze/35 bg-white" style={{ left: `${(50 + x * (round ? 28 : 18)).toFixed(4)}%`, top: `${(50 + y * (round ? 21 : 27)).toFixed(4)}%` }} />;
              })}
              {design.centerpiece && <span aria-hidden="true" className="absolute left-1/2 top-1/2 size-6 -translate-1/2 rounded-full bg-rose-500/75" />}
              {items.map((item, index) => {
                const [x, y] = tablePoint(index, items.length, "ROUND", index < 10 ? 1 : 0.58, design.rotation);
                return <span title={item.name} key={item.id} className="absolute size-5 -translate-1/2 rounded-full border border-bronze/60 bg-amber-200" style={{ left: `${(50 + x * 20).toFixed(4)}%`, top: `${(50 + y * 14).toFixed(4)}%` }} />;
              })}
            </div>}
        </div>
      </section>
      <section className="panel">
        <h2 className="mb-4 font-serif text-2xl">Stol sozlamalari</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="field">Stol shakli<select value={design.shape} onChange={(event) => setDesign({ ...design, shape: event.target.value as Shape })}><option value="ROUND">Dumaloq</option><option value="RECTANGLE">To‘rtburchak</option></select></label>
          <label className="field">O‘rinlar<select value={design.seats} onChange={(event) => setDesign({ ...design, seats: Number(event.target.value) })}>{[6, 8, 10, 12].map((seats) => <option key={seats}>{seats}</option>)}</select></label>
          <label className="field">Dasturxon rangi<select value={design.cloth} onChange={(event) => setDesign({ ...design, cloth: event.target.value as Cloth })}>{Object.entries(clothLabels).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
          <label className="field">Mehmonlar<input type="number" min={1} max={10000} value={guests} onChange={(event) => setGuests(Math.min(10000, Math.max(1, Number(event.target.value))))} /></label>
          <label className="field">Byudjet (so‘m)<input type="number" min={0} max={2147483647} value={budget} onChange={(event) => setBudget(Math.min(2147483647, Math.max(0, Number(event.target.value))))} /></label>
          <label className="flex items-center gap-2 self-end py-3 text-sm"><input type="checkbox" checked={design.centerpiece} onChange={(event) => setDesign({ ...design, centerpiece: event.target.checked })} /> Stol bezagi</label>
          <label className="field col-span-2">Mahsulotlar joylashuvi<input type="range" min={0} max={6.28} step={0.1} value={design.rotation} onChange={(event) => setDesign({ ...design, rotation: Number(event.target.value) })} /></label>
        </div>
      </section>
      <section className="panel">
        <h2 className="font-serif text-2xl">Hisob</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">{figures.map(([label, value]) => <div key={label}><dt className="text-stone-700">{label}</dt><dd className="font-bold">{value}</dd></div>)}</dl>
        <p className="mt-3 text-sm text-stone-700">Oxirgi stolda {totals.seatsOnLastTable} mehmon bo‘ladi. Taomnoma u stolga ham to‘liq hisoblanadi.</p>
        {items.length > 0 && <details className="mt-5 rounded-2xl border border-bronze/15 p-4">
          <summary className="cursor-pointer font-bold">Isrofni kamaytirish · taxminiy tavsiyalar</summary>
          <label className="field mt-3">Tadbir davomiyligi (soat)<input type="number" min={1} max={24} value={hours} onChange={(event) => setHours(Math.max(1, Math.min(24, Number(event.target.value))))} /></label>
          {suggestions.length ? <ul className="mt-3 space-y-2">{suggestions.map((tip) => <li key={tip.itemId} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div>{tip.name}: {tip.current} → {tip.target} dona/stol. {tip.savings > 0 ? `${formatUzs(tip.savings)} taxminiy tejash` : "Porsiya yetishmasligi mumkin."}</div>
            <button type="button" className="view-button" onClick={() => { adjust(tip.itemId, tip.target - tip.current); toast.success("Tavsiya bajarildi."); }}>Qo‘llash</button>
          </li>)}</ul> : <p className="mt-3 text-sm">Tanlangan miqdorlar hisobga mos.</p>}
        </details>}
        {locked && <p className="mt-3 text-sm">Dasturxon hamkorga yuborilgan. Yangi tarkibni nusxa sifatida saqlang.</p>}
        {editable && <form action={saveTable} className="mt-5 grid gap-3">
          <input type="hidden" name="payload" value={JSON.stringify({ design, guests, budget, selection })} />
          <label className="field">Dasturxon nomi<input name="name" defaultValue={saved?.name} minLength={2} maxLength={120} required /></label>
          <label className="field">Tadbir<select name="eventId" defaultValue={saved?.eventId ?? ""}><option value="">Tadbirsiz saqlash</option>{events.filter((event) => event.guests === guests).map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" value="yes" name="addToBudget" /> Tadbir byudjetiga taxminiy xarajat qo‘shish</label>
          <div className="flex flex-wrap gap-2">{saved && !locked && <SubmitButton name="configurationId" value={saved.id}>Yangilash</SubmitButton>}<SubmitButton>{saved ? "Nusxa saqlash" : "Saqlash"}</SubmitButton></div>
        </form>}
      </section>
    </div>
    <div className="space-y-4">
      <section className="builder-summary" aria-live="polite" aria-atomic="true">
        <p className="eyebrow">Jami dasturxon narxi</p>
        <strong>{formatUzs(totals.total)}</strong>
        <p className="text-sm text-white/80">{guests} mehmon · {totals.tables} ta stol · {formatUzs(totals.pricePerTable)} / stol</p>
      </section>
      <section className="panel">
        <h2 className="workspace-subtitle">Taom va ichimliklar</h2>
        <div className="food-filters" role="group" aria-label="Taom toifalari">
          <button type="button" className="view-button" aria-pressed={!foodFilter} onClick={() => setFoodFilter("")}>Barchasi</button>
          {categories.map((category) => <button type="button" key={category} className="view-button" aria-pressed={category === foodFilter} onClick={() => setFoodFilter(category)}>{category}</button>)}
        </div>
        {visibleFood.length === 0 && <p className="text-sm text-stone-700">Bu toifada taom topilmadi.</p>}
        <ul className="food-grid">{visibleFood.map((product) => {
          const quantity = items.find((item) => item.id === product.id)?.quantity ?? 0;
          const Icon = foodIcons[product.visual as keyof typeof foodIcons] ?? Utensils;
          return <li key={product.id} className="food-card" data-selected={quantity > 0}>
            <span className="food-icon"><Icon size={18} aria-hidden="true" /></span>
            <h3>{product.name}</h3><p><strong>{formatUzs(product.priceUzs)}</strong> · {product.serving} kishiga</p>
            {quantity > 0 && <p>Jami {quantity * totals.tables} dona</p>}
            <div className="food-controls">
              <button type="button" className="view-button" aria-label={`${product.name} miqdorini kamaytirish`} onClick={() => adjust(product.id, -1)} disabled={!quantity}><Minus size={16} aria-hidden="true" /></button>
              <output aria-label={`${product.name} miqdori`}>{quantity}</output>
              <button type="button" className="view-button" aria-label={`${product.name} qo‘shish`} onClick={() => adjust(product.id, 1)} disabled={quantity === 100}><Plus size={16} aria-hidden="true" /></button>
            </div>
          </li>;
        })}</ul>
      </section>
    </div>
  </div>;
}
