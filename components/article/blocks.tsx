import { useId } from "react";
import { Info, MessageCircle, Phone, TriangleAlert } from "lucide-react";
import { services, telHref, whatsappHref, type ServiceSlug } from "@/lib/site-config";
import {
  guideQuoteWhatsappMessage,
  guideWhatsappMessage,
  guidesCopy,
} from "@/lib/content";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * The block-level pieces of a guide body (ADR 0003). All server components — nothing here needs
 * state, and a guide should ship as close to zero client JS as the site's other pages. Labels come
 * from `guidesCopy` in lib/content.ts; the block text arrives as props.
 *
 * RTL: horizontal spacing uses logical utilities only (`ps-*`, `border-s-*`, `text-start`).
 */

/**
 * The AEO unit. Question-form heading + a self-contained 40–60 word answer, sitting in the first
 * screenful so an assistant or a featured snippet can lift it whole (docs/content-standards.md §5).
 * Plain prose in the DOM — never behind a disclosure — so it is extractable at first paint.
 */
export function AnswerBlock({ q, a, id }: { q: string; a: string; id: string }) {
  return (
    <div className="mt-8 first:mt-0">
      <h2 id={id} className="type-h3 scroll-mt-24 font-heading text-secondary-900">
        {q}
      </h2>
      <p className="mt-3 border-s-2 border-primary bg-paper-2 py-4 ps-5 pe-4 text-lg leading-[1.7] text-secondary-900">
        {a}
      </p>
    </div>
  );
}

/**
 * The block that earns citations. The caption is a real `<caption>`, visible: it names what the
 * rows are and where they came from, which is what lets someone quote the table with attribution.
 * The first cell of each row is a row header. Wrapped in its own overflow container so a wide table
 * scrolls itself rather than the page.
 */
export function ArticleTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  const captionId = useId();
  return (
    <div
      role="region"
      aria-labelledby={captionId}
      // a scrolling region must be keyboard-reachable
      tabIndex={0}
      className="mt-6 overflow-x-auto rounded-xl border border-hairline bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    >
      <table className="w-full min-w-[30rem] text-start text-sm">
        <caption
          id={captionId}
          className="px-4 py-3 text-start text-sm font-semibold text-secondary-900"
        >
          {caption}
        </caption>
        <thead className="bg-paper-2 text-ink-soft">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 text-start font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                j === 0 ? (
                  <th
                    key={j}
                    scope="row"
                    className="px-4 py-3 text-start align-top font-medium text-secondary-900"
                  >
                    {cell}
                  </th>
                ) : (
                  <td key={j} className="px-4 py-3 align-top text-ink-soft">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** `warn` is the safety gate: the point past which the reader stops and calls. Colours are tokens. */
export function Callout({ tone, text }: { tone: "note" | "warn"; text: string }) {
  const isWarn = tone === "warn";
  const Icon = isWarn ? TriangleAlert : Info;
  return (
    <div
      role="note"
      className={cn(
        "mt-6 flex gap-3 rounded-xl border-s-2 p-4",
        isWarn
          ? "border-primary bg-primary-50 text-secondary-900"
          : "border-secondary bg-paper-2 text-ink-soft",
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 h-5 w-5 shrink-0",
          isWarn ? "text-primary-700" : "text-secondary",
        )}
        aria-hidden
      />
      <p className="text-sm leading-relaxed">{text}</p>
    </div>
  );
}

/**
 * The two in-guide conversion treatments.
 *
 * `quote` is the photo-or-video-to-WhatsApp bridge: a gate fault is visual, the reader cannot always
 * name it, and a picture is a ten-second action on a channel already open on their phone. `inline`
 * is the quieter end-of-section form. The cap (`familyCtaCap`, at most one `quote`) is enforced in
 * lib/guides.ts — a CTA earns its place by resolving the uncertainty the paragraph above just
 * created, not by appearing at a scroll depth. Buttons are `size="lg"`: tap-first on a phone.
 */
export function InlineCta({
  text,
  variant = "inline",
  service,
  guideTitle,
}: {
  text: string;
  variant?: "inline" | "quote";
  service?: ServiceSlug;
  guideTitle: string;
}) {
  const serviceName = service
    ? services.find((s) => s.slug === service)?.name
    : undefined;
  const isQuote = variant === "quote";
  const message = isQuote
    ? guideQuoteWhatsappMessage(serviceName)
    : guideWhatsappMessage(guideTitle, serviceName);

  return (
    <aside
      className={cn(
        "mt-8 rounded-2xl p-6",
        isQuote ? "bg-secondary-900 text-white" : "border border-hairline bg-paper-2",
      )}
    >
      <p
        className={cn(
          "font-heading text-base font-bold",
          isQuote ? "text-white" : "text-secondary-900",
        )}
      >
        {text}
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button
          href={whatsappHref(message)}
          data-cta={isQuote ? "articlequote-whatsapp" : "articleinline-whatsapp"}
          variant={isQuote ? "whatsapp" : "whatsappOutline"}
          size="lg"
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          {isQuote ? guidesCopy.quoteWhatsappLabel : guidesCopy.whatsappLabel}
        </Button>
        <Button
          href={telHref}
          data-cta={isQuote ? "articlequote-call" : "articleinline-call"}
          variant={isQuote ? "accent" : "outline"}
          size="lg"
        >
          <Phone className="h-5 w-5" aria-hidden />
          {guidesCopy.callLabel}
        </Button>
      </div>
    </aside>
  );
}
