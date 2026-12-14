import Link from "next/link";
import { CalendarDays, ChevronLeft, Clock } from "lucide-react";
import { headingId, type Guide } from "@/lib/guide-types";
import { relatedAttr, type RelatedKind } from "@/lib/engagement";
import { guidePath } from "@/lib/guides";
import { guidesCopy } from "@/lib/content";

/** Israeli display format (CLAUDE.md §6); the machine-readable value stays ISO in `dateTime`. */
function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** The one link-chip class (design-system §4.13): LinkCardList, FamilyLinks and the route pages share it. */
export const linkCardClass =
  "flex min-h-11 items-center justify-between gap-2 rounded-xl border border-hairline bg-white px-4 py-3 text-sm font-medium text-secondary-900 transition-colors hover:border-secondary hover:text-secondary";

/**
 * Freshness, and reading time when the caller has one. Dates are facts this repo owns and ship
 * today. There is no byline: no person is coming (business-facts §B), and the business is already
 * the publisher on the Article node — an invented byline is a worse trust signal than none.
 * Shared by the guides (`GuideView`) and the blog posts (`app/blog/[slug]`): the revised date shows
 * only when it differs from the publish date, so an unrevised article shows the publish date alone.
 */
export function ArticleMeta({
  datePublished,
  dateModified,
  minutes,
}: {
  /** ISO `YYYY-MM-DD`. */
  datePublished: string;
  /** ISO `YYYY-MM-DD`; equal to `datePublished` when the article was never revised. */
  dateModified: string;
  /** Reading time in minutes; omitted → no reading-time item. */
  minutes?: number;
}) {
  const revised = dateModified !== datePublished;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-mute">
      <span className="flex items-center gap-1.5">
        <CalendarDays className="h-4 w-4" aria-hidden />
        <span>
          {guidesCopy.published}{" "}
          <time dateTime={datePublished}>{formatDate(datePublished)}</time>
        </span>
      </span>
      {revised && (
        <span>
          {guidesCopy.updated}{" "}
          <time dateTime={dateModified}>{formatDate(dateModified)}</time>
        </span>
      )}
      {minutes !== undefined && (
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" aria-hidden />
          {guidesCopy.readingMinutes(minutes)}
        </span>
      )}
    </div>
  );
}

/** The "מקורות" list: every external fact the copy cites, with its URL. Nothing for an empty list. */
export function SourcesList({ sources }: { sources: Guide["sources"] }) {
  if (!sources || sources.length === 0) return null;
  return (
    <div className="mt-10">
      <h2
        id={headingId(guidesCopy.sourcesHeading)}
        className="type-h3 scroll-mt-24 font-heading text-secondary-900"
      >
        {guidesCopy.sourcesHeading}
      </h2>
      <ul className="mt-4 list-disc space-y-2 ps-6 text-ink-soft marker:text-primary-700">
        {sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              rel="noopener"
              className="font-semibold text-secondary underline underline-offset-4 hover:text-primary-700"
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A heading over a grid of link cards. Renders NOTHING for an empty list, so the reverse index on a
 * service or location page, and the related blocks on a guide, vanish while the registry is empty.
 */
export function LinkCardList({
  heading,
  links,
  kind,
  columns = 2,
  className,
}: {
  heading: string;
  links: readonly { href: string; label: string }[];
  /** What the cards point at; the engagement leaf reports it on `related_click`. */
  kind: RelatedKind;
  columns?: 2 | 3;
  className?: string;
}) {
  if (links.length === 0) return null;
  return (
    <div className={className}>
      <h2 className="type-h3 font-heading text-secondary-900">{heading}</h2>
      <ul
        className={
          columns === 3
            ? "mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            : "mt-5 grid gap-3 sm:grid-cols-2"
        }
      >
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={linkCardClass} {...relatedAttr(kind)}>
              {l.label}
              <ChevronLeft className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The reverse index as a `LinkCardList`: guides in, "מדריכים קשורים" out; empty → nothing. */
export function RelatedGuides({
  guides,
  className,
}: {
  guides: readonly Guide[];
  className?: string;
}) {
  return (
    <LinkCardList
      heading={guidesCopy.reverseIndexHeading}
      links={guides.map((g) => ({ href: guidePath(g.slug), label: g.title }))}
      kind="guide"
      className={className}
    />
  );
}
