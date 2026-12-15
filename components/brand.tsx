import { CalendarHeart } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return <Link href="/" className="brand" aria-label="To‘ychi AI — bosh sahifa">
    <span className="brand-mark"><CalendarHeart size={23} strokeWidth={1.7} aria-hidden="true" /></span>
    <span>To‘ychi<span className="brand-ai"> AI</span></span>
  </Link>;
}
