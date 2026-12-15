import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ComponentProps } from "react";

const button = cva("inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-40", {
  variants: { variant: { primary: "bg-bronze text-white hover:bg-ink", outline: "border border-bronze/30 bg-white text-bronze hover:bg-ivory" } },
  defaultVariants: { variant: "primary" },
});

export function Button({ asChild, className, variant, ...props }: ComponentProps<"button"> & VariantProps<typeof button> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component className={twMerge(clsx(button({ variant }), className))} {...props} />;
}
