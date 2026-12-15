"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Check, MessageCircle, Phone, Send } from "lucide-react";
import { HoursText } from "@/components/ui/HoursText";
import {
  siteConfig,
  telHref,
  whatsappHref,
  services,
  locations,
} from "@/lib/site-config";
import {
  leadFormConsentCopy,
  leadFormErrorCopy,
  leadFormMessageCopy,
  leadFormSuccessCopy,
  leadFormValidationCopy,
  privacyPath,
  thanksPath,
} from "@/lib/content";
import { ISRAELI_PHONE_PATTERN, isIsraeliPhone } from "@/lib/phone";
import {
  TOKEN_WAIT_MS,
  TURNSTILE_SITE_KEY,
  newIdempotencyKey,
  postLead,
  waitForLeadAppStart,
  type LeadAppFields,
} from "@/lib/lead-app";
import { whenTurnstileReady } from "@/lib/turnstile";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { trackEvent } from "@ishub/site-kit/analytics";

/** Reasons `lead_error` reports (docs/event-taxonomy.md) — a delivery failure never carries PII. */
type LeadErrorReason = "network" | `http_${number}`;

/** Where the form sits — the `placement` dimension of every event it pushes. */
type LeadPlacement = "hero" | "contact" | "form";

type FieldName = "name" | "phone";
type FieldErrors = Partial<Record<FieldName, string>>;

/** The `site` dimension: the shared GTM container tells fleet sites apart by it. */
const SITE_ID = "dangates";

/** The city select's value for a town outside the published locations — `city: "other"` on lead_submit. */
const CITY_OTHER = "other";

/**
 * Push a form event. Every event carries `form`, `page` and `site`; callers add only the
 * non-PII dimensions (placement, service slug, city slug, reason). Never the name, phone or
 * message (golden rule 10).
 */
function track(event: string, params: Record<string, string> = {}) {
  trackEvent(event, {
    form: "lead",
    page: window.location.pathname,
    site: SITE_ID,
    ...params,
  });
}

