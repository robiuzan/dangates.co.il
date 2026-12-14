import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Figure } from "@/components/images/Figure";
import type { PlacedImage } from "@/lib/images";
import { differentiators } from "@/lib/content";

/**
 * Why us (design-system §5.5): the six points as a hairline list, then one picture beside them from
 * `lg`. The picture never shows its caption here (it is a diagnosis caption, not a reason).
 */
export function WhyUs({ image, eagerId }: { image?: PlacedImage; eagerId?: string }) {
  return (
    <Section id="why-us" tone="paper-2">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-12">
        <div>
          <SectionHeading
            eyebrow="למה דן שערים חשמליים"
            title="שער חשמלי שעובד — בלי כאב ראש"
          />
          <ul className="mt-10 divide-y divide-hairline border-y border-hairline">
            {differentiators.map((item) => (
              <li key={item.title} className="py-5">
                <Reveal>
                  <h3 className="type-h3 font-heading text-secondary-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-[1.7] text-ink-soft">
                    {item.body}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        {image && (
          <Figure
            image={image}
            variant="full"
            caption={false}
            priority={image.id === eagerId}
          />
        )}
      </div>
    </Section>
  );
}
