import Link from "next/link";
import { MapPin } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Figure } from "@/components/images/Figure";
import type { PlacedImage } from "@/lib/images";
import { locations } from "@/lib/site-config";
import { serviceAreasCopy } from "@/lib/content";

/**
 * The 14 published areas as 44-px chips, then one people-free picture with no region cues
 * (design-system §5.10). Never a city picture here, and never a person beside the city names —
 * that would read as a local crew.
 */
export function ServiceAreas({
  image,
  eagerId,
}: {
  image?: PlacedImage;
  eagerId?: string;
}) {
  return (
    <Section id="areas" tone="paper-2">
      <SectionHeading
        eyebrow={serviceAreasCopy.eyebrow}
        title={serviceAreasCopy.title}
        subtitle={serviceAreasCopy.subtitle}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center">
        <ul
          className={
            image
              ? "flex flex-wrap gap-2.5 lg:col-span-7"
              : "flex flex-wrap gap-2.5 lg:col-span-12"
          }
        >
          {locations.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/locations/${c.slug}/`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hairline bg-white px-4 text-sm font-medium text-secondary-900 transition-colors hover:border-secondary hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                <MapPin className="h-3.5 w-3.5 text-primary-700" aria-hidden />
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        {image && (
          <div className="lg:col-span-5">
            <Figure
              image={image}
              variant="card"
              caption={false}
              priority={image.id === eagerId}
            />
          </div>
        )}
      </div>
    </Section>
  );
}
