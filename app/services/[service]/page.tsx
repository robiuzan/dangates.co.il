import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Check, MessageCircle, Phone } from "lucide-react";
import { faqJsonLd } from "@ishub/site-kit/seo";
import {
  services,
  locations,
  type ServiceSlug,
  siteConfig,
  manifest,
  telHref,
  whatsappHref,
} from "@/lib/site-config";
import {
  serviceCards,
  serviceTriggers,
  servicePageCopy,
  serviceDepthCopy,
  serviceVisitBandCopy,
  serviceVisitBandApplies,
  visitFeeRange,
  areaLinkLabel,
  serviceCtaCardTitle,
  serviceWhatsappMessage,
  crumbLabels,
  galleryLookLabel,
  guidesCopy,
} from "@/lib/content";
import { eagerIdOf, galleryServiceNames, imageFor, type PlacedImage } from "@/lib/images";
import { cardImageFor } from "@/lib/card-images";
import { serviceDepth, serviceProcessSteps } from "@/lib/service-depth";
import { getPost } from "@/lib/posts";
import { guidePath, guidesForService } from "@/lib/guides";
import { buildToc, headingId } from "@/lib/toc";
import { ogBase, routeUrl } from "@/lib/seo";
import { businessNode, serviceNode, type JsonLd } from "@/lib/jsonld";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Toc } from "@/components/ui/Toc";
import { Faq } from "@/components/marketing/Faq";
import { AnswerBlock, ContentSections } from "@/components/marketing/ContentSections";
import { FamilyLinks } from "@/components/marketing/FamilyLinks";
import { FinalCta } from "@/components/marketing/FinalCta";
import { Figure } from "@/components/images/Figure";
import { ImageCard } from "@/components/images/ImageCard";

export function generateStaticParams(): { service: ServiceSlug }[] {
  return services.map((s) => ({ service: s.slug }));
}

/** Match the route param against a slug, tolerant of URL-encoding + Unicode normalization
 *  (Hebrew dynamic segments arrive percent-encoded during static export). */
function findCard(param: string) {
  const target = decodeURIComponent(param).normalize("NFC");
  return serviceCards.find((c) => c.slug.normalize("NFC") === target);
}

export function generateMetadata({ params }: { params: { service: string } }): Metadata {
  const card = findCard(params.service);
  if (!card) return {};
  const url = routeUrl(`services/${card.slug}`);
  // The meta line is its own field: `description` is the page's unique paragraph, not a snippet.
  const description = serviceDepth[card.slug].metaDescription;
  // A page-only title lives in the depth module; `card.name` stays the nav/breadcrumb/schema name.
  const pageTitle = serviceDepth[card.slug].metaTitle || card.name;
  return {
    alternates: { canonical: url },
    // Bare subject only — app/layout.tsx already appends "| דן שערים חשמליים" via the
    // title template. Appending it here too is what shipped the doubled suffix on 25 pages.
    title: pageTitle,
    description,
    openGraph: { ...ogBase, url, title: pageTitle, description },
  };
}

