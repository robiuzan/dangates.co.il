import type { Metadata } from "next";
import { manifest } from "@/lib/site-config";
import { ogBase, routeUrl } from "@/lib/seo";
import { aboutTeaser, faqs, homeMetaDescription, homeFaqHeading } from "@/lib/content";
import { eagerIdOf, imageFor, imagesFor } from "@/lib/images";
import { faqJsonLd, jsonLdScript } from "@ishub/site-kit/seo";
import { businessNode, graph, websiteJsonLd } from "@/lib/jsonld";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Hero } from "@/components/marketing/Hero";
import { LeadFormBand } from "@/components/marketing/LeadFormBand";
import { TrustBar } from "@/components/marketing/TrustBar";
import { ServicesGrid, serviceCardImages } from "@/components/marketing/ServicesGrid";
import { WhyUs } from "@/components/marketing/WhyUs";
import { Process } from "@/components/marketing/Process";
import { Diagnosis } from "@/components/marketing/Diagnosis";
import { PricingTeaser } from "@/components/marketing/PricingTeaser";
import { ServiceAreas } from "@/components/marketing/ServiceAreas";
import { Reviews } from "@/components/marketing/Reviews";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";
import { LiveUpdates } from "@/components/live/Live";
import { TeamMosaic } from "@/components/images/TeamMosaic";

/**
 * The homepage previously exported no metadata at all, so it fell back to the layout's
 * `description: siteConfig.tagline` — 34 characters on the site's most important page.
 * The title still comes from the layout's `title.default`; only the description is set here.
 */
const description = homeMetaDescription;

export const metadata: Metadata = {
  description,
  openGraph: { ...ogBase, url: routeUrl(""), description },
};

// One @graph: the business, the WebSite that names it as publisher, and the visible FAQ. The
// homepage has no PageHeader, so it renders the single script itself (lib/jsonld.ts).
const jsonLd = graph(
  businessNode(manifest),
  websiteJsonLd(manifest),
  // Only { q, a }: the visible `moreAt` link-out is not part of the answer the schema repeats.
  faqJsonLd(faqs.map(({ q, a }) => ({ q, a }))),
);

const ROUTE = "/";

export default function HomePage() {
  // Every picture on the page, resolved up front (design-system §7.2) and handed to eagerIdOf in
  // true DOM order, so exactly one — the first that renders — is eager.
  const heroPhotos = imagesFor(ROUTE, "main").slice(0, 3);
  const formImage = imageFor(ROUTE, "work");
  const cardImages = serviceCardImages(ROUTE);
  const whyImage = imageFor(ROUTE, "mid");
  const team = imageFor(ROUTE, "team");
  // Fixed order (§5.7): strip-2, strip-1, strip-3. Tiles render only with the team picture.
  const tiles = [
    imageFor(ROUTE, "strip-2"),
    imageFor(ROUTE, "strip-1"),
    imageFor(ROUTE, "strip-3"),
  ];
  const shownTiles = team && tiles.filter(Boolean).length >= 2 ? tiles : undefined;
  const diagnosisImage = imageFor(ROUTE, "detail");
  const areasImage = imageFor(ROUTE, "end");
  // Hero B and C render only as a pair (Hero.tsx), so a lone B is not a rendered picture.
  const heroShown = heroPhotos.length >= 3 ? heroPhotos : heroPhotos.slice(0, 1);

  const eagerId = eagerIdOf(
    heroShown,
    formImage,
    cardImages,
    whyImage,
    team,
    shownTiles,
    diagnosisImage,
    areasImage,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <Hero photos={heroShown} eagerId={eagerId} />
      <LeadFormBand image={formImage} eagerId={eagerId} />
      <TrustBar />
      {/* The updates strip (fleet live-kit, content/live/_updates.mjs — CLAUDE.md §14).
          Server-rendered, and hidden before first paint once its newest item is 45 days old —
          no layout shift. It never moves the sitemap <lastmod>. */}
      <LiveUpdates />
      <ServicesGrid route={ROUTE} eagerId={eagerId} />
      <WhyUs image={whyImage} eagerId={eagerId} />
      <Process />
      <TeamMosaic
        team={team}
        tiles={tiles}
        eyebrow={aboutTeaser.eyebrow}
        title={aboutTeaser.title}
        text={aboutTeaser.text}
        href="/אודות/"
        linkLabel={aboutTeaser.linkLabel}
        eagerId={eagerId}
      />
      <Diagnosis image={diagnosisImage} eagerId={eagerId} />
      <PricingTeaser withMoreLink />
      <ServiceAreas image={areasImage} eagerId={eagerId} />
      <Reviews />

      <Section id="faq" tone="paper">
        <SectionHeading eyebrow={homeFaqHeading.eyebrow} title={homeFaqHeading.title} />
        <Faq items={faqs} />
      </Section>

      <FinalCta />
    </>
  );
}
