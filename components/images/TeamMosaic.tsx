import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { Figure } from "@/components/images/Figure";
import type { PlacedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * The homepage's method band (design-system §4.8, §5.7): the short text on how the work is done,
 * then the `team` rendering large with its own caption, then a row of strip tiles. Renders nothing
 * without `team`; the tiles render only when at least two resolve (the strip rule). The page passes
 * the tiles in a fixed order — [strip-2, strip-1, strip-3] — and the third is hidden on phones.
 *
 * Every word comes in as props from the site's copy file. No first names: this entry is also
 * placed on /אודות/, so its caption may name nobody (the about page carries the named line). No
 * shared caption or heading ties the pictures together — each is an illustration on its own.
 */
export function TeamMosaic({
  team,
  tiles,
  eyebrow,
  title,
  text,
  href,
  linkLabel,
  eagerId,
}: {
  team: PlacedImage | undefined;
  tiles: readonly (PlacedImage | undefined)[];
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  linkLabel: string;
  eagerId?: string;
}) {
  if (!team) return null;
  const shown = tiles.filter((t): t is PlacedImage => t !== undefined);
  const row = shown.length >= 2 ? shown : [];

  return (
    <Section id="team" tone="paper">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-4">
          <p className="type-eyebrow text-primary-700">{eyebrow}</p>
          <h2 className="type-h2 rule-bar mt-3 font-heading text-secondary-900">
            {title}
          </h2>
          <p className="type-body mt-5 text-ink-soft">{text}</p>
          <p className="mt-6">
            <Link
              href={href}
              className="inline-flex min-h-11 items-center font-semibold text-secondary underline underline-offset-4 hover:text-primary-700 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              {linkLabel}
            </Link>
          </p>
        </div>
        <div className="lg:col-span-8">
          <Figure image={team} variant="full" priority={team.id === eagerId} />
          {row.length > 0 && (
            <ul
              className={cn(
                "mt-4 grid grid-cols-2 gap-4",
                row.length === 3 && "sm:grid-cols-3",
              )}
            >
              {row.map((tile, i) => (
                <li key={tile.id} className={cn(i === 2 && "hidden sm:block")}>
                  <Figure
                    image={tile}
                    variant="card"
                    caption={false}
                    priority={tile.id === eagerId}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Section>
  );
}
