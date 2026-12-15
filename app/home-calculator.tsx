"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import Link from "next/link";
import { Button } from "../components/ui/button";
import { formatUzs } from "../lib/currency";

export function HomeCalculator() {
  const reduced = useReducedMotion();
  const { register, control } = useForm({ defaultValues: { guests: 200, price: 165000, venue: 38000000 } });
  const values = useWatch({ control });
  const guests = Number(values.guests) || 0;
  const price = Number(values.price) || 0;
  const venue = Number(values.venue) || 0;
  const total = Math.min(10000, Math.max(0, guests)) * Math.min(2_147_483_647, Math.max(0, price))
    + Math.min(2_147_483_647, Math.max(0, venue));
  return <section className="rounded-3xl border border-bronze/15 bg-white p-6 sm:p-8">
    <h2 className="font-serif text-3xl">Byudjet hisoblagichi</h2><p className="mt-2 text-sm text-stone-700">Zal va mehmon uchun dasturxon narxidan dastlabki hisobni oling.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <label className="field">Mehmonlar<input type="number" min={1} max={10000} {...register("guests", { valueAsNumber: true })} /></label>
      <label className="field">Mehmonga (so‘m)<input type="number" min={0} max={2147483647} {...register("price", { valueAsNumber: true })} /></label>
      <label className="field">Zal (so‘m)<input type="number" min={0} max={2147483647} {...register("venue", { valueAsNumber: true })} /></label>
    </div>
    <motion.output initial={false} whileHover={reduced ? undefined : { scale: 1.02 }} className="my-4 block w-fit text-xl font-bold text-bronze">Taxminiy jami {formatUzs(total)}</motion.output>
    <Button variant="outline" asChild><Link href="/ai-planner">To‘liq reja yaratish</Link></Button>
  </section>;
}
