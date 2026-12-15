"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatUzs } from "../lib/currency";

export function LedgerChart({ data, money = true }: { data: { label: string; value: number }[]; money?: boolean }) {
  if (!data.some((item) => item.value > 0)) return <p className="text-sm text-stone-700">Grafik uchun yozuvlar hali yo‘q.</p>;
  return <div className="h-64 min-w-0 w-full"><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 360, height: 256 }}>
    <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis tickFormatter={(value: number) => value >= 1_000_000 ? `${value / 1_000_000} mln` : String(value)} /><Tooltip formatter={(value) => money ? formatUzs(Number(value ?? 0)) : Number(value ?? 0)} /><Bar dataKey="value" name={money ? "Summa" : "Soni"} fill="#89500a" radius={[6, 6, 0, 0]} isAnimationActive={false} /></BarChart>
  </ResponsiveContainer></div>;
}
