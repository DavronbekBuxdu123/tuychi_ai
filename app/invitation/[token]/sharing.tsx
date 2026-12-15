"use client";

import { differenceInMinutes } from "date-fns";
import { useEffect, useState } from "react";

export function InvitationTools({ startsAt, initial }: { startsAt: number; initial: number }) {
  const [remaining, setRemaining] = useState(initial);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const timer = setInterval(() => setRemaining(Math.max(0, startsAt - Date.now())), 1000);
    return () => clearInterval(timer);
  }, [startsAt]);

  async function share() {
    try {
      if (navigator.share) await navigator.share({ url: window.location.href, title: document.title });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setStatus("Havola nusxalandi.");
      }
    } catch {
      setStatus("Havolani brauzer manzil satridan nusxalashingiz mumkin.");
    }
  }
  const minutes = differenceInMinutes(remaining, 0, { roundingMethod: "ceil" });
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  return <div className="mt-5"><p className="text-lg font-medium">{remaining > 0 ? `${days} kun ${hours} soat ${minutes % 60} daqiqa qoldi` : "Tadbir vaqti keldi"}</p>
    <button type="button" className="view-button mt-4" onClick={share}>Havolani ulashish</button>
    {status && <p role="status" className="mt-2 text-sm">{status}</p>}
  </div>;
}
