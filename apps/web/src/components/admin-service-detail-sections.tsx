"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ProcessStep } from "@/lib/service-detail-sections";

type Deliverable = { id: string; en: string; bn: string };
type Method = { id: string; titleEn: string; titleBn: string; descriptionEn: string; descriptionBn: string };

export function AdminServiceDetailSections({ locale, deliverablesEn, deliverablesBn, processEn, processBn }: {
  locale: string;
  deliverablesEn: string[];
  deliverablesBn: string[];
  processEn: ProcessStep[];
  processBn: ProcessStep[];
}) {
  const isBn = locale === "bn";
  const [deliverables, setDeliverables] = useState<Deliverable[]>(() => deliverablesEn.map((en, index) => ({ id: crypto.randomUUID(), en, bn: deliverablesBn[index] ?? "" })));
  const [methods, setMethods] = useState<Method[]>(() => processEn.map((step, index) => ({ id: crypto.randomUUID(), titleEn: step.title, titleBn: processBn[index]?.title ?? "", descriptionEn: step.description, descriptionBn: processBn[index]?.description ?? "" })));
  const addDeliverable = () => setDeliverables((items) => [...items, { id: crypto.randomUUID(), en: "", bn: "" }]);
  const addMethod = () => setMethods((items) => [...items, { id: crypto.randomUUID(), titleEn: "", titleBn: "", descriptionEn: "", descriptionBn: "" }]);

  return <div className="content-field content-field-wide space-y-8">
    <input type="hidden" name="service_details" value={JSON.stringify({ deliverables: deliverables.map(({ en, bn }) => ({ en, bn })), process: methods.map(({ titleEn, titleBn, descriptionEn, descriptionBn }) => ({ titleEn, titleBn, descriptionEn, descriptionBn })) })} />
    <section className="space-y-3" aria-labelledby="service-deliverables-heading">
      <div>
        <h3 id="service-deliverables-heading" className="text-lg font-semibold">{isBn ? "মূল ডেলিভারেবল ও স্পেসিফিকেশন" : "Key Deliverables & Specifications"}</h3>
        <p className="text-sm text-muted-foreground">{isBn ? "প্রতিটি ডেলিভারেবল আলাদা করে যোগ করুন।" : "Add each deliverable separately. Bengali text is optional."}</p>
      </div>
      {deliverables.map((item, index) => <div key={item.id} className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-3"><strong className="text-sm">{isBn ? "ডেলিভারেবল" : "Deliverable"} {index + 1}</strong><button type="button" onClick={() => setDeliverables((items) => items.filter((entry) => entry.id !== item.id))} className="content-secondary-button" aria-label={`${isBn ? "ডেলিভারেবল মুছুন" : "Remove deliverable"} ${index + 1}`}><Trash2 className="h-4 w-4" /></button></div>
        <label className="block text-sm">English<input className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" required maxLength={1000} value={item.en} onChange={(event) => setDeliverables((items) => items.map((entry) => entry.id === item.id ? { ...entry, en: event.target.value } : entry))} /></label>
        <label className="block text-sm">বাংলা<input className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" maxLength={1000} value={item.bn} onChange={(event) => setDeliverables((items) => items.map((entry) => entry.id === item.id ? { ...entry, bn: event.target.value } : entry))} /></label>
      </div>)}
      <button type="button" onClick={addDeliverable} className="content-secondary-button inline-flex items-center gap-2"><Plus className="h-4 w-4" />{isBn ? "ডেলিভারেবল যোগ করুন" : "Add deliverable"}</button>
    </section>
    <section className="space-y-3" aria-labelledby="service-methodology-heading">
      <div>
        <h3 id="service-methodology-heading" className="text-lg font-semibold">{isBn ? "বাস্তবায়ন পদ্ধতি" : "Execution Methodology"}</h3>
        <p className="text-sm text-muted-foreground">{isBn ? "প্রতিটি ধাপের শিরোনাম ও বিবরণ লিখুন।" : "Add a title and description for each step. The order here is the public order."}</p>
      </div>
      {methods.map((item, index) => <div key={item.id} className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-3"><strong className="text-sm">{isBn ? "ধাপ" : "Step"} {index + 1}</strong><button type="button" onClick={() => setMethods((items) => items.filter((entry) => entry.id !== item.id))} className="content-secondary-button" aria-label={`${isBn ? "ধাপ মুছুন" : "Remove step"} ${index + 1}`}><Trash2 className="h-4 w-4" /></button></div>
        <label className="block text-sm">{isBn ? "ইংরেজি শিরোনাম" : "English title"}<input className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" required maxLength={200} value={item.titleEn} onChange={(event) => setMethods((items) => items.map((entry) => entry.id === item.id ? { ...entry, titleEn: event.target.value } : entry))} /></label>
        <label className="block text-sm">{isBn ? "বাংলা শিরোনাম" : "Bengali title"}<input className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" maxLength={200} value={item.titleBn} onChange={(event) => setMethods((items) => items.map((entry) => entry.id === item.id ? { ...entry, titleBn: event.target.value } : entry))} /></label>
        <label className="block text-sm">{isBn ? "ইংরেজি বিবরণ" : "English description"}<textarea className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" required maxLength={2000} rows={3} value={item.descriptionEn} onChange={(event) => setMethods((items) => items.map((entry) => entry.id === item.id ? { ...entry, descriptionEn: event.target.value } : entry))} /></label>
        <label className="block text-sm">{isBn ? "বাংলা বিবরণ" : "Bengali description"}<textarea className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" maxLength={2000} rows={3} value={item.descriptionBn} onChange={(event) => setMethods((items) => items.map((entry) => entry.id === item.id ? { ...entry, descriptionBn: event.target.value } : entry))} /></label>
      </div>)}
      <button type="button" onClick={addMethod} className="content-secondary-button inline-flex items-center gap-2"><Plus className="h-4 w-4" />{isBn ? "ধাপ যোগ করুন" : "Add step"}</button>
    </section>
  </div>;
}
