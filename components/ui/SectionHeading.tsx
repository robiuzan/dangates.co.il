import { cn } from "@/lib/utils";

/** Start-aligned section heading (always an h2) with the 44x2 bar, optional eyebrow and subtitle. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  tone = "dark",
  id,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  tone?: "dark" | "light";
  id?: string;
  className?: string;
}) {
  const isLight = tone === "light";
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && (
        <p
          className={cn(
            "type-eyebrow mb-3",
            isLight ? "text-accent" : "text-primary-700",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "type-h2 rule-bar font-heading",
          isLight ? "rule-bar-on-dark text-white" : "text-secondary-900",
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "type-body mt-5",
            isLight ? "text-secondary-200" : "text-ink-soft",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
