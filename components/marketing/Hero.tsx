import { ArrowDown, Check, MessageCircle, Phone } from "lucide-react";
import { siteConfig, telHref, whatsappHref } from "@/lib/site-config";
import {
  heroCopy,
  homeAnswerBlock,
  defaultWhatsappMessage,
  leadFormHeading,
} from "@/lib/content";
import type { PlacedImage } from "@/lib/images";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Figure } from "@/components/images/Figure";

/**
 * The homepage hero (design-system §5.1): light, on paper; the text column first in the DOM, then
 * one photo block — A large and eager, B and C as thumbnails. The page resolves the pictures and
 * passes them in (`imagesFor("/", "main")`, orders 1–3). With fewer than three, the block degrades
 * to A alone; with none, the text column stands by itself. No caption on any hero picture.
 *
 * C (the one man, small) sits at the physical-left end of the B|C row in RTL, away from the text,
 * and is never larger than B; on phones A always stands between the points and the B|C row.
 *
 * The lead form moved to its own band under the hero (`#lead-form`); the hero links to it.
 */
export function Hero({
  photos,
  eagerId,
}: {
  photos: readonly PlacedImage[];
  eagerId?: string;
}) {
  const [a, b, c] = photos;
  const pair = b && c ? [b, c] : null;
  // The phone number inside the answer stays on one line (an LTR island), not split at its dash.
  const [answerBefore, answerAfter] = homeAnswerBlock.split(siteConfig.phone);

  return (
    <section className="bg-paper">
      <Container
        className={
          a
            ? "grid gap-8 py-8 sm:gap-10 sm:py-12 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-12 lg:py-14"
            : "py-8 sm:py-12 lg:py-14"
        }
      >
        <div>
          <p className="type-eyebrow text-primary-700">{heroCopy.eyebrow}</p>
          <h1 className="type-h1 rule-bar mt-3 font-heading text-secondary-900">
            {heroCopy.h1}
          </h1>
          {/* The answer block (backlog §6.2) is the first paragraph under the H1. */}
          <p className="type-body mt-6 max-w-xl text-ink-soft">
            {answerBefore}
            {answerAfter !== undefined && (
              <>
                <span dir="ltr" className="ltr whitespace-nowrap">
                  {siteConfig.phone}
                </span>
                {answerAfter}
              </>
            )}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:items-start">
            <Button
              href={telHref}
              data-cta="hero-call"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Phone className="h-5 w-5" aria-hidden />
              {heroCopy.callLabel} <span dir="ltr">{siteConfig.phone}</span>
            </Button>
            <Button
              href={whatsappHref(defaultWhatsappMessage)}
              data-cta="hero-whatsapp"
              variant="whatsappOutline"
              size="md"
              className="w-full sm:w-auto"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              {heroCopy.whatsappLabel}
            </Button>
            <a
              href="#lead-form"
              data-cta="hero-form"
              className="inline-flex min-h-11 items-center gap-1 font-semibold text-secondary underline underline-offset-4 hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              {leadFormHeading}
              <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
          </div>

          <ul className="mt-8 space-y-2">
            {heroCopy.points.map((p) => (
              <li
                key={p}
                className="flex items-center gap-2 text-[0.9375rem] font-medium text-ink-soft"
              >
                <Check className="h-4 w-4 text-primary-700" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>

        {a && (
          <div
            className={
              pair
                ? "grid grid-cols-2 gap-3 sm:grid-cols-[2.1fr_1fr] sm:grid-rows-2 sm:gap-4 lg:grid-cols-2 lg:grid-rows-none"
                : undefined
            }
          >
            <div
              className={
                pair
                  ? "col-span-2 sm:col-span-1 sm:row-span-2 lg:col-span-2 lg:row-span-1"
                  : undefined
              }
            >
              <Figure
                image={a}
                variant="full"
                priority={a.id === eagerId}
                caption={false}
              />
            </div>
            {pair?.map((img) => (
              <div key={img.id}>
                <Figure
                  image={img}
                  variant="card"
                  priority={img.id === eagerId}
                  caption={false}
                />
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
