"use client";

import { CircleHelp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function BuilderHelp() {
  const dialog = useRef<HTMLDialogElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return <>
    <button ref={openButton} type="button" className="view-button" title="3D boshqaruvi" aria-label="3D boshqaruvi bo‘yicha yordam" onClick={() => setOpen(true)}><CircleHelp size={18} aria-hidden="true" /></button>
    <dialog ref={dialog} className="builder-help" aria-labelledby="builder-help-title" onClose={() => { setOpen(false); openButton.current?.focus(); }}>
      <form method="dialog" className="flex justify-between gap-3"><h2 id="builder-help-title" className="workspace-subtitle">Stolni qanday sozlash mumkin?</h2><button type="submit" className="view-button self-start" aria-label="Yopish"><X size={18} aria-hidden="true" /></button></form>
      <ul className="ml-5 list-disc space-y-2 text-sm text-stone-700">
        <li>3D rejimida tasvirni sudrab aylantiring, g‘ildirak yoki ikki barmoq bilan yaqinlashtiring.</li>
        <li>2D rejimida stol tarkibini yuqoridan ko‘rasiz.</li>
        <li>Taom kartasidagi + va − bir stol uchun miqdorni o‘zgartiradi.</li>
      </ul>
    </dialog>
  </>;
}
