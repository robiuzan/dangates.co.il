import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SnapRow } from "@/components/ui/SnapRow";
import { ImageCard } from "@/components/images/ImageCard";
import { cardImageFor } from "@/lib/card-images";
import type { PlacedImage } from "@/lib/images";
import { serviceCards, servicesGridCopy } from "@/lib/content";

/** Each service card's href and picture on `route`, in grid order — pages hand these to `eagerIdOf`. */
export function serviceCardImages(route: string): (PlacedImage | undefined)[] {
  return serviceCards.map((card) => cardImageFor(route, `/services/${card.slug}/`));
}

/**
 * The seven service cards (design-system §5.4), shared by `/` and `/שירותים/`: `route` selects
 * which `generated` placements the pictures come from. A swipe row on phones; from `lg` four cards
 * over three. A card with no placement renders the same text without a picture.
 */
export function ServicesGrid({ route, eagerId }: { route: string; eagerId?: string }) {
  const images = serviceCardImages(route);
  return (
    <Section id="services" tone="paper">
      <SectionHeading
        id="services-heading"
        eyebrow={servicesGridCopy.eyebrow}
        title={servicesGridCopy.title}
        subtitle={servicesGridCopy.subtitle}
      />

      <SnapRow
        labelledBy="services-heading"
        className="mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-12"
      >
        {serviceCards.map((card, i) => {
          const image = images[i];
          return (
            <li
              key={card.slug}
              className={
                i < 4
                  ? "lg:col-span-3"
                  : "sm:max-lg:last:col-span-2 sm:max-lg:last:w-1/2 sm:max-lg:last:justify-self-center lg:col-span-4"
              }
            >
              <ImageCard
                href={`/services/${card.slug}/`}
                title={card.name}
                eyebrow={card.tagline}
                text={card.description}
                cta={servicesGridCopy.moreLabel}
                headingLevel={3}
                image={image}
                priority={image !== undefined && image.id === eagerId}
              />
            </li>
          );
        })}
      </SnapRow>
    </Section>
  );
}
