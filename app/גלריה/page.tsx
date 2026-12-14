import type { Metadata } from "next";
import Link from "next/link";
import notice from "@/content/images/notice.json";
import { galleryRoute } from "@/scripts/images/lib/images.config.mjs";
import { crumbLabels } from "@/lib/content";
import { ogBase, routeUrl } from "@/lib/seo";
import { eagerIdOf, imagesFor, pageLinkFor } from "@/lib/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Figure } from "@/components/images/Figure";
import { FinalCta } from "@/components/marketing/FinalCta";

/** Bare subject: the root layout's title template appends the brand. */
const TITLE = "גלריה — כך נראית עבודה על שער חשמלי";

const galleryUrl = routeUrl("גלריה");

export const metadata: Metadata = {
  alternates: { canonical: galleryUrl },
  title: TITLE,
  description: notice.galleryDescription,
  openGraph: {
    ...ogBase,
    url: galleryUrl,
    title: TITLE,
    description: notice.galleryDescription,
  },
};

/**
 * The home of the site-wide image disclosure. Each tile links to the page it illustrates. The texts
 * come from content/images/notice.json, which the gate compares verbatim. No ImageObject on purpose:
 * renderings are never evidence, so nothing here reaches the structured data (the images gate fails
 * the build if it ever does). The BreadcrumbList comes from `crumbs` (this site's PageHeader has no
 * `currentPath`).
 */
export default function GalleryPage() {
  const tiles = imagesFor(galleryRoute, "generated");
  // Tile 1 is the page's one eager image — the first tile that renders (design-system §7.4).
  const eagerId = eagerIdOf(tiles);

  return (
    <>
      <PageHeader
        title={TITLE}
        crumbs={[
          { label: crumbLabels.home, href: "/" },
          { label: crumbLabels.gallery, href: galleryUrl },
        ]}
      />
      <Section tone="paper">
        <p className="type-body max-w-2xl text-ink-soft">{notice.galleryIntro}</p>

        {/* The disclosure — verbatim from content/images/notice.json (the gate compares it). */}
        <p
          data-images-notice="gallery"
          className="type-caption mt-6 max-w-2xl text-ink-mute"
        >
          {notice.gallery}
        </p>

        {tiles.length > 0 && (
          <>
            <h2 className="type-h2 mt-14 font-heading text-secondary-900">
              {notice.generatedTitle}
            </h2>
            {/* A tile with a derived thumbnail shows it and links the picture (only the picture) to
                the full file; a tile without one shows its full file and no link, since enlarging
                to the same bytes would be pointless. */}
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
              {tiles.map((image) => {
                const link = pageLinkFor(image);
                return (
                  <li key={image.id}>
                    <Figure
                      image={image}
                      variant="full"
                      priority={image.id === eagerId}
                      thumbnail={image.thumb !== undefined}
                      enlargeHref={image.thumb ? image.src : undefined}
                      captionExtra={
                        link ? (
                          <Link
                            href={link.href}
                            className="inline-flex min-h-11 items-center font-semibold text-secondary underline underline-offset-4 hover:text-primary focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                          >
                            {link.label}
                          </Link>
                        ) : undefined
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <p className="type-body mt-12 max-w-2xl text-ink-soft">{notice.galleryCta}</p>
      </Section>
      <FinalCta />
    </>
  );
}
