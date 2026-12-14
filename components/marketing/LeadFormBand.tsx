import { heroCopy, leadFormHeading } from "@/lib/content";
import type { PlacedImage } from "@/lib/images";
import { Container } from "@/components/ui/Container";
import { Figure } from "@/components/images/Figure";
import { LeadForm } from "@/components/forms/LeadForm";

/**
 * The homepage's lead-form band, directly under the hero (design-system §5.2). DOM order: heading
 * block, form card, picture — so a phone reads heading, subtitle, form, then the picture. From `lg`
 * the picture drops under the subtitle and the form takes the seven inline-end columns.
 *
 * `placement="hero"` is kept so the form events read as before. The picture never carries its
 * caption here: next to a form it would read as the outcome of the request.
 */
export function LeadFormBand({
  image,
  eagerId,
}: {
  image: PlacedImage | undefined;
  eagerId?: string;
}) {
  return (
    <section id="lead-form" className="scroll-mt-20 bg-paper-2 py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-span-5 lg:row-start-1">
          <h2 className="type-h2 rule-bar font-heading text-secondary-900">
            {leadFormHeading}
          </h2>
          <p className="type-body mt-5 text-ink-soft">{heroCopy.formSubtitle}</p>
        </div>
        <div className="rounded-2xl border border-hairline bg-white p-6 sm:p-8 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <LeadForm placement="hero" />
        </div>
        {image && (
          <div className="lg:col-span-5 lg:row-start-2 lg:self-start">
            <Figure
              image={image}
              variant="card"
              caption={false}
              priority={image.id === eagerId}
            />
          </div>
        )}
      </Container>
    </section>
  );
}
