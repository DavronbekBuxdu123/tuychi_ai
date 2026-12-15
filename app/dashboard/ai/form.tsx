"use client";

import Link from "next/link";
import { useActionState } from "react";
import { answerEvent } from "../../assistant-action";

export function AssistantForm({ events }: { events: { id: string; name: string }[] }) {
  const [answer, action, pending] = useActionState(answerEvent, { text: "" });
  return <>
    <form action={action} className="mt-6 grid max-w-2xl gap-4 rounded-3xl border border-bronze/15 bg-white p-6">
      <label className="field">Tadbir<select name="eventId">{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label>
      <label className="field">Savolingiz<textarea name="question" rows={3} maxLength={600} minLength={3} placeholder="Byudjetimdan qancha qoldi?" required /></label>
      <button type="submit" className="primary-button justify-self-start" disabled={pending}>{pending ? "Hisoblanmoqda…" : "So‘rash"}</button>
    </form>
    {answer.text && <div role="status" className="mt-5 max-w-2xl rounded-3xl border border-bronze/15 bg-white p-6"><p>{answer.text}</p>{answer.link && <Link href={answer.link} className="mt-3 inline-block text-sm font-semibold text-bronze underline">Batafsil ko‘rish</Link>}</div>}
  </>;
}
