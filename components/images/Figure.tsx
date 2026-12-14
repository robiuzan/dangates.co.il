import type { ReactNode } from "react";
import { SiteImage } from "@ishub/site-kit/components";
import { manifest } from "@/lib/site-config";
import { imagesDraftMode, PHONE_MEDIA, type PlacedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * The one way a content image renders on this site: a `PlacedImage` from lib/images.ts, through
 * the kit's `SiteImage` (plain <img> with intrinsic width/height — `images.unoptimized` is true, so
 * next/image would emit no srcset and only add client JS). Dimensions reserve the box; CLS stays 0.
 *
 * The phone copy goes through <picture>, not srcset (the fleet's phone copies: gagoline.co.il's
 * opt-in, on by default in every port since 2026-11-11). SiteImage serves a local file verbatim
 * and the kit is vendored, so a <source> around it is how a phone gets the 720-px file while the
 * <img>, its dimensions and its loading attributes stay exactly as the kit writes them. Both files
 * have the same shape (manifest-rules.mjs checks it), so the box does not move. React writes no
 * preload link for an <img> inside <picture>, so phones fetch only the small file. Do not add
 * ReactDOM.preload here: this React build drops `media`, so phones would fetch both. A thumbnail
 * card shows the 480-px thumb and needs no copy.
 *
 * `priority` is the page's single LCP candidate — the FIRST content image in DOM order, exactly one
 * per page (scripts/images/check-images-out.mjs fails a page with two, or with a lazy first image).
 * The wrapper carries `id="img-<id>"` so the review board can deep-link a candidate on the real
 * page, and `data-image-id` / `data-image-status` so the gate can match figures to the manifest.
 *
 * In draft mode (`IMAGES_DRAFT=1`) a candidate shows a small badge; a production build never
 * renders a candidate at all, so the badge cannot reach a visitor.
 *
 * Server component. No client JS, no brand hex — the `@theme` tokens from app/globals.css.
 */
export function Figure({
  image,
  variant = "full",
  priority = false,
  caption = true,
  captionExtra,
  thumbnail = false,
  side = "start",
  enlargeHref,
  className,
}: {
  image: PlacedImage;
  /**
   * `full` — the picture full width, caption below. `aside` — 62 % picture, caption in the 38 %
   * column beside it from `sm` (design-system §4.4); with no caption to show it renders as `full`.
   * `card` — the thumbnail inside a card: the figure clips the radius, no caption ever.
   */
  variant?: "full" | "aside" | "card";
  priority?: boolean;
  /** `false` hides the figcaption (hero and strip tiles, cards); the alt still ships. */
  caption?: boolean;
  /** Extra figcaption content after the caption — the gallery's link to the page it illustrates. */
  captionExtra?: ReactNode;
  /** Render the derived thumbnail when there is one. Implied by `variant="card"`. */
  thumbnail?: boolean;
  /** `aside` only: which side the picture takes. */
  side?: "start" | "end";
  /** Wraps the picture (never the caption) in a plain link — the gallery's click-to-enlarge. */
  enlargeHref?: string;
  className?: string;
}) {
  const draft = imagesDraftMode && image.status === "candidate";
  const isCard = variant === "card";
  const useThumb = thumbnail || isCard;
  const shownThumb = useThumb && image.thumb ? image.thumb : null;
  const shown = shownThumb ?? image;
  const phone = shownThumb ? null : (image.phone ?? null);
  const showCaption =
    !isCard && caption && (image.caption !== null || captionExtra !== undefined);
  // An aside with nothing to show beside the picture reads as a broken layout: render it full.
  const layout = variant === "aside" && !showCaption ? "full" : variant;
  const asideEnd = layout === "aside" && side === "end";

  // No `>` anywhere in these strings: the gate matches <img\b[^>]*> and would cut the tag there.
  const img = (
    <SiteImage
      images={manifest.images}
      src={shown.src}
      alt={image.alt}
      width={shown.width}
      height={shown.height}
      priority={priority}
      className={
        isCard
          ? "w-full bg-paper-2"
          : "w-full rounded-2xl border border-hairline bg-paper-2"
      }
    />
  );

  const picture = phone ? (
    <picture className="block">
      <source
        media={PHONE_MEDIA}
        srcSet={phone.src}
        width={phone.width}
        height={phone.height}
      />
      {img}
    </picture>
  ) : (
    img
  );

  // The enlarge link is named by the picture's own alt (design-system §11: a link around an image
  // takes its name from the image's alt), so the caption is never read twice. The gallery only
  // links tiles that show a caption.
  const enlarge = enlargeHref && showCaption && image.caption !== null;
  const linked = enlarge ? (
    <a
      href={enlargeHref}
      className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    >
      {picture}
    </a>
  ) : (
    picture
  );

  return (
    <figure
      id={`img-${image.id}`}
      data-image-id={image.id}
      data-image-status={image.status}
      className={cn(
        "relative",
        layout === "aside" && "grid gap-3 sm:items-end sm:gap-6",
        layout === "aside" &&
          (asideEnd ? "sm:grid-cols-[38fr_62fr]" : "sm:grid-cols-[62fr_38fr]"),
        isCard && "card-img overflow-hidden rounded-xl border border-hairline",
        className,
      )}
    >
      {layout === "aside" ? (
        <div className={cn(asideEnd && "sm:col-start-2")}>{linked}</div>
      ) : (
        linked
      )}
      {draft && (
        <span
          className={cn(
            "absolute rounded-md border border-accent-200 bg-accent-50 font-semibold text-accent-700",
            useThumb
              ? "end-0.5 top-0.5 px-0.5 text-[0.5rem] leading-none"
              : "end-2 top-2 px-2 py-0.5 text-xs",
          )}
        >
          טיוטה — ממתין לאישור
        </span>
      )}
      {showCaption && (
        <figcaption
          className={cn(
            "type-caption text-ink-mute",
            layout === "aside"
              ? cn(asideEnd && "sm:col-start-1 sm:row-start-1")
              : "mt-3 max-w-prose",
          )}
        >
          {image.caption}
          {captionExtra !== undefined && <span className="block">{captionExtra}</span>}
        </figcaption>
      )}
    </figure>
  );
}
