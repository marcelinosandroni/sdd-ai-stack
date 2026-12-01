import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

/**
 * shadcn/ui Button. Copy this folder, do not import from the registry: the
 * registry ships code, this file is code you own and can edit.
 *
 * `npx shadcn add <component>` drops the next component next to this one.
 * See SDD/stacks/shadcn.md.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-dim",
        secondary: "bg-secondary text-on-secondary hover:bg-secondary-dim",
        ghost: "text-text-primary hover:bg-surface-container-low",
      },
      size: {
        sm: "h-8 px-3 text-body-sm",
        // 44px is the design law's floor for a target a thumb hits
        // (DESIGN.md §4b rule 2). h-10 measured 40px; the Next design spec
        // could not see it because it only drives the landing and the form
        // lives at /app — the SPA, one page, caught it on the first run.
        md: "min-h-11 px-4 text-body-md",
        lg: "h-12 px-6 text-body-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
