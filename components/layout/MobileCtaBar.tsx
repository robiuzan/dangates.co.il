import { MessageCircle, Phone } from "lucide-react";
import { siteConfig, telHref, whatsappHref } from "@/lib/site-config";
import { defaultWhatsappMessage, mobileCtaCopy } from "@/lib/content";

/**
 * Sticky click-to-call + WhatsApp bar, mobile only (brief E4 conversion element).
 * A spacer is added in the layout so it never covers footer content.
 */
export function MobileCtaBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-hairline bg-paper lg:hidden">
      <a
        href={telHref}
        data-cta="sticky-call"
        className="flex items-center justify-center gap-2 bg-primary py-3.5 text-base leading-6 font-semibold text-primary-foreground"
      >
        <Phone className="h-5 w-5" aria-hidden />
        {mobileCtaCopy.callLabel}
      </a>
      <a
        href={whatsappHref(defaultWhatsappMessage)}
        data-cta="sticky-whatsapp"
        className="flex items-center justify-center gap-2 bg-whatsapp py-3.5 text-base leading-6 font-semibold text-whatsapp-foreground"
        aria-label={`${mobileCtaCopy.whatsappLabel} ${siteConfig.name}`}
      >
        <MessageCircle className="h-5 w-5" aria-hidden />
        {mobileCtaCopy.whatsappLabel}
      </a>
    </div>
  );
}
