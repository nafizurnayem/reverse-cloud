"use client";

import Script from "next/script";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown, Loader2, Send } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { resetContactProgress, updateContactProgress } from "@/components/contact/contact-progress";

type Service = { id: string; name: string };
type ServiceGroup = { label: string; services: Service[] };

declare global {
  interface Window {
    turnstile?: { reset: () => void };
  }
}

type ContactFormProps = {
  serviceGroups: ServiceGroup[];
  siteKey: string;
  selectedServiceId?: string;
  initialName?: string;
  initialEmail?: string;
  proposalMode?: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Tells the steps beside the form which parts are filled in.
function reportProgress(form: HTMLFormElement) {
  const values = new FormData(form);
  const text = (key: string) => String(values.get(key) ?? "").trim();
  updateContactProgress({
    project: text("message").length >= 10,
    reach: text("name").length > 0 && (EMAIL_PATTERN.test(text("email")) || text("phone").replace(/\D/g, "").length >= 6),
  });
}

export function ContactForm({
  serviceGroups,
  siteKey,
  selectedServiceId = "",
  initialName = "",
  initialEmail = "",
  proposalMode = false,
}: ContactFormProps) {
  const locale = useLocale() === "bn" ? "bn" : "en";
  const t = useTranslations("Contact");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorCode, setErrorCode] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const serviceRequired = proposalMode && serviceGroups.length > 0;

  useEffect(() => {
    if (formRef.current) reportProgress(formRef.current);
    return () => resetContactProgress();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setState("sending");
    setErrorCode("");
    const query = new URLSearchParams(window.location.search);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          phone: values.get("phone"),
          company: values.get("company"),
          country: values.get("country"),
          serviceId: values.get("service_id"),
          message: proposalMode ? `Proposal request: ${values.get("message") ?? ""}` : values.get("message"),
          consent: values.get("consent") === "on",
          website: values.get("website"),
          turnstileToken: values.get("cf-turnstile-response"),
          locale,
          utm: Object.fromEntries(
            ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
              .map((key) => [key, query.get(key) ?? ""]),
          ),
        }),
      });
      const result = await response.json() as { ok?: boolean; code?: string };
      if (!response.ok || !result.ok) {
        setErrorCode(result.code ?? "save_failed");
        setState("error");
        window.turnstile?.reset();
        return;
      }
      form.reset();
      window.turnstile?.reset();
      setState("sent");
      updateContactProgress({ sent: true });
      // Move focus to the confirmation so it is read out and visible.
      requestAnimationFrame(() => sentRef.current?.focus());
    } catch {
      setErrorCode("network_error");
      setState("error");
      window.turnstile?.reset();
    }
  }

  function sendAnother() {
    setState("idle");
    if (formRef.current) {
      updateContactProgress({ sent: false });
      reportProgress(formRef.current);
    }
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("input, textarea")?.focus());
  }

  const optional = <em className="contact-optional">{t("optional")}</em>;

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />

      {state === "sent" && (
        <div className="contact-sent" ref={sentRef} tabIndex={-1} role="status">
          <svg className="contact-sent-check" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" />
            <path d="M15 27l7 7 15-16" />
          </svg>
          <h3>{t(proposalMode ? "proposalSentTitle" : "sentTitle")}</h3>
          <p>{t(proposalMode ? "proposalSuccess" : "success")}</p>
          <button type="button" className="contact-secondary" onClick={sendAnother}>{t("sendAnother")}</button>
        </div>
      )}

      {/* Kept mounted while the confirmation shows, so the security check can be reused. */}
      <form
        ref={formRef}
        className="contact-form"
        onSubmit={submit}
        onInput={(event) => reportProgress(event.currentTarget)}
        hidden={state === "sent"}
      >
        <div className="contact-group">
          <label className="contact-field">
            <span className="contact-group-title">{t("groups.service")}{!serviceRequired && optional}</span>
            <span className="contact-select">
              <select name="service_id" defaultValue={selectedServiceId} required={serviceRequired}>
                <option value="">{t(serviceRequired ? "chooseServiceRequired" : "notSure")}</option>
                {serviceGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="contact-select-icon h-4 w-4" aria-hidden="true" />
            </span>
          </label>
        </div>

        <div className="contact-group">
          <label className="contact-field">
            <span className="contact-group-title">{t(proposalMode ? "proposalMessage" : "groups.project")}</span>
            <textarea
              name="message"
              minLength={10}
              maxLength={4980}
              rows={6}
              required
              placeholder={t("fields.message")}
              aria-describedby="contact-message-hint"
            />
          </label>
          <p className="contact-hint" id="contact-message-hint">{t("messageHint")}</p>
        </div>

        <fieldset className="contact-group">
          <legend>{t("groups.reach")}</legend>
          <p className="contact-hint contact-hint-lead" id="contact-reach-hint">{t("contactHint")}</p>
          <div className="contact-fields">
            <label className="contact-field">
              <span>{t("fields.name")}</span>
              <input name="name" maxLength={120} required autoComplete="name" defaultValue={initialName} />
            </label>
            <label className="contact-field">
              <span>{t("fields.company")}{optional}</span>
              <input name="company" maxLength={120} autoComplete="organization" />
            </label>
            <label className="contact-field">
              <span>{t("fields.email")}</span>
              <input name="email" type="email" maxLength={320} autoComplete="email" defaultValue={initialEmail} placeholder="name@example.com" aria-describedby="contact-reach-hint" />
            </label>
            <label className="contact-field">
              <span>{t("fields.phone")}</span>
              <input name="phone" type="tel" maxLength={40} autoComplete="tel" aria-describedby="contact-reach-hint" />
            </label>
            <label className="contact-field contact-field-wide">
              <span>{t("fields.country")}{optional}</span>
              <input name="country" maxLength={80} autoComplete="country-name" />
            </label>
          </div>
        </fieldset>

        <label className="contact-honeypot" aria-hidden="true"><span>Website</span><input name="website" tabIndex={-1} autoComplete="off" /></label>

        <div className="contact-finish">
          <label className="contact-consent">
            <input name="consent" type="checkbox" required />
            <span>{t.rich("consent", {
              privacy: (chunks) => <Link href="/privacy">{chunks}</Link>,
              terms: (chunks) => <Link href="/terms">{chunks}</Link>,
            })}</span>
          </label>
          {siteKey
            ? <div className="contact-turnstile"><div className="cf-turnstile" data-sitekey={siteKey} data-action="contact" data-language={locale} data-size="normal" /></div>
            : <p className="contact-alert" role="alert">{t("errors.not_configured")}</p>}
          {state === "error" && <p className="contact-alert" role="alert">{t(`errors.${errorCode}`)}</p>}
          <button type="submit" className="contact-submit" disabled={state === "sending" || !siteKey}>
            {state === "sending"
              ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />{t("sending")}</>
              : <>{t(proposalMode ? "proposalSubmit" : "submit")}<Send className="contact-submit-icon h-4 w-4" aria-hidden="true" /></>}
          </button>
        </div>
      </form>
    </>
  );
}
