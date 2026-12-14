import { Fragment } from "react";

/**
 * A string that carries opening hours ("ראשון–חמישי 08:00–18:00"), with each day range and each time
 * range kept on one line — a line may break BETWEEN ranges, never after the en dash inside one
 * ("08:00–" / "18:00"). Not one character of the text changes: the ranges are wrapped in
 * `whitespace-nowrap` spans, nothing is inserted. A span carries no `dir`, so the bidi order of
 * the line is exactly what the bare string gave.
 *
 * Pure and stateless: usable from a server or a client component. Text with no hours range comes
 * back as the same string.
 */

/** A day (or day range) of Hebrew letters, one space, then HH:MM–HH:MM. */
const RANGE = /([\u0590-\u05FF]+(?:–[\u0590-\u05FF]+)?)( )(\d{2}:\d{2}–\d{2}:\d{2})/g;

const NOWRAP = "whitespace-nowrap";

export function HoursText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(RANGE)) {
    const [whole, days, space, times] = match;
    if (days === undefined || space === undefined || times === undefined) continue;
    const at = match.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    parts.push(
      <Fragment key={at}>
        <span className={NOWRAP}>{days}</span>
        {space}
        <span className={NOWRAP}>{times}</span>
      </Fragment>,
    );
    last = at + whole.length;
  }
  if (parts.length === 0) return <>{text}</>;
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
