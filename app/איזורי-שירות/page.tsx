import type { Metadata } from "next";
import { locations, manifest } from "@/lib/site-config";
import { ogBase, routeUrl } from "@/lib/seo";
import {
  areaLinkLabel,
  areasPageCopy,
  crumbLabels,
  familyLinksCopy,
} from "@/lib/content";
import { itemListJsonLd } from "@/lib/jsonld";
import { isPageWritten, pageContent } from "@/lib/page-content";
import { PageHeader } from "@/components/layout/PageHeader";
import { AnswerBlock, ContentSections } from "@/components/marketing/ContentSections";
import { PageOpening } from "@/components/ui/PageOpening";
import { ImageCard } from "@/components/images/ImageCard";
import { cardImageFor } from "@/lib/card-images";
import { FieldStrip, stripTiles } from "@/components/images/FieldStrip";
import { eagerIdOf } from "@/lib/images";
import { FamilyLinks } from "@/components/marketing/FamilyLinks";
import { Section } from "@/components/ui/Section";
import { FinalCta } from "@/components/marketing/FinalCta";

// Never renamed to the spelled-correctly "אזורי" — this is the live URL (golden rule 3).
const ROUTE = "/איזורי-שירות/";
const areasUrl = routeUrl("איזורי-שירות");

export const metadata: Metadata = {
  alternates: { canonical: areasUrl },
  title: areasPageCopy.title,
  description: areasPageCopy.metaDescription,
  openGraph: {
    ...ogBase,
    url: areasUrl,
    title: areasPageCopy.title,
    description: areasPageCopy.metaDescription,
  },
};

// The full array the list renders (every published location) — never a slice.
const nodes = [
  itemListJsonLd(
    manifest,
    locations.map((c) => ({
      name: areaLinkLabel(c.prefixed),
      path: `/locations/${c.slug}/`,
    })),
    { path: "/איזורי-שירות/", name: crumbLabels.areas },
  ),
];

export default function AreasPage() {
  const content = pageContent.areasIndex;
  // DOM order (design-system §7.4): the strip tiles, then the city cards.
  const strip = isPageWritten(content) ? stripTiles(ROUTE, 3) : undefined;
  const cityImages = locations.map((c) => cardImageFor(ROUTE, `/locations/${c.slug}/`));
  const eagerId = eagerIdOf(strip, cityImages);
  return (
    <>
      <PageHeader
        title={areasPageCopy.title}
        nodes={nodes}
        // Once written, the answer block is the first paragraph in <main>, so the subtitle steps aside.
        subtitle={isPageWritten(content) ? undefined : areasPageCopy.subtitle}
        crumbs={[
          { label: crumbLabels.home, href: "/" },
          { label: crumbLabels.areas, href: "/איזורי-שירות/" },
        ]}
      />

      {isPageWritten(content) && (
        <Section tone="paper">
          <PageOpening
            split="6-6"
            className={strip ? undefined : "mx-auto max-w-3xl"}
            answer={
              <AnswerBlock heading={content.answerHeading} answer={content.answer} />
            }
            figure={
              strip ? (
                <FieldStrip route={ROUTE} variant="trio" eagerId={eagerId} />
              ) : undefined
            }
          />
          <div className="mt-12">
            <ContentSections sections={content.sections} layout="rows" />
          </div>
        </Section>
      )}

      <Section tone="paper">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {locations.map((c, i) => {
            const image = cityImages[i];
            return (
              <li key={c.slug}>
                <ImageCard
                  href={`/locations/${c.slug}/`}
                  title={areaLinkLabel(c.prefixed)}
                  image={image}
                  priority={image !== undefined && image.id === eagerId}
                  headingLevel={2}
                />
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tone="paper">
        <FamilyLinks showLocations={false} heading={familyLinksCopy.areasHubHeading} />
      </Section>

      <FinalCta />
    </>
  );
}
