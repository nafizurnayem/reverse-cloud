"use client";

import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useContactProgress } from "./contact-progress";

type StepState = "active" | "done" | "waiting";

// The three things that happen to an enquiry. The first step follows the form
// as it is filled in; once sent, it is ticked off and the next one lights up.
export function ContactJourney() {
  const t = useTranslations("Contact");
  const { project, reach, sent } = useContactProgress();
  const ready = Number(project) + Number(reach);

  const steps: { title: string; text: string; state: StepState; fill: number }[] = [
    { title: t("journey.sendTitle"), text: t("journey.sendText"), state: sent ? "done" : "active", fill: sent ? 1 : ready / 2 },
    { title: t("journey.readTitle"), text: t("journey.readText"), state: sent ? "active" : "waiting", fill: 0 },
    { title: t("journey.replyTitle"), text: t("journey.replyText"), state: "waiting", fill: 0 },
  ];

  return (
    <div className="contact-journey">
      <h2>{t("expectationTitle")}</h2>
      <ol>
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="contact-step"
            data-state={step.state}
            style={{ "--fill": step.fill } as CSSProperties}
            aria-current={step.state === "active" ? "step" : undefined}
          >
            <span className="contact-step-marker" aria-hidden="true">
              {step.state === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
            </span>
            <div className="contact-step-copy">
              <strong>{step.title}</strong>
              <span>{step.text}</span>
              {index === 0 && !sent && (
                <ul className="contact-step-checks">
                  <li data-done={project}>
                    <span aria-hidden="true"><Check className="h-3 w-3" strokeWidth={3.5} /></span>
                    {t("journey.checkProject")}
                  </li>
                  <li data-done={reach}>
                    <span aria-hidden="true"><Check className="h-3 w-3" strokeWidth={3.5} /></span>
                    {t("journey.checkReach")}
                  </li>
                </ul>
              )}
            </div>
            <span className="contact-step-line" aria-hidden="true"><span /></span>
          </li>
        ))}
      </ol>
    </div>
  );
}
