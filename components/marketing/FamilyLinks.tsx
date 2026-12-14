import Link from "next/link";
import { locations, services } from "@/lib/site-config";
import { familyLinksCopy } from "@/lib/content";
import { guidePath } from "@/lib/guides";
import type { Guide } from "@/lib/guide-types";
import { cn } from "@/lib/utils";
import { linkCardClass } from "@/components/article/chrome";

/**
 * The compact all-types, all-areas block (ADR 0005). Navigation, not evidence of coverage: it
 * follows the curated related lists, which stay and still lead. Link chips (design-system §4.15):
 * each link carries the shared `linkCardClass`; no chevron and no `relatedAttr`.
 */
const listClass = "mt-3 flex flex-wrap gap-2";
const currentClass = cn(
  linkCardClass,
  "border-secondary bg-paper-2 text-secondary-900 hover:text-secondary-900",
);
const labelClass = "type-eyebrow mt-5 text-ink-mute";
const headingId = "family-links-heading";

export function FamilyLinks({
  current,
  showServices = true,
  showLocations = true,
  guides,
  heading = familyLinksCopy.heading,
  className,
}: {
  current?: { kind: "service" | "location"; slug: string };
  showServices?: boolean;
  showLocations?: boolean;
  guides?: readonly Guide[];
  heading?: string;
  className?: string;
}) {
  const item = (kind: "service" | "location", slug: string, name: string) => (
    <li key={slug}>
      {current?.kind === kind && current.slug === slug ? (
        <span aria-current="page" className={currentClass}>
          {name}
        </span>
      ) : (
        <Link
          href={`/${kind === "service" ? "services" : "locations"}/${slug}/`}
          className={linkCardClass}
        >
          {name}
        </Link>
      )}
    </li>
  );

  return (
    <nav aria-labelledby={headingId} className={cn(className)}>
      <h2 id={headingId} className="type-h3 font-heading text-secondary-900">
        {heading}
      </h2>
      {showServices && (
        <>
          <p className={labelClass}>{familyLinksCopy.servicesLabel}</p>
          <ul className={listClass}>
            {services.map((s) => item("service", s.slug, s.name))}
          </ul>
        </>
      )}
      {showLocations && (
        <>
          <p className={labelClass}>{familyLinksCopy.locationsLabel}</p>
          <ul className={listClass}>
            {locations.map((l) => item("location", l.slug, l.name))}
          </ul>
        </>
      )}
      {guides && guides.length > 0 && (
        <>
          <p className={labelClass}>{familyLinksCopy.guidesLabel}</p>
          <ul className={listClass}>
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={guidePath(g.slug)} className={linkCardClass}>
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </nav>
  );
}
