import Image from "next/image";
import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return <Image className={`brand-mark ${className}`} src="/images/tuychi-mark.webp" width={48} height={48} alt="" unoptimized />;
}

export function Brand() {
  return <Link href="/" className="brand" aria-label="To‘ychi AI — bosh sahifa">
    <BrandMark />
    <span>To‘ychi<span className="brand-ai"> AI</span></span>
  </Link>;
}
