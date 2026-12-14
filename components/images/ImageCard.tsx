import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Figure } from "@/components/images/Figure";
import type { PlacedImage } from "@/lib/images";
import { relatedAttr, type RelatedKind } from "@/lib/engagement";
import { cn } from "@/lib/utils";

/**
 * One card for every "link to a page" list (design-system §4.5). Server component.
 *
 * - `image` set → the picture on top (the 480-px thumb, `Figure variant="card"`), text below.
 * - no `image`, but card text (`eyebrow` / `text` / `cta`) → the same card without a picture, so a
 *   page whose cards have no placement yet keeps every word it shows today.
 * - no `image` and title only → the text chip (`linkCardClass`), the shared related-link look.
 *
 * Nothing overlays the picture: the arrow and the "more" label live in the text block, so the
 * logo corner (physical bottom-right) is never covered. `title`, `eyebrow`, `text` and `cta` come
 * from the data the page already renders — no new string lives here.
 */

/** The text-chip look: a title and a chevron, 44 px tall. */
export const linkCardClass =
  "group flex min-h-11 items-center justify-between gap-2 rounded-xl border border-hairline bg-white px-4 py-3 text-sm font-medium text-secondary-900 transition-colors hover:border-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

const cardClass =
  "group flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-white transition-colors hover:border-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";

export function ImageCard({
  href,
  title,
  kind,
  image,
  priority = false,
  eyebrow,
  text,
  cta,
  headingLevel,
  className,
}: {
  href: string;
  title: string;
  /** Spreads `data-related` — only on cards that sit in a related list. */
  kind?: RelatedKind;
  /** From `cardImageFor(route, href)`; undefined → no picture. */
  image?: PlacedImage;
  /** True only for the page's one eager image (`eagerIdOf`). */
  priority?: boolean;
  eyebrow?: string;
  text?: string;
  cta?: string;
  /** Wrap the title in an <h3> (the home and hub grids keep the heading they have today). */
  headingLevel?: 3;
  className?: string;
}) {
  const related = kind ? relatedAttr(kind) : {};

  if (!image && !eyebrow && !text && !cta) {
    return (
      <Link href={href} {...related} className={cn(linkCardClass, className)}>
        <span>{title}</span>
        <ChevronLeft className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden />
      </Link>
    );
  }

  const titleClass = "type-h3 font-heading text-secondary-900";
  return (
    <Link href={href} {...related} className={cn(cardClass, className)}>
      {image && (
        <Figure variant="card" image={image} caption={false} priority={priority} />
      )}
      <div className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
        {eyebrow && <span className="type-eyebrow text-primary-700">{eyebrow}</span>}
        {headingLevel === 3 ? (
          <h3 className={titleClass}>{title}</h3>
        ) : (
          <span className={titleClass}>{title}</span>
        )}
        {text && (
          <span className="text-[0.9375rem] leading-[1.6] text-ink-soft">{text}</span>
        )}
        {cta && (
          <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-secondary group-hover:gap-2">
            {cta}
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </span>
        )}
      </div>
    </Link>
  );
}
