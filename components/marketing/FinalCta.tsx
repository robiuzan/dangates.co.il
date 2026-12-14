import { MessageCircle, Phone } from "lucide-react";
import { siteConfig, telHref, whatsappHref } from "@/lib/site-config";
import { finalCtaCopy, defaultWhatsappMessage } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { HoursText } from "@/components/ui/HoursText";

/**
 * The closing call to action on every page (design-system §5.12): an inset navy panel on a paper
 * section, gold call pill and a ghost WhatsApp. No picture — anything here would read as a
 * before/after next to the call. Centred on purpose.
 */
export function FinalCta() {
  return (
    <section className="bg-paper py-10 sm:py-16">
      <Container>
        <div className="rounded-2xl bg-secondary-900 px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="type-h2 font-heading text-white">{finalCtaCopy.title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-secondary-200">
            <HoursText text={finalCtaCopy.body} />
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              href={telHref}
              data-cta="finalcta-call"
              variant="accent"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Phone className="h-5 w-5" aria-hidden />
              {finalCtaCopy.callLabel} <span dir="ltr">{siteConfig.phone}</span>
            </Button>
            <Button
              href={whatsappHref(defaultWhatsappMessage)}
              data-cta="finalcta-whatsapp"
              variant="ghost"
              size="lg"
              className="w-full sm:w-auto"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              {finalCtaCopy.whatsappLabel}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
