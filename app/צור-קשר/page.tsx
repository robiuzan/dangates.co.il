import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { manifest, siteConfig, telHref, whatsappHref } from "@/lib/site-config";
import { ogBase, routeUrl } from "@/lib/seo";
import { businessNode, pageNode } from "@/lib/jsonld";
import {
  crumbLabels,
  contactMetaDescription,
  contactHeroTitle,
  contactHeroSubtitle,
  contactPageCopy,
  contactTransparencyCopy,
  defaultWhatsappMessage,
  leadFormHeading,
  serviceAreaLine,
} from "@/lib/content";
import { eagerIdOf, imageFor } from "@/lib/images";
import { isPageWritten, pageContent } from "@/lib/page-content";
import { PageHeader } from "@/components/layout/PageHeader";
import { AnswerBlock, ContentSections } from "@/components/marketing/ContentSections";
import { Section } from "@/components/ui/Section";
import { HoursText } from "@/components/ui/HoursText";
import { LeadForm } from "@/components/forms/LeadForm";
import { Figure } from "@/components/images/Figure";

const contactUrl = routeUrl("צור-קשר");

export const metadata: Metadata = {
  alternates: { canonical: contactUrl },
  title: contactHeroTitle,
  description: contactMetaDescription,
  openGraph: {
    ...ogBase,
    url: contactUrl,
    title: contactHeroTitle,
    description: contactMetaDescription,
  },
};

// ContactPage `mainEntity` → the business, so the business node rides along.
const nodes = [
  businessNode(manifest),
  pageNode(manifest, "ContactPage", {
    path: "/צור-קשר/",
    name: contactHeroTitle,
    business: "mainEntity",
  }),
];

export default function ContactPage() {
  const content = pageContent.contact;
  // `main` leads the details column; `work` is a reuse of a service image, under the details.
  // Neither carries a caption here (the page's own words are the contact details).
  const route = "/צור-קשר/";
  const main = imageFor(route, "main");
  const work = imageFor(route, "work");
  const eagerId = eagerIdOf(main, work);
  return (
    <>
      <PageHeader
        title={contactHeroTitle}
        // Once written, the answer block is the first paragraph in <main>, so the subtitle steps aside.
        subtitle={isPageWritten(content) ? undefined : contactHeroSubtitle}
        nodes={nodes}
        crumbs={[
          { label: crumbLabels.home, href: "/" },
          { label: crumbLabels.contact, href: "/צור-קשר/" },
        ]}
      />

      <Section tone="paper">
        {isPageWritten(content) && (
          <div className="mx-auto mb-12 max-w-3xl">
            <AnswerBlock heading={content.answerHeading} answer={content.answer} />
            <ContentSections sections={content.sections} />
          </div>
        )}

        {/* Three grid children: details, form, work. From lg the form spans both rows in the second
            column and `work` sits under the details; on a phone the order is details, form, work,
            so the lead form is not pushed below a picture. */}
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          {/* Details */}
          <div className="lg:col-start-1 lg:row-start-1">
            {main && (
              <Figure
                image={main}
                variant="full"
                priority={main.id === eagerId}
                caption={false}
                className="mb-6"
              />
            )}
            <h2 className="type-h3 font-heading text-secondary-900">
              {contactPageCopy.detailsHeading}
            </h2>
            <ul className="mt-5 space-y-4 text-ink-soft">
              <li className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-white text-primary-700">
                  <Phone className="h-5 w-5" aria-hidden />
                </span>
                <a
                  href={telHref}
                  data-cta="contact-call"
                  className="inline-flex min-h-11 items-center font-medium hover:text-primary"
                  dir="ltr"
                >
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-white text-primary-700">
                  <MessageCircle className="h-5 w-5" aria-hidden />
                </span>
                <a
                  href={whatsappHref(defaultWhatsappMessage)}
                  data-cta="contact-whatsapp"
                  className="inline-flex min-h-11 items-center font-medium hover:text-primary"
                >
                  {contactPageCopy.whatsappLabel}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-white text-primary-700">
                  <Mail className="h-5 w-5" aria-hidden />
                </span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  data-cta="contact-email"
                  className="inline-flex min-h-11 items-center font-medium hover:text-primary"
                  dir="ltr"
                >
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-white text-primary-700">
                  <MapPin className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  {contactPageCopy.areaLine}
                  <br />
                  <span className="text-sm text-ink-mute">{serviceAreaLine}</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-white text-primary-700">
                  <Clock className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <HoursText text={siteConfig.hours.weekday} />
                  <br />
                  <HoursText text={siteConfig.hours.friday} />
                  <br />
                  <span className="text-sm text-primary-700">
                    {contactPageCopy.emergencyLine}
                  </span>
                </span>
              </li>
            </ul>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-hairline bg-white p-6 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <h2 className="type-h3 font-heading text-secondary-900">{leadFormHeading}</h2>
            <p className="mt-1 text-sm text-ink-mute">{contactPageCopy.formSubtitle}</p>
            <div className="mt-5">
              <LeadForm placement="contact" />
            </div>
          </div>

          {work && (
            <Figure
              image={work}
              variant="aside"
              side="end"
              priority={work.id === eagerId}
              caption={false}
              className="lg:col-start-1 lg:row-start-2"
            />
          )}
        </div>
      </Section>

      {/* The transparency surface (backlog N15): complaints, cancellation and invoice questions
          through the channels that already exist. The footer links here by id. */}
      <Section id={contactTransparencyCopy.id} tone="paper-2">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="type-h3 font-heading text-secondary-900">
              {contactTransparencyCopy.heading}
            </h2>
            <p className="mt-3 leading-relaxed text-ink-soft">
              {contactTransparencyCopy.intro}
            </p>
            <ul className="mt-5 space-y-4">
              {contactTransparencyCopy.topics.map((topic) => (
                <li key={topic.title}>
                  <h3 className="font-semibold text-secondary-900">{topic.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-mute">
                    {topic.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-hairline bg-white p-6 sm:p-8">
            <p className="font-semibold text-secondary-900">
              {contactTransparencyCopy.channelsLead}
            </p>
            <ul className="mt-4 space-y-3 text-ink-soft">
              <li className="flex flex-wrap items-center gap-x-3">
                <span className="text-sm text-ink-mute">
                  {contactTransparencyCopy.phoneLabel}
                </span>
                <a
                  href={telHref}
                  data-cta="complaints-call"
                  className="inline-flex min-h-11 items-center font-medium hover:text-primary"
                  dir="ltr"
                >
                  {siteConfig.phone}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref(contactTransparencyCopy.whatsappMessage)}
                  data-cta="complaints-whatsapp"
                  className="inline-flex min-h-11 items-center font-medium hover:text-primary"
                >
                  {contactTransparencyCopy.whatsappLabel}
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-x-3">
                <span className="text-sm text-ink-mute">
                  {contactTransparencyCopy.emailLabel}
                </span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  data-cta="complaints-email"
                  className="inline-flex min-h-11 items-center font-medium hover:text-primary"
                  dir="ltr"
                >
                  {siteConfig.email}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-ink-mute">
              <HoursText text={contactTransparencyCopy.hoursLine} />
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
