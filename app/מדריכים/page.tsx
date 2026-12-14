import type { Metadata } from "next";
import { manifest } from "@/lib/site-config";
import { ogBase, routeUrl } from "@/lib/seo";
import { guidesCopy } from "@/lib/content";
import { itemListJsonLd } from "@/lib/jsonld";
import { familyPillar, pillarLabels } from "@/lib/guide-types";
import { guideList, guidePath, guidesByPillar } from "@/lib/guides";
import { eagerIdOf, imageFor, type PlacedImage } from "@/lib/images";
import { isPageWritten, pageContent } from "@/lib/page-content";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageContentBlock } from "@/components/marketing/ContentSections";
import { ImageCard } from "@/components/images/ImageCard";
import { Section } from "@/components/ui/Section";
import { FinalCta } from "@/components/marketing/FinalCta";

const hubUrl = routeUrl("מדריכים");

export const metadata: Metadata = {
  alternates: { canonical: hubUrl },
  title: guidesCopy.hubTitle,
  description: guidesCopy.hubMetaDescription,
  openGraph: {
    ...ogBase,
    url: hubUrl,
    title: guidesCopy.hubTitle,
    description: guidesCopy.hubMetaDescription,
  },
};

export default function GuidesIndexPage() {
  const content = pageContent.guidesIndex;
  const groups = guidesByPillar();
  // Each card shows the derived thumbnail of its guide's lead (CLAUDE.md §15); a lead with no thumb
  // gives the text card. The first card in grid order that shows a picture owns the page's single
  // eager image (design-system §7.4).
  const thumbOf = (slug: string): PlacedImage | undefined => {
    const lead = imageFor(guidePath(slug), "lead");
    return lead?.thumb ? lead : undefined;
  };
  const eagerId = eagerIdOf(
    groups.flatMap((group) => group.guides.map((g) => thumbOf(g.slug))),
  );

  // The FULL list, in the order the grid renders it (pillar groups, newest first inside each). An
  // ItemList that disagrees with what is rendered is worse than none, so it is built from `groups`.
  const nodes = [
    itemListJsonLd(
      manifest,
      groups.flatMap((group) =>
        group.guides.map((g) => ({ name: g.title, path: guidePath(g.slug) })),
      ),
      {
        path: "/מדריכים/",
        name: guidesCopy.hubTitle,
        description: guidesCopy.hubMetaDescription,
      },
    ),
  ];

  return (
    <>
      <PageHeader
        title={guidesCopy.hubTitle}
        // Once written, the answer block is the first paragraph in <main>, so the subtitle steps aside.
        subtitle={isPageWritten(content) ? undefined : guidesCopy.hubSubtitle}
        nodes={nodes}
        crumbs={[
          { label: "בית", href: "/" },
          { label: guidesCopy.crumbLabel, href: "/מדריכים/" },
        ]}
      />

      <PageContentBlock content={content} />

      {guideList.length > 0 && (
        <Section tone="paper-2">
          {groups.map((group) => (
            <div key={group.pillar} className="mt-14 first:mt-0">
              <h2 className="type-h3 font-heading text-secondary-900">
                {pillarLabels[group.pillar]}
              </h2>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {group.guides.map((g) => {
                  const thumb = thumbOf(g.slug);
                  return (
                    <li key={g.slug}>
                      <ImageCard
                        href={guidePath(g.slug)}
                        title={g.title}
                        image={thumb}
                        priority={thumb !== undefined && thumb.id === eagerId}
                        eyebrow={pillarLabels[familyPillar[g.family]]}
                        text={g.description}
                        cta={guidesCopy.cardCta}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </Section>
      )}

      <FinalCta />
    </>
  );
}
