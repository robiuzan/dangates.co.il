/**
 * card-images.ts — which picture a "link to a page" card shows (design-system §4.5, §7.3).
 *
 * Pure, no module state. A card shows a picture only when the route that renders it has a
 * `generated` placement whose own page (by `pageLinkFor`) is the card's target; otherwise
 * `ImageCard` renders the card without a picture. Which picture a page's cards use (`-work` vs
 * `-detail`, a guide's `lead`) is decided when the plan rows are written, never here.
 */
import { imagesFor, pageLinkFor, type PlacedImage } from "@/lib/images";

/** `/services/x` → `/services/x/`: placement routes always carry the trailing slash. */
function withSlash(href: string): string {
  return href.endsWith("/") ? href : `${href}/`;
}

/**
 * The image placed at (route, "generated") whose own page is `href`, or undefined.
 * First match by placement order wins.
 */
export function cardImageFor(route: string, href: string): PlacedImage | undefined {
  const target = withSlash(href);
  return imagesFor(route, "generated").find(
    (image) => pageLinkFor(image)?.href === target,
  );
}
