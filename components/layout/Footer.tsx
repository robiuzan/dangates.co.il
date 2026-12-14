import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig, telHref, services, locations } from "@/lib/site-config";
import {
  crumbLabels,
  footerCopy,
  imagesNote,
  footerTransparencyLink,
  guidesNavItem,
  serviceAreaLine,
} from "@/lib/content";
import { hasGuides } from "@/lib/guides";
import { hasApprovedRenderings } from "@/lib/images";
import { Container } from "@/components/ui/Container";
import { HoursText } from "@/components/ui/HoursText";
import { cn } from "@/lib/utils";

// The note is one sentence with its link label inside it; splitting around the label keeps it one
// text for the gate, which compares the built line to content/images/notice.json verbatim.
const noteLinkAt = imagesNote.footer.indexOf(imagesNote.footerLinkLabel);
if (noteLinkAt < 0)
  throw new Error("notice.json: `footer` must contain `footerLinkLabel`");

/** Service and location links: a 44px row on a phone, back to a compact list from `lg`. */
const areaLinkClass =
  "flex min-h-11 items-center text-ink-soft underline-offset-4 hover:text-secondary-900 hover:underline lg:min-h-0";

/** Plain footer links (quick-links column). */
const footLinkClass =
  "text-ink-soft underline-offset-4 hover:text-secondary-900 hover:underline";
/** Quick-links column rows: a 44px target on a phone, compact from `lg` (as the service/area rows). */
const footRowClass = cn(footLinkClass, "flex min-h-11 items-center lg:min-h-0");

export function Footer() {
  // Derived at build time — a static export never re-renders, so this is fixed until the
  // next build, which is exactly the cadence a copyright year needs.
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-[3px] border-primary bg-paper-2 text-ink-soft">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand + contact */}
        <div>
          <p className="font-heading text-2xl font-bold text-secondary-900">
            {siteConfig.name}
          </p>
          <p className="mt-3 text-sm text-ink-mute">{siteConfig.tagline}</p>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary-700" aria-hidden />
              <a
                href={telHref}
                data-cta="footer-call"
                className={cn(
                  footLinkClass,
                  "inline-flex min-h-11 items-center lg:min-h-0",
                )}
                dir="ltr"
              >
                {siteConfig.phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary-700" aria-hidden />
              <a
                href={`mailto:${siteConfig.email}`}
                data-cta="footer-email"
                className={cn(
                  footLinkClass,
                  "inline-flex min-h-11 items-center lg:min-h-0",
                )}
                dir="ltr"
              >
                {siteConfig.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary-700" aria-hidden />
              <span>{serviceAreaLine}</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 text-primary-700" aria-hidden />
              <span>
                <HoursText text={siteConfig.hours.weekday} />
                <br />
                <HoursText text={siteConfig.hours.friday} />
              </span>
            </li>
          </ul>
        </div>

        {/* Services */}
        <nav aria-label={footerCopy.servicesNavLabel}>
          <p className="font-semibold text-secondary-900">{footerCopy.servicesHeading}</p>
          <ul className="mt-4 space-y-1 text-sm lg:space-y-2">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className={areaLinkClass}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Areas */}
        <nav aria-label={footerCopy.areasNavLabel}>
          <p className="font-semibold text-secondary-900">{footerCopy.areasHeading}</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm lg:gap-y-2">
            {locations.map((c) => (
              <li key={c.slug}>
                <Link href={`/locations/${c.slug}`} className={areaLinkClass}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Quick links + legal */}
        <nav aria-label="קישורים">
          <p className="font-semibold text-secondary-900">קישורים</p>
          <ul className="mt-4 text-sm lg:space-y-2">
            <li>
              <Link href="/שירותים" className={footRowClass}>
                השירותים שלנו
              </Link>
            </li>
            <li>
              <Link href="/איזורי-שירות" className={footRowClass}>
                אזורי שירות
              </Link>
            </li>
            <li>
              <Link href="/גלריה/" className={footRowClass}>
                {crumbLabels.gallery}
              </Link>
            </li>
            <li>
              <Link href="/מחירון" className={footRowClass}>
                מחירון
              </Link>
            </li>
            {hasGuides && (
              <li>
                <Link href={guidesNavItem.href} className={footRowClass}>
                  {guidesNavItem.label}
                </Link>
              </li>
            )}
            <li>
              <Link href="/blog" className={footRowClass}>
                בלוג
              </Link>
            </li>
            <li>
              <Link href="/אודות" className={footRowClass}>
                אודות
              </Link>
            </li>
            <li>
              <Link href="/צור-קשר" className={footRowClass}>
                צור קשר
              </Link>
            </li>
            <li>
              <Link href={footerTransparencyLink.href} className={footRowClass}>
                {footerTransparencyLink.label}
              </Link>
            </li>
            <li>
              <Link href="/מדיניות-פרטיות" className={footRowClass}>
                מדיניות פרטיות
              </Link>
            </li>
            <li>
              <Link href="/הצהרת-נגישות" className={footRowClass}>
                הצהרת נגישות
              </Link>
            </li>
          </ul>
        </nav>
      </Container>

      <div className="border-t border-hairline">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-mute sm:flex-row">
          <p>
            © {year} {siteConfig.name}. כל הזכויות שמורות.
          </p>
          <p>{footerCopy.tagline}</p>
        </Container>
        {hasApprovedRenderings() && (
          <Container className="pb-5 text-center text-xs text-ink-mute">
            <p data-images-notice="footer">
              {imagesNote.footer.slice(0, noteLinkAt)}
              <Link href="/גלריה/" className="underline hover:text-secondary-900">
                {imagesNote.footerLinkLabel}
              </Link>
              {imagesNote.footer.slice(noteLinkAt + imagesNote.footerLinkLabel.length)}
            </p>
          </Container>
        )}
      </div>
    </footer>
  );
}