/** A FormData entry as a string — `""` for a missing key or a File. */
function text(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

/** The message for an invalid field, or `null` when the value is fine. */
function validateField(field: FieldName, value: string): string | null {
  const v = value.trim();
  if (field === "name") return v ? null : leadFormValidationCopy.nameRequired;
  if (!v) return leadFormValidationCopy.phoneRequired;
  return isIsraeliPhone(v) ? null : leadFormValidationCopy.phoneInvalid;
}

function isFieldName(name: string): name is FieldName {
  return name === "name" || name === "phone";
}

/**
 * Primary lead/quote form (brief G1). Low-friction: name + phone required.
 *
 * Delivers via Web3Forms (https://api.web3forms.com/submit) so the lead is emailed to the
 * business inbox (contact.email) from any static host — no backend/PHP needed. The PUBLIC
 * access key comes from the manifest (siteConfig.formAccessKey), with a NEXT_PUBLIC_WEB3FORMS_KEY
 * env override for local dev. WhatsApp is offered as a one-tap alternative and, if delivery
 * fails, as a real link in the error block. Honeypot blocks bots.
 *
 * Validation is per field (backlog §8.1): `noValidate` stays so the messages are Hebrew, and each
 * invalid field carries aria-invalid + aria-describedby; focus moves to the first one on submit.
 * A confirmed send pushes `lead_submit`, then navigates to the /תודה/ route (§8.3).
 *
 * Every submit also posts the lead to the WebSquad lead app (lib/lead-app.ts), in parallel with
 * Web3Forms. The visitor sees success — and `lead_submit` fires — when EITHER post succeeds; the
 * failure block shows only when both fail. The lead-app post is guarded by a Cloudflare Turnstile
 * check that loads on the first touch of the form, and carries an idempotency key that stays the
 * same while the visitor retries the same submission. After the e-mail confirms, the visitor
 * waits only until the lead-app request has started (waitForLeadAppStart, at most TOKEN_WAIT_MS
 * from submit); the request is `keepalive`, so it finishes after the navigation.
 */
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_KEY =
  siteConfig.formAccessKey ?? process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

export function LeadForm({
  className,
  placement = "form",
}: {
  className?: string;
  placement?: LeadPlacement;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [fallbackWhatsapp, setFallbackWhatsapp] = useState<string | null>(null);
  const started = useRef(false);

  // ── WebSquad lead app: Turnstile token + idempotency key ──────────────────────────────────
  const turnstileHost = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const checkStarted = useRef(false);
  const token = useRef("");
  const tokenWaiters = useRef<Array<(t: string) => void>>([]);
  /** One key per submission: kept across retries of the same content, new for a changed one. */
  const attempt = useRef<{ key: string; signature: string } | null>(null);

  /** Load Turnstile and render the widget. Once per form, on its first touch. */
  function startCheck() {
    if (checkStarted.current) return;
    checkStarted.current = true;
    whenTurnstileReady(() => {
      const host = turnstileHost.current;
      if (!host || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(host, {
        sitekey: TURNSTILE_SITE_KEY,
        language: "he",
        theme: "light",
        size: "flexible",
        // Managed mode passes silently for most visitors; the box shows only when it must ask.
        appearance: "interaction-only",
        callback: (t: string) => {
          token.current = t;
          tokenWaiters.current.splice(0).forEach((resolve) => resolve(t));
        },
        "expired-callback": () => {
          token.current = "";
        },
        "error-callback": () => {
          token.current = "";
        },
      });
    });
  }

  /** The current token, or "" if none arrives within `ms`. */
  function waitForToken(ms: number): Promise<string> {
    if (token.current) return Promise.resolve(token.current);
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(""), ms);
      tokenWaiters.current.push((t) => {
        clearTimeout(timer);
        resolve(t);
      });
    });
  }

  /** A token works once: drop it and ask Turnstile for a fresh one (for a retry). */
  function resetCheck() {
    token.current = "";
    if (widgetId.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetId.current);
      } catch {
        /* the widget is already gone */
      }
    }
  }

  function removeCheck() {
    if (widgetId.current && window.turnstile) {
      try {
        window.turnstile.remove(widgetId.current);
      } catch {
        /* the widget is already gone */
      }
    }
    widgetId.current = null;
  }

  // Free the widget when the form goes away (a confirmed send replaces it with the success block).
  useEffect(() => removeCheck, []);
  useEffect(() => {
    if (status === "done") removeCheck();
  }, [status]);

  /**
   * The second post: wait for a token (≤ TOKEN_WAIT_MS from now), then send. Returns two promises:
   * `started` — `true` once the request has been sent, `false` if it never will be (no token);
   * `saved` — whether the lead app answered 2xx. Neither rejects, and `false` never blocks the lead.
   */
  function sendToLeadApp(
    fields: LeadAppFields,
    key: string,
    honeypot: string,
  ): { started: Promise<boolean>; saved: Promise<boolean> } {
    let markStarted: (didStart: boolean) => void = () => {};
    const started = new Promise<boolean>((resolve) => {
      markStarted = resolve;
    });
    const saved = (async () => {
      startCheck(); // autofill + Enter can submit with no focus event
      const turnstileToken = await waitForToken(TOKEN_WAIT_MS);
      if (!turnstileToken) {
        markStarted(false);
        return false;
      }
      token.current = "";
      try {
        // postLead calls fetch() synchronously, so the request is on its way once it returns.
        const post = postLead(fields, {
          idempotencyKey: key,
          turnstileToken,
          formId: `lead-form-${placement}`,
          honeypot,
        });
        markStarted(true);
        return await post;
      } finally {
        resetCheck();
      }
    })();
    return { started, saved };
  }

  /** `form_start`: once, on the first focus or input of a real field — never the honeypot. */
  function handleInteraction(e: React.SyntheticEvent<HTMLFormElement>) {
    const target = e.target;
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
      )
    )
      return;
    if (!target.name || target.name === "company") return;
    startCheck();
    if (!started.current) {
      started.current = true;
      track("form_start", { placement });
    }
  }

  /** Clear a field's error as soon as what is typed becomes valid. */
  function handleInput(e: React.FormEvent<HTMLFormElement>) {
    handleInteraction(e);
    const target = e.target;
    if (!(target instanceof HTMLInputElement) || !isFieldName(target.name)) return;
    const field = target.name;
    if (errors[field] && validateField(field, target.value) === null) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function buildWhatsapp(parts: {
    name: string;
    phone: string;
    service: string;
    city: string;
    message: string;
  }): string {
    const copy = leadFormMessageCopy;
    const body = [
      `${copy.greeting} ${parts.name}.`,
      parts.service ? `${copy.service} ${parts.service}.` : "",
      parts.city ? `${copy.city} ${parts.city}.` : "",
      parts.message,
      `${copy.phone} ${parts.phone}`,
    ]
      .filter(Boolean)
      .join("\n");
    return whatsappHref(body);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    if (text(data, "company").length) return; // honeypot
    track("form_submit_attempt", { placement });

    const name = text(data, "name").trim();
    const phone = text(data, "phone").trim();

    const found: FieldErrors = {};
    const nameError = validateField("name", name);
    const phoneError = validateField("phone", phone);
    if (nameError) found.name = nameError;
    if (phoneError) found.phone = phoneError;
    const firstInvalid: FieldName | null = found.name
      ? "name"
      : found.phone
        ? "phone"
        : null;
    if (firstInvalid) {
      // Render the aria-invalid / aria-describedby wiring BEFORE focusing, so the screen reader
      // announces the message together with the field.
      flushSync(() => setErrors(found));
      document.getElementById(`lf-${firstInvalid}`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    const submittedAt = Date.now();

    const service = services.find((s) => s.slug === text(data, "service"));
    // The city select carries a location slug, CITY_OTHER for a town outside the published set,
    // or "" when left blank. `cityName` goes to the email and WhatsApp; `cityValue` to the event.
    const cityRaw = text(data, "city");
    const isOtherCity = cityRaw === CITY_OTHER;
    const city = locations.find((l) => l.slug === cityRaw);
    const cityName = isOtherCity ? leadFormValidationCopy.cityOther : (city?.name ?? "");
    const cityValue = isOtherCity ? CITY_OTHER : (city?.slug ?? "");
    const message = text(data, "message");

    function reportDeliveryFailure(reason: LeadErrorReason) {
      setStatus("error");
      // A real link the visitor activates — it cannot be popup-blocked, and the click is what
      // pushes `whatsapp_click` (see the fallback button below).
      setFallbackWhatsapp(
        buildWhatsapp({
          name,
          phone,
          service: service?.name ?? "",
          city: cityName,
          message,
        }),
      );
      track("lead_error", { placement, reason });
    }

    // No Web3Forms key (local dev only): simulate so `next dev` works. Production builds always
    // ship a provisioned key, so an empty key in production is a misconfig — the e-mail path then
    // counts as failed and only the lead-app post can still save the lead.
    if (!WEB3FORMS_KEY && process.env.NODE_ENV !== "production") {
      await new Promise((r) => setTimeout(r, 600));
      setStatus("done");
      return;
    }

    // One idempotency key per submission: a retry of the same content reuses it, so the lead app
    // never stores it twice; changed content (or a new submission) gets a fresh key.
    const signature = [name, phone, service?.slug ?? "", cityRaw, message].join("\u0001");
    if (attempt.current?.signature !== signature) {
      attempt.current = { key: newIdempotencyKey(), signature };
    }
    const idempotencyKey = attempt.current.key;

    // Both posts start now and run in parallel. The e-mail path is never held up by the lead app.
    // Once it confirms, the visitor stays on "sending" until the lead-app request has STARTED
    // (`keepalive`: it finishes on its own after the page navigates, its response is not awaited),
    // and no longer than TOKEN_WAIT_MS from submit — the Turnstile check can still be pending
    // when the e-mail is already through. No token by then: the e-mail alone counts as success.
    const leadApp = sendToLeadApp(
      {
        name,
        phone,
        message,
        serviceName: service?.name ?? "",
        cityName,
      },
      idempotencyKey,
      text(data, "company"),
    );
    const mail = await sendToWeb3Forms({
      name,
      phone,
      service: service?.name ?? leadFormMessageCopy.notSpecified,
      city: cityName || leadFormMessageCopy.notSpecified,
      message: message || "—",
    });
    if (mail.ok) {
      await waitForLeadAppStart(leadApp.started, submittedAt);
    } else if (!(await leadApp.saved)) {
      reportDeliveryFailure(mail.reason);
      return;
    }

    // Past this point the lead IS delivered — by e-mail, by the lead app, or both. Success
    // handling stays OUTSIDE any try so that nothing here can report a delivered lead as a
    // failure — analytics must never share a failure path with lead delivery.
    attempt.current = null;
    setStatus("done");
    // GTM conversion hook: fires only on a CONFIRMED send (the dev simulation above does not),
    // and BEFORE the navigation, so the event is in the dataLayer when the page unloads.
    track("lead_submit", {
      service: service?.slug ?? "",
      city: cityValue,
      placement,
    });
    // Full page load: the /תודה/ page view is the countable conversion; the inline success
    // block below stays as the fallback if navigation is blocked.
    window.location.assign(encodeURI(thanksPath));
  }

  /** The Web3Forms post: the e-mail to the business inbox. Never throws. */
  async function sendToWeb3Forms(fields: {
    name: string;
    phone: string;
    service: string;
    city: string;
    message: string;
  }): Promise<{ ok: true } | { ok: false; reason: LeadErrorReason }> {
    if (!WEB3FORMS_KEY) return { ok: false, reason: "network" };
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `${leadFormMessageCopy.emailSubject} ${fields.name}`,
          from_name: siteConfig.name,
          ...fields,
          page: window.location.pathname,
        }),
      });
      const result: { success?: boolean } = await res.json();
      if (!res.ok || !result.success) return { ok: false, reason: `http_${res.status}` };
      return { ok: true };
    } catch {
      return { ok: false, reason: "network" };
    }
  }

  if (status === "done") {
    return (
      <div className={cn("rounded-xl bg-green-50 p-6 text-center", className)}>
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
          <Check className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-3 font-heading text-lg font-bold text-secondary-900">
          {leadFormSuccessCopy.heading}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          <HoursText text={leadFormSuccessCopy.body} />
        </p>
      </div>
    );
  }

  const fieldClass = (invalid: boolean) =>
    cn(
      "min-h-12 w-full rounded-lg border bg-white px-3 py-3 text-base text-secondary-900 placeholder:text-ink-mute focus:ring-2 focus:ring-offset-1 focus:outline-none",
      invalid
        ? "border-red-600 focus:border-red-600 focus:ring-red-600"
        : "border-ink-mute focus:border-secondary focus:ring-secondary",
    );

  return (
    <form
      onSubmit={handleSubmit}
      onFocus={handleInteraction}
      onInput={handleInput}
      className={cn("space-y-4", className)}
      aria-busy={status === "sending"}
      noValidate
    >
      <div>
        <label
          htmlFor="lf-name"
          className="mb-1 block text-sm font-medium text-secondary-900"
        >
          שם מלא
        </label>
        <input
          id="lf-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "lf-name-error" : undefined}
          className={fieldClass(Boolean(errors.name))}
          placeholder="ישראל ישראלי"
        />
        {errors.name && (
          <p id="lf-name-error" className="mt-1 text-sm font-medium text-red-700">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="lf-phone"
          className="mb-1 block text-sm font-medium text-secondary-900"
        >
          טלפון
        </label>
        <input
          id="lf-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          pattern={ISRAELI_PHONE_PATTERN}
          required
          dir="ltr"
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? "lf-phone-error" : undefined}
          className={cn(fieldClass(Boolean(errors.phone)), "text-end")}
          placeholder="050-0000000"
        />
        {errors.phone && (
          <p id="lf-phone-error" className="mt-1 text-sm font-medium text-red-700">
            {errors.phone}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="lf-service"
          className="mb-1 block text-sm font-medium text-secondary-900"
        >
          השירות שמעניין אתכם (אופציונלי)
        </label>
        <select
          id="lf-service"
          name="service"
          className={fieldClass(false)}
          defaultValue=""
        >
          <option value="">בחירת שירות…</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="lf-city"
          className="mb-1 block text-sm font-medium text-secondary-900"
        >
          {leadFormValidationCopy.citySelect}
        </label>
        <select id="lf-city" name="city" className={fieldClass(false)} defaultValue="">
          <option value="">{leadFormValidationCopy.cityPlaceholder}</option>
          {locations.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name}
            </option>
          ))}
          <option value={CITY_OTHER}>{leadFormValidationCopy.cityOther}</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="lf-message"
          className="mb-1 block text-sm font-medium text-secondary-900"
        >
          פרטים על הבעיה (אופציונלי)
        </label>
        <textarea
          id="lf-message"
          name="message"
          rows={3}
          className={fieldClass(false)}
          placeholder="לדוגמה: שער נגרר שלא נסגר עד הסוף / מנוע שלא מגיב…"
        />
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label htmlFor="lf-company">אל תמלאו שדה זה</label>
        <input
          id="lf-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Cloudflare Turnstile (managed): renders here on the first touch, visible only if it must ask. */}
      <div ref={turnstileHost} />

      <Button
        type="submit"
        data-cta="form-submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={status === "sending"}
      >
        <Send className="h-5 w-5" aria-hidden />
        {status === "sending"
          ? "שולח…"
          : status === "error"
            ? leadFormErrorCopy.retryLabel
            : "שליחה וקבלת הצעת מחיר"}
      </Button>

      {/* The consent notice (backlog §8.2) — a notice, not a checkbox; copy in lib/content.ts. */}
      <p className="text-center text-xs text-ink-mute">
        {leadFormConsentCopy.text} {leadFormConsentCopy.moreLead}{" "}
        <a href={privacyPath} className="font-semibold text-secondary underline">
          {leadFormConsentCopy.linkLabel}
        </a>
        .
      </p>

      <p className="text-center text-xs text-ink-mute">
        מעדיפים וואטסאפ?{" "}
        <a
          href={whatsappHref("היי, אני מעוניין/ת בהצעת מחיר לתיקון/התקנת שער חשמלי")}
          data-cta="form-whatsapp"
          className="inline-flex items-center gap-1 font-semibold text-whatsapp hover:underline"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden />
          שלחו לנו הודעה
        </a>
      </p>

      {status === "error" && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-semibold">{leadFormErrorCopy.heading}</p>
          <p>{leadFormErrorCopy.body}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              href={fallbackWhatsapp ?? whatsappHref()}
              data-cta="form-whatsapp"
              variant="whatsapp"
              size="lg"
              onClick={() =>
                track("whatsapp_click", { cta: "form-whatsapp", placement: "form" })
              }
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              {leadFormErrorCopy.whatsappLabel}
            </Button>
            <Button href={telHref} data-cta="form-call" variant="outline" size="lg">
              <Phone className="h-4 w-4" aria-hidden />
              <span dir="ltr">{leadFormErrorCopy.callLabel}</span>
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
