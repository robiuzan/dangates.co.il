import { Figure } from "@/components/images/Figure";
import { stripFor, type PlacedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * The tiles a strip shows: the route's `strip-1..3` / `pair-1..2` slots, capped at `max` — or
 * `undefined` when fewer than two resolve, because one tile in a row reads as a broken grid. A page
 * hands the result to `eagerIdOf` so a strip that renders nothing can never take the priority.
 */
export function stripTiles(route: string, max: 2 | 3): PlacedImage[] | undefined {
  const tiles = stripFor(route).slice(0, max);
  return tiles.length >= 2 ? tiles : undefined;
}

/**
 * Two or three renderings of a route's strip / pair slots (design-system §4.8). Renders NOTHING
 * below two images. `duo` staggers the second tile; `trio` puts tile 1 across both columns over
 * tiles 2 and 3. Every tile renders on every width. The page decides the priority: `eagerId` is
 * its `eagerIdOf(...)` result, so a strip that leads the page carries the one eager image.
 */
export function FieldStrip({
  route,
  variant,
  eagerId,
  className,
}: {
  route: string;
  variant: "duo" | "trio";
  eagerId?: string;
  className?: string;
}) {
  const tiles = stripTiles(route, variant === "trio" ? 3 : 2);
  if (!tiles) return null;

  return (
    <ul className={cn("grid grid-cols-2 gap-4", className)}>
      {tiles.map((img, i) => (
        <li
          key={img.id}
          className={cn(
            variant === "duo" && i === 1 && "mt-6 sm:mt-10",
            variant === "trio" && i === 0 && tiles.length === 3 && "col-span-2",
          )}
        >
          <Figure image={img} priority={img.id === eagerId} caption={false} />
        </li>
      ))}
    </ul>
  );
}
