import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Figure } from "@/components/images/Figure";
import type { PlacedImage } from "@/lib/images";
import { homeDiagnosisCopy } from "@/lib/content";

/**
 * Homepage: how a fault is diagnosed and how the price is formed (backlog §3.13, §6.2; design-system
 * §5.8). Copy is `homeDiagnosisCopy`. The checks sit beside one picture (a fault as found); the
 * price block runs full width BELOW both, so the picture never stands beside a price — a broken
 * part next to a price would read "this repair costs X". Server component.
 */
export function Diagnosis({ image, eagerId }: { image?: PlacedImage; eagerId?: string }) {
  return (
    <Section id="diagnosis" tone="paper-2">
      <SectionHeading
        eyebrow={homeDiagnosisCopy.eyebrow}
        title={homeDiagnosisCopy.heading}
        subtitle={homeDiagnosisCopy.intro}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-x-12">
        <ol
          className={
            image
              ? "divide-y divide-hairline border-y border-hairline lg:col-span-7"
              : "divide-y divide-hairline border-y border-hairline lg:col-span-12"
          }
        >
          {homeDiagnosisCopy.checks.map((check, i) => (
            <li key={check.title} className="flex gap-4 py-5">
              <span className="w-8 shrink-0 font-heading text-2xl font-semibold text-primary-700">
                {i + 1}
              </span>
              <div>
                <h3 className="type-h3 font-heading text-secondary-900">{check.title}</h3>
                <p className="mt-1 text-[0.9375rem] leading-[1.7] text-ink-soft">
                  {check.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
        {image && (
          <div className="lg:col-span-5">
            <Figure image={image} variant="full" priority={image.id === eagerId} />
          </div>
        )}
      </div>

      <div className="mt-12 border-t border-hairline pt-10">
        <h3 className="type-h3 font-heading text-secondary-900">
          {homeDiagnosisCopy.priceHeading}
        </h3>
        {homeDiagnosisCopy.priceParagraphs.map((text) => (
          <p key={text} className="type-body mt-3 max-w-3xl text-ink-soft">
            {text}
          </p>
        ))}
        <p className="mt-5">
          <Link
            href={homeDiagnosisCopy.link.href}
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-secondary underline underline-offset-4 hover:text-primary-700 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
          >
            {homeDiagnosisCopy.link.label}
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </Link>
        </p>
      </div>
    </Section>
  );
}
