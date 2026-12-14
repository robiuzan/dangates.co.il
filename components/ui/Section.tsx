import { cn } from "@/lib/utils";
import { Container } from "./Container";

// white, muted and primary are aliases kept until Phase 4 (white -> paper, muted -> paper-2,
// primary -> navy). New code uses paper, paper-2 or navy.
type Tone = "paper" | "paper-2" | "navy" | "white" | "muted" | "primary";

const toneClasses: Record<Tone, string> = {
  paper: "bg-paper text-ink-soft",
  "paper-2": "bg-paper-2 text-ink-soft",
  navy: "bg-secondary-900 text-white",
  white: "bg-paper text-ink-soft",
  muted: "bg-paper-2 text-ink-soft",
  primary: "bg-secondary-900 text-white",
};

/** A full-width page section with consistent vertical rhythm and a centered container. */
export function Section({
  id,
  tone = "paper",
  className,
  containerClassName,
  children,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("py-16 sm:py-24", toneClasses[tone], className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
