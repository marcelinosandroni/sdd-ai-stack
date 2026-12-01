import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

/**
 * The badge — the design system's taxonomy marker (SDD/DESIGN.md §5).
 *
 * Mono, tracked out, uppercase: the badge is instrumentation, not decoration,
 * which is why the accent appears only on the `accent` variant and the default
 * is deliberately quiet. Status belongs to the status dot; a badge that shouts
 * competes with it.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm border font-mono text-label-mono font-semibold uppercase tracking-[0.06em] leading-4 px-2 py-1",
  {
    variants: {
      variant: {
        quiet: "border-border-subtle bg-surface-raised text-text-secondary",
        outline: "border-border-prominent bg-transparent text-text-primary",
        accent: "border-transparent bg-primary-container text-on-primary-container",
        live: "border-transparent bg-secondary-container text-on-secondary-container",
      },
    },
    defaultVariants: { variant: "quiet" },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
