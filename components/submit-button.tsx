"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";

export function SubmitButton({ children, className = "primary-button", disabled, ...props }: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return <button {...props} type="submit" className={className} disabled={disabled || pending} aria-busy={pending}>
    {pending && <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />}
    {children}
  </button>;
}
