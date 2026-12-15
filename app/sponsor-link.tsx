"use client";

import { useEffect, useRef } from "react";

export function SponsorLink({ id, name, vendor }: { id: string; name: string; vendor: string }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const element = link.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void fetch(`/api/ads/${id}`, { method: "POST", keepalive: true }).catch(() => undefined);
    }, { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id]);
  return <a ref={link} href={`/ad/${id}`} className="rounded-2xl border border-bronze/20 bg-champagne/15 p-5 transition hover:bg-champagne/25">
    <p className="text-xs font-semibold text-bronze">Homiylik</p><p className="mt-2 font-bold">{name}</p><p className="mt-1 text-sm text-stone-700">{vendor}</p>
  </a>;
}
