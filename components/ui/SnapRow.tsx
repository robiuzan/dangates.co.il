import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A swipe row on phones, a grid from `sm` (design-system §4.6; the `.snap-row` rule in
 * app/globals.css). Server component: no script, no arrows, no dots — the next card peeks.
 * `labelledBy` is the id of the section's existing H2, so the list gets a name without a new
 * string. Children must be `<li>` (direct children of the `<ul>`); the page sets the desktop grid
 * through `className` and each `<li>` its column span.
 */
export function SnapRow({
  labelledBy,
  children,
  className,
}: {
  labelledBy: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <ul className={cn("snap-row", className)} aria-labelledby={labelledBy}>
      {children}
    </ul>
  );
}
