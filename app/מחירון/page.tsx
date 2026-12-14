import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { manifest, telHref, whatsappHref } from "@/lib/site-config";
import { ogBase, routeUrl } from "@/lib/seo";
import { pageNode } from "@/lib/jsonld";
import {
  crumbLabels,
  pricingCtaCopy,
  pricingPageCopy,
  type PriceDriver,
} from "@/lib/content";
import { eagerIdOf, imageFor } from "@/lib/images";
import { withLinks } from "@/components/ui/LinkedText";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Toc } from "@/components/ui/Toc";
import { PageOpening } from "@/components/ui/PageOpening";
import { buildToc } from "@/lib/toc";
import { PricingTeaser } from "@/components/marketing/PricingTeaser";
import { Figure } from "@/components/images/Figure";

const pricingUrl = routeUrl("מחירון");

export const metadata: Metadata = {
  alternates: { canonical: pricingUrl },
  title: pricingPageCopy.metaTitle,
  description: pricingPageCopy.metaDescription,
  openGraph: {
    ...ogBase,
    url: pricingUrl,
    title: pricingPageCopy.metaTitle,
    description: pricingPageCopy.metaDescription,
  },
};

// A plain WebPage: no Offer, no price (the only number is the visit band — backlog §4.10, N14).
const nodes = [
  pageNode(manifest, "WebPage", { path: "/מחירון/", name: pricingPageCopy.h1 }),
];

// The copy is `as const`, so its drivers are a tuple of differently-shaped literals; widen to the
// interface to read the optional `items` / `after` uniformly.
const drivers: readonly PriceDriver[] = pricingPageCopy.drivers;
const { answer, quoteTips } = pricingPageCopy;

// The table of contents under the answer block: the driver sections and the quote tips, linked by
// the ids their wrappers already carry; shown only while the page's prose passes the bar.
const toc = buildToc(
  [
    ...drivers.map((driver) => ({ id: driver.id, text: driver.heading })),
    { id: "quote-tips", text: quoteTips.heading },
  ],
  [
    answer.heading,
    answer.text,
    pricingPageCopy.subtitle,
    ...drivers.flatMap((driver) => [
      driver.heading,
      ...driver.paragraphs,
      ...(driver.items ?? []),
      ...(driver.after ? [driver.after] : []),
    ]),
    quoteTips.heading,
    quoteTips.intro,
    ...quoteTips.items,
    quoteTips.after,
  ],
);

// Optional: a pointer from the quote tips to the guides, rendered only once the copy carries it.
const guidesPointer = pricingPageCopy.guidesPointer;

const listClass =
  "mt-4 list-disc space-y-2 ps-6 leading-[1.7] text-ink-soft marker:text-primary-700";
const h2Class = "type-h3 font-heading text-secondary-900";
// Hairline rows: every driver after the first is set off by a rule, inside the band's space-y-12.
const rowClass =
  "scroll-mt-24 border-t border-hairline pt-10 first:border-t-0 first:pt-0";

export default function PricingPage() {
  // Illustrations (CLAUDE.md §15): no picture beside a price, so the opening holds the answer and
  // the call pair only. `survey` sits in the first driver row, `layers` in the last one — both are
  // well away from the 150–350 ₪ sentence and from the teaser table, and neither shows an amount.
  const route = "/מחירון/";
  const survey = imageFor(route, "survey");
  const layers = imageFor(route, "layers");
  const eagerId = eagerIdOf(survey, layers);

  return (
    <>
      <PageHeader
        title={pricingPageCopy.h1}
        nodes={nodes}
        crumbs={[
          { label: crumbLabels.home, href: "/" },
          { label: pricingPageCopy.crumbLabel, href: "/מחירון/" },
        ]}
      />

      {/* The answer block is the first paragraph under the H1 (no PageHeader subtitle). It carries
          the 150–350 ₪ sentence, so no picture stands beside it (design-system §6.10). */}
      <Section tone="paper">
        <PageOpening
          className="mx-auto max-w-3xl"
          answer={
            <>
              <h2 className={h2Class}>{answer.heading}</h2>
              <p className="type-body mt-3 text-ink-soft">{answer.text}</p>
              <p className="mt-3 leading-[1.7] text-ink-mute">
                {pricingPageCopy.subtitle}
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button
                  href={telHref}
                  data-cta="pricing-call"
                  variant="primary"
                  size="lg"
                >
                  <Phone className="h-5 w-5" aria-hidden />
                  {pricingCtaCopy.callLabel}
                </Button>
                <Button
                  href={whatsappHref(quoteTips.whatsappMessage)}
                  data-cta="pricing-whatsapp"
                  variant="whatsappOutline"
                  size="lg"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden />
                  {pricingCtaCopy.whatsappLabel}
                </Button>
              </div>
            </>
          }
        />
        <div className="mx-auto mt-12 max-w-3xl">
          <Toc items={toc} className="mt-0" />
        </div>
      </Section>

      <Section tone="paper-2">
        <div className="mx-auto max-w-3xl space-y-12">
          {drivers.map((driver, index) => {
            // `survey` closes the first driver row, `layers` the last one (§6.10).
            const figure =
              index === 0 ? survey : index === drivers.length - 1 ? layers : undefined;
            return (
              <div key={driver.id} id={driver.id} className={rowClass}>
                <h2 className={h2Class}>{driver.heading}</h2>
                {driver.paragraphs.map((text) => (
                  <p key={text} className="mt-4 leading-[1.7] text-ink-soft">
                    {text}
                  </p>
                ))}
                {driver.items && (
                  <ul className={listClass}>
                    {driver.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {driver.after && (
                  <p className="mt-4 leading-[1.7] text-ink-soft">{driver.after}</p>
                )}
                {figure && (
                  <Figure
                    image={figure}
                    variant="aside"
                    side="end"
                    priority={figure.id === eagerId}
                    className="mt-8"
                  />
                )}
              </div>
            );
          })}

          <div id="quote-tips" className={rowClass}>
            <h2 className={h2Class}>{quoteTips.heading}</h2>
            <p className="mt-4 leading-[1.7] text-ink-soft">{quoteTips.intro}</p>
            <ul className={listClass}>
              {quoteTips.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-4 leading-[1.7] text-ink-soft">{quoteTips.after}</p>
            {guidesPointer && (
              <p className="mt-4 leading-[1.7] text-ink-soft">
                {withLinks(guidesPointer.text, guidesPointer.links)}
              </p>
            )}
          </div>
        </div>
      </Section>

      <PricingTeaser directCta />

      <Section tone="paper-2">
        <p className="type-caption mx-auto max-w-2xl text-center text-ink-mute">
          {pricingPageCopy.footnote}
        </p>
      </Section>
    </>
  );
}
