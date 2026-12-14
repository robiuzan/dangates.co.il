import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { processSteps } from "@/lib/content";

/**
 * The one full-bleed navy band (design-system §5.6): five steps as a timeline. The line is a border
 * on the Reveal inside each list item — never an element between the ordered list and its items
 * (a11y.mjs reads this file's markup for that).
 */
export function Process() {
  return (
    <Section id="process" tone="navy">
      <SectionHeading eyebrow="איך זה עובד" title="חמישה צעדים לשער שעובד" tone="light" />

      <ol className="mt-12 grid gap-y-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-8">
        {processSteps.map((step, i) => (
          <li key={step.title}>
            <Reveal
              delay={i * 0.06}
              className="h-full border-s border-white/25 ps-5 lg:border-s-0 lg:border-t lg:ps-0 lg:pt-5"
            >
              <span className="font-heading text-4xl font-semibold text-accent">
                {i + 1}
              </span>
              <h3 className="mt-3 font-heading text-lg font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-[1.7] text-secondary-200">
                {step.body}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
