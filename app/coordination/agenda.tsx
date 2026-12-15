import type { EventTask, EventTimelineItem } from "../../generated/prisma/client";
import { tashkentFormDate } from "../../lib/coordination";
import { formatEventDate } from "../../lib/event-budget";
import { saveTask, saveTimeline } from "../coordination-actions";

export function Agenda({ eventId, editable, start, tasks, timeline, people }: {
  eventId: string; editable: boolean; start: Date; tasks: EventTask[];
  timeline: EventTimelineItem[]; people: { id: string; name: string }[];
}) {
  const completed = tasks.filter((task) => task.done).length;
  function taskForm(task?: EventTask) {
    return <form action={saveTask.bind(null, eventId, task?.id ?? null)} className="mt-3 grid gap-3 sm:grid-cols-2">
      <label className="field">Vazifa<input name="title" defaultValue={task?.title} minLength={2} maxLength={120} required /></label>
      <label className="field">Toifa<input name="category" defaultValue={task?.category ?? "Umumiy"} maxLength={70} required /></label>
      <label className="field sm:col-span-2">Tavsif<textarea name="description" maxLength={600} defaultValue={task?.description ?? ""} /></label>
      <label className="field">Muddat<input type="datetime-local" name="due" defaultValue={task?.dueAt ? tashkentFormDate(task.dueAt) : undefined} /></label>
      <label className="field">Ustuvorlik<select name="priority" defaultValue={task?.priority ?? 2}><option value={1}>Yuqori</option><option value={2}>O‘rta</option><option value={3}>Past</option></select></label>
      <label className="field">Mas’ul<select name="assigneeId" defaultValue={task?.assigneeId ?? ""}><option value="">Tanlanmagan</option>{people.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}</select></label>
      {task && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="done" value="yes" defaultChecked={task.done} /> Bajarildi</label>}
      <div className="self-end"><button className="primary-button" type="submit">{task ? "Saqlash" : "Vazifa qo‘shish"}</button></div>
    </form>;
  }
  function timelineForm(entry?: EventTimelineItem) {
    return <form action={saveTimeline.bind(null, eventId, entry?.id ?? null)} className="mt-3 grid gap-3 sm:grid-cols-2">
      <label className="field">Dastur bandi<input name="title" defaultValue={entry?.title} maxLength={120} required /></label>
      <label className="field">Vaqti<input name="startsAt" type="datetime-local" defaultValue={tashkentFormDate(entry?.startsAt ?? start)} required /></label>
      <label className="field sm:col-span-2">Izoh<input name="notes" defaultValue={entry?.notes ?? ""} maxLength={600} /></label>
      <button className="primary-button justify-self-start" type="submit">{entry ? "Saqlash" : "Dasturga qo‘shish"}</button>
    </form>;
  }
  return <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
    <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Vazifalar</h2><p className="mt-2 text-sm">{completed} / {tasks.length} bajarildi</p>
      {tasks.length > 0 && <progress className="mt-2 w-full accent-bronze" aria-label="Tayyorgarlik holati" value={completed} max={tasks.length} />}
      <ul className="mt-3 divide-y divide-stone-200">{tasks.map((task) => <li key={task.id} className="py-3"><p className="font-semibold">{task.done ? "✓ " : ""}{task.title}</p><p className="text-sm">{task.category}{task.dueAt && ` · ${formatEventDate(task.dueAt)}`}</p>{task.description && <p className="text-sm">{task.description}</p>}{editable && <details className="mt-2"><summary className="cursor-pointer text-sm text-bronze underline">Tahrirlash</summary>{taskForm(task)}</details>}</li>)}</ul>
      {editable && taskForm()}
    </section>
    <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Tadbir kuni dasturi</h2>
      <ol className="mt-3 divide-y divide-stone-200">{timeline.map((entry) => <li key={entry.id} className="py-3"><p className="font-semibold">{formatEventDate(entry.startsAt)} · {entry.title}</p>{entry.notes && <p className="text-sm">{entry.notes}</p>}{editable && <details className="mt-2"><summary className="cursor-pointer text-sm text-bronze underline">Vaqt va bandni tahrirlash</summary>{timelineForm(entry)}</details>}</li>)}</ol>
      {editable && timelineForm()}
    </section>
  </div>;
}
