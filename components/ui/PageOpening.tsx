import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The first block under a header band on the location pages, /אודות/, /מחירון/, /שירותים/ and
 * /איזורי-שירות/ (design-system §4.7): the answer beside a figure from `lg`. DOM order is answer
 * first, figure second, so the answer stays the first block after the H1. Without a figure the
 * answer keeps the reading column. Server component.
 */
export function PageOpening({
  answer,
  figure,
  split = "5-7",
  className,
}: {
  answer: ReactNode;
  figure?: ReactNode;
  split?: "5-7" | "6-6";
  className?: string;
}) {
  const even = split === "6-6";
  return (
    <div
      className={cn("grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-10", className)}
    >
      <div
        className={
          figure ? (even ? "lg:col-span-6" : "lg:col-span-5") : "max-w-3xl lg:col-span-12"
        }
      >
        {answer}
      </div>
      {figure && <div className={even ? "lg:col-span-6" : "lg:col-span-7"}>{figure}</div>}
    </div>
  );
}
