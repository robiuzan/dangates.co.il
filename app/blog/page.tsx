import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { posts } from "@/lib/posts";
import { manifest } from "@/lib/site-config";
import { ogBase, routeUrl } from "@/lib/seo";
import { blogIndexMetaDescription, crumbLabels } from "@/lib/content";
import { itemListJsonLd } from "@/lib/jsonld";
import { eagerIdOf, imageFor, thumbsFor, type PlacedImage } from "@/lib/images";
import { isPageWritten, pageContent } from "@/lib/page-content";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageContentBlock } from "@/components/marketing/ContentSections";
import { Section } from "@/components/ui/Section";
import { FinalCta } from "@/components/marketing/FinalCta";
import { Figure } from "@/components/images/Figure";
import { cardClass } from "@/components/images/ImageCard";

const blogUrl = routeUrl("blog");
const blogDescription = blogIndexMetaDescription;

export const metadata: Metadata = {
  alternates: { canonical: blogUrl },
  title: "בלוג",
  description: blogDescription,
  openGraph: { ...ogBase, url: blogUrl, title: "בלוג", description: blogDescription },
};

const DATE_FMT = new Intl.DateTimeFormat("he-IL", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export default function BlogIndexPage() {
  const content = pageContent.blogIndex;
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  // A card shows the derived thumbnail of its post's `main` when the manifest places one on this
  // route (`thumb` slot, CLAUDE.md §15); a post with no placement gets the text card. The first
  // card in grid order that shows a picture owns the page's single priority image (§7.4).
  const thumbs = thumbsFor("/blog/");
  const thumbOf = (slug: string): PlacedImage | undefined => {
    const mainId = imageFor(`/blog/${slug}/`, "main")?.id;
    return mainId ? thumbs.find((t) => t.id === mainId) : undefined;
  };
  const eagerId = eagerIdOf(sorted.map((p) => thumbOf(p.slug)));
  // The full array the grid renders, in the same order.
  const nodes = [
    itemListJsonLd(
      manifest,
      sorted.map((p) => ({ name: p.title, path: `/blog/${p.slug}/` })),
      { path: "/blog/", name: crumbLabels.blog, description: blogDescription },
    ),
  ];

  return (
    <>
      <PageHeader
        title="הבלוג של דן שערים חשמליים"
        // Once written, the answer block is the first paragraph in <main>, so the subtitle steps aside.
        subtitle={
          isPageWritten(content)
            ? undefined
            : "טיפים מקצועיים וחדשות מהתחום — כל מה שכדאי לדעת על תיקון, תחזוקה ובטיחות של שערים חשמליים."
        }
        nodes={nodes}
        crumbs={[
          { label: "בית", href: "/" },
          { label: "בלוג", href: "/blog/" },
        ]}
      />

      <PageContentBlock content={content} />

      <Section tone="paper">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((post) => {
            const thumb = thumbOf(post.slug);
            return (
              <article key={post.slug} className="h-full">
                {/* The same card as ImageCard (design-system §4.5, §6.7), written out here because
                    the date line is a <time> and the title an <h2>, which ImageCard has no prop for. */}
                <Link href={`/blog/${post.slug}`} className={cardClass}>
                  {thumb && (
                    <Figure
                      variant="card"
                      image={thumb}
                      caption={false}
                      priority={thumb.id === eagerId}
                    />
                  )}
                  <div className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
                    <time dateTime={post.date} className="type-caption text-ink-mute">
                      {DATE_FMT.format(new Date(post.date))}
                    </time>
                    <h2 className="type-h3 font-heading text-secondary-900">
                      {post.title}
                    </h2>
                    <p className="text-sm leading-[1.6] text-ink-soft">{post.excerpt}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-secondary group-hover:gap-2">
                      קראו עוד
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </Section>

      <FinalCta />
    </>
  );
}