export default function ServicePage({ params }: { params: { service: string } }) {
  const card = findCard(params.service);
  if (!card) notFound();

  const depth = serviceDepth[card.slug];
  // An entry with an empty answer keeps the card's paragraph and tagline in its place.
  const hasAnswer = depth.answer !== "";
  const triggers = serviceTriggers[card.slug];

  const route = `/services/${card.slug}/`;
  const inGallery = galleryServiceNames().includes(card.name);

  // Declared relevance, never array order.
  const related = depth.relatedServices.flatMap(
    (slug) => serviceCards.find((c) => c.slug === slug) ?? [],
  );
  const cities = depth.locations.flatMap(
    (slug) => locations.find((l) => l.slug === slug) ?? [],
  );
  const relatedPosts = depth.relatedPosts.flatMap((slug) => getPost(slug) ?? []);
  // The reverse index: every guide that declares this service appears here, nothing to edit by hand.
  const guides = guidesForService(card.slug);

  // Illustrations (CLAUDE.md §15, design-system §7.4): every picture of the page resolved up front,
  // listed to eagerIdOf in true DOM order — main, detail, work, the related-service cards, the guide
  // cards. The first one that renders is the page's single priority image. A card has a picture only
  // where plan.json carries a `generated` row for its target (no row → the text card).
  const main = imageFor(route, "main");
  const detail = imageFor(route, "detail");
  const work = imageFor(route, "work");
  const serviceCardImages = related.map((o) =>
    cardImageFor(route, `/services/${o.slug}/`),
  );
  const guideCardImages = guides.map((g) => cardImageFor(route, guidePath(g.slug)));
  const eagerId = eagerIdOf(main, detail, work, serviceCardImages, guideCardImages);
  const isEager = (image: PlacedImage | undefined): boolean =>
    image !== undefined && image.id === eagerId;

  // The table of contents: every H2 of the article column after the answer block, in page order,
  // gated on the prose length the column renders (lib/toc.ts).
  const faqHeading = serviceDepthCopy.faqHeading(card.name);
  const upfront = [depth.upfront.cost, depth.upfront.check, depth.upfront.ask];
  const steps = serviceProcessSteps(depth);
  const tocHeadings = [
    ...upfront.map((section) => section.heading),
    servicePageCopy.processHeading,
    ...depth.sections.map((section) => section.heading),
    servicePageCopy.triggersHeading,
    ...(depth.caveats.length > 0 ? [serviceDepthCopy.caveatsHeading] : []),
    ...(depth.faqs.length > 0 ? [{ id: "faq", text: faqHeading }] : []),
  ];
  const toc = buildToc(tocHeadings, [
    hasAnswer ? depth.answerHeading : "",
    hasAnswer ? depth.answer : card.description,
    ...[...upfront, ...depth.sections].flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.list ?? []),
    ]),
    servicePageCopy.processHeading,
    ...steps.flatMap((step) => [step.title, step.body]),
    servicePageCopy.triggersHeading,
    ...triggers,
    ...depth.caveats,
    ...depth.faqs.flatMap(({ q, a }) => [q, a]),
  ]);

  // Handed to PageHeader, which renders them with the page's breadcrumb as ONE @graph. The
  // business node rides along because the Service's `provider` points at it. The FAQPage joins
  // only when the entry has questions, and carries exactly the { q, a } the <Faq> below shows.
  const nodes: JsonLd[] = [
    businessNode(manifest),
    serviceNode(manifest, {
      name: card.name,
      description: card.description,
      slug: card.slug,
    }),
    ...(depth.faqs.length > 0
      ? [faqJsonLd(depth.faqs.map(({ q, a }) => ({ q, a })))]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={depth.h1 || card.name}
        // Once written, the answer block below is the first paragraph in <main>, so the tagline
        // (a second paragraph above it) steps aside. A stub keeps it.
        subtitle={hasAnswer ? undefined : card.tagline}
        nodes={nodes}
        crumbs={[
          { label: crumbLabels.home, href: "/" },
          { label: crumbLabels.services, href: "/שירותים/" },
          { label: card.name, href: `/services/${card.slug}/` },
        ]}
      />

      <Section tone="paper">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            {hasAnswer ? (
              <AnswerBlock heading={depth.answerHeading} answer={depth.answer} />
            ) : (
              <p className="type-body text-ink-soft">{card.description}</p>
            )}

            {main && (
              <Figure
                image={main}
                variant="full"
                priority={isEager(main)}
                className="mt-6"
              />
            )}

            <Toc items={toc} />

            <ContentSections sections={[depth.upfront.cost, depth.upfront.check]} />
            {detail && (
              <Figure
                image={detail}
                variant="aside"
                side="start"
                priority={isEager(detail)}
                className="mt-8"
              />
            )}
            <ContentSections sections={[depth.upfront.ask]} />

            <h2
              id={headingId(servicePageCopy.processHeading)}
              className="type-h3 mt-12 scroll-mt-24 font-heading text-secondary-900"
            >
              {servicePageCopy.processHeading}
            </h2>
            <ol className="mt-4 space-y-3">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline bg-white text-sm font-bold text-primary-700">
                    {i + 1}
                  </span>
                  <span className="text-ink-soft">
                    <strong className="text-primary-700">{step.title}.</strong>{" "}
                    {step.body}
                  </span>
                </li>
              ))}
            </ol>

            {hasAnswer && (
              <p className="mt-6 text-ink-soft">
                {serviceVisitBandApplies[card.slug] ? (
                  <>
                    {serviceVisitBandCopy.before(card.name)}
                    <span className="ltr">{visitFeeRange}</span>
                    {serviceVisitBandCopy.after}
                  </>
                ) : (
                  serviceVisitBandCopy.withoutBand
                )}
                <Link
                  href={serviceVisitBandCopy.href}
                  className="font-semibold text-secondary underline underline-offset-4 hover:text-primary focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  {serviceVisitBandCopy.linkLabel}
                </Link>
              </p>
            )}

            <ContentSections sections={depth.sections} />

            {work && (
              <Figure
                image={work}
                variant="aside"
                side="end"
                priority={isEager(work)}
                className="mt-10"
              />
            )}
            {inGallery && (
              <p className="mt-4 text-sm text-ink-mute">
                <Link
                  href="/גלריה/"
                  className="font-semibold text-secondary underline underline-offset-4 hover:text-primary"
                >
                  {galleryLookLabel}
                </Link>
                : {card.name}
              </p>
            )}

            <h2
              id={headingId(servicePageCopy.triggersHeading)}
              className="type-h3 mt-12 scroll-mt-24 font-heading text-secondary-900"
            >
              {servicePageCopy.triggersHeading}
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {triggers.map((t) => (
                <li key={t} className="flex items-start gap-2 text-ink-soft">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary-700" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>

            {depth.caveats.length > 0 && (
              <>
                <h2
                  id={headingId(serviceDepthCopy.caveatsHeading)}
                  className="type-h3 mt-12 scroll-mt-24 font-heading text-secondary-900"
                >
                  {serviceDepthCopy.caveatsHeading}
                </h2>
                <ul className="mt-4 list-disc space-y-2 ps-6 text-ink-soft marker:text-primary-700">
                  {depth.caveats.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </>
            )}

            {depth.faqs.length > 0 && (
              <div className="mt-10">
                <Faq
                  items={depth.faqs}
                  heading={faqHeading}
                  id="faq"
                  name={serviceDepthCopy.faqGroupName}
                  className="mx-0 mt-5 max-w-none"
                />
              </div>
            )}
          </div>

          {/* Sticky CTA card */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-hairline bg-paper-2 p-6">
              <p className="type-h3 font-heading text-secondary-900">
                {serviceCtaCardTitle(card.name)}
              </p>
              <p className="mt-1 text-sm text-ink-mute">{servicePageCopy.ctaSubtitle}</p>
              <div className="mt-5 flex flex-col gap-3">
                <Button
                  href={telHref}
                  data-cta="service-call"
                  variant="primary"
                  size="lg"
                >
                  <Phone className="h-5 w-5" aria-hidden />
                  <span dir="ltr">{siteConfig.phone}</span>
                </Button>
                <Button
                  href={whatsappHref(serviceWhatsappMessage(card.name))}
                  data-cta="service-whatsapp"
                  variant="whatsappOutline"
                  size="lg"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden />
                  {servicePageCopy.whatsappLabel}
                </Button>
              </div>
            </div>
          </aside>
        </div>

        {/* Related services, cities, posts and guides — declared per service in lib/service-depth.ts */}
        <div className="mt-14 border-t border-hairline pt-10">
          <h2 className="type-h3 font-heading text-secondary-900">
            {serviceDepthCopy.relatedServicesHeading}
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((o, i) => (
              <li key={o.slug}>
                <ImageCard
                  href={`/services/${o.slug}/`}
                  title={o.name}
                  kind="service"
                  image={serviceCardImages[i]}
                  priority={isEager(serviceCardImages[i])}
                />
              </li>
            ))}
          </ul>

          {cities.length > 0 && (
            <>
              <h2 className="type-h3 mt-10 font-heading text-secondary-900">
                {serviceDepthCopy.locationsHeading}
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cities.map((c) => (
                  <li key={c.slug}>
                    <ImageCard
                      href={`/locations/${c.slug}/`}
                      title={areaLinkLabel(c.prefixed)}
                      kind="location"
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          {relatedPosts.length > 0 && (
            <>
              <h2 className="type-h3 mt-10 font-heading text-secondary-900">
                {serviceDepthCopy.relatedPostsHeading}
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {relatedPosts.map((post) => (
                  <li key={post.slug}>
                    <ImageCard
                      href={`/blog/${post.slug}/`}
                      title={post.title}
                      kind="post"
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          {guides.length > 0 && (
            <>
              <h2 className="type-h3 mt-10 font-heading text-secondary-900">
                {guidesCopy.reverseIndexHeading}
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {guides.map((g, i) => (
                  <li key={g.slug}>
                    <ImageCard
                      href={guidePath(g.slug)}
                      title={g.title}
                      kind="guide"
                      image={guideCardImages[i]}
                      priority={isEager(guideCardImages[i])}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          <FamilyLinks current={{ kind: "service", slug: card.slug }} className="mt-10" />
        </div>
      </Section>

      <FinalCta />
    </>
  );
}
