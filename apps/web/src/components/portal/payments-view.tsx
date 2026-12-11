"use client";

import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  FileText,
} from "lucide-react";
import type { PortalPaymentItem, PortalProject } from "@/lib/portal/types";
import { InvoiceModal } from "./invoice-modal";

export interface PaymentScheduleItem {
  id: string;
  project_id: string;
  project_title: string;
  title: string;
  description: string | null;
  amount_due: number;
  currency: string;
  status: "pending" | "paid" | "overdue" | "cancelled";
  due_on: string | null;
  paid_at: string | null;
}

export interface PaymentReceipt {
  id: string;
  payment_item_id: string;
  amount_paid: number;
  currency: string;
  paid_at: string;
  method: string | null;
  reference: string | null;
}

export interface CurrencyTotal {
  currency: string;
  scheduled: number;
  received: number;
  outstanding: number;
}

interface PaymentsViewProps {
  locale: string;
  items: PaymentScheduleItem[];
  totals: CurrencyTotal[];
  receiptsByItem: Record<string, PaymentReceipt[]>;
  labels: {
    back: string;
    title: string;
    description: string;
    scheduled: string;
    received: string;
    outstanding: string;
    project: string;
    amountDue: string;
    amountReceived: string;
    dueDate: string;
    notSet: string;
    receipts: string;
    invoice: string;
    downloadInvoice: string;
    emptyTitle: string;
    emptyDescription: string;
    statuses: Record<string, string>;
  };
}

function formatMoney(amount: number, currency: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function PaymentsView({
  locale,
  items,
  totals,
  receiptsByItem,
  labels,
}: PaymentsViewProps) {
  const isBn = locale === "bn";
  const [selectedInvoice, setSelectedInvoice] = useState<{
    payment: PortalPaymentItem;
    project: PortalProject;
  } | null>(null);

  const dateFormatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  function handleOpenInvoice(item: PaymentScheduleItem) {
    const isBdt = item.currency === "BDT";
    const amountNum = Number(item.amount_due);
    const amountUsd = isBdt ? Math.round(amountNum / 120) : amountNum;
    const amountBdt = isBdt ? amountNum : Math.round(amountNum * 120);

    const paymentItem: PortalPaymentItem = {
      id: item.id,
      title: item.title,
      amountUsd,
      amountBdt,
      status: item.status === "paid" ? "paid" : item.status === "pending" ? "due" : "upcoming",
      dueDate: item.due_on ?? "",
      paidAt: item.paid_at ?? undefined,
      invoiceNumber: `INV-${item.id.slice(0, 8).toUpperCase()}`,
      invoiceDownloadUrl: `/api/invoices/${item.id}`,
    };

    const mockProject: PortalProject = {
      id: item.project_id,
      title: item.project_title,
      clientName: "Client",
      companyName: "Client Organization",
      description: "",
      status: "active",
      currentStage: item.title,
      startDate: "",
      targetCompletionDate: item.due_on ?? "",
      budgetUsd: amountUsd,
      budgetBdt: amountBdt,
      milestones: [],
      activity: [],
      payments: [paymentItem],
    };

    setSelectedInvoice({ payment: paymentItem, project: mockProject });
  }

  return (
    <div className="space-y-6 rounded-[1.75rem] bg-[#f1f5f7] p-4 text-slate-900 sm:p-7">
      {/* Header */}
      <div className="space-y-4 rounded-3xl bg-[#122e36] p-6 text-white sm:p-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {labels.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            {labels.description}
          </p>
        </div>
      </div>

      {/* Totals Summary Cards */}
      <div className="grid gap-4">
        {totals.map((t) => (
          <div
            key={t.currency}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-white p-5 text-slate-900 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.currency} {isBn ? "মুদ্রা" : "Summary"}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4f1] text-[#17645b]">
                <CreditCard className="h-4 w-4" />
              </span>
            </div>

            <div className="grid gap-4 text-xs sm:grid-cols-3">
              <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                <span className="text-slate-500">{labels.scheduled}</span>
                <strong className="block break-words text-xl font-semibold tabular-nums text-slate-900">
                  {formatMoney(t.scheduled, t.currency, locale)}
                </strong>
              </div>
              <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                <span className="text-slate-500">{labels.received}</span>
                <strong className="block break-words text-xl font-semibold tabular-nums text-[#17645b]">
                  {formatMoney(t.received, t.currency, locale)}
                </strong>
              </div>
              <div className="space-y-2 rounded-xl bg-[#eaf4f1] p-4">
                <span className="font-semibold text-slate-900">{labels.outstanding}</span>
                <strong className="block break-words text-xl font-semibold tabular-nums text-[#17645b]">
                  {formatMoney(t.outstanding, t.currency, locale)}
                </strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Payment Items List */}
      {items.length > 0 ? (
        <div className="space-y-4">
          {items.map((item) => {
            const receipts = receiptsByItem[item.id] ?? [];
            const received = receipts.reduce(
              (sum, payment) => sum + Number(payment.amount_paid),
              0,
            );
            const isPaid = item.status === "paid";

            return (
              <article
                key={item.id}
                className="space-y-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition-colors hover:border-teal-300 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#17645b]">
                      {item.project_title}
                    </span>
                    <h2 className="mt-1 text-base font-bold tracking-tight text-slate-900">
                      {item.title}
                    </h2>
                    {item.description && (
                      <p className="mt-1 text-xs text-slate-500 max-w-2xl leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                        isPaid
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : item.status === "overdue"
                          ? "bg-orange-50 text-orange-800"
                          : item.status === "cancelled"
                          ? "bg-slate-100 text-slate-500"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      {labels.statuses[item.status] ?? item.status}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleOpenInvoice(item)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-teal-200 bg-[#eaf4f1] px-4 text-xs font-semibold text-[#17645b] shadow-sm transition-colors hover:bg-[#17645b] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#17645b]" />
                      <span>{labels.invoice}</span>
                    </button>

                    <a
                      href={`/api/invoices/${item.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-[#17645b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                      title={labels.downloadInvoice}
                      aria-label={labels.downloadInvoice}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-[#f5f8f9] p-3.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {labels.amountDue}
                    </span>
                    <strong className="mt-1 block font-mono text-sm tabular-nums text-slate-900">
                      {formatMoney(Number(item.amount_due), item.currency, locale)}
                    </strong>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#f5f8f9] p-3.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {labels.amountReceived}
                    </span>
                    <strong
                      className={`mt-1 block font-mono text-sm ${
                        received > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-500"
                      }`}
                    >
                      {formatMoney(received, item.currency, locale)}
                    </strong>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#f5f8f9] p-3.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {labels.dueDate}
                    </span>
                    <strong className="mt-1 flex items-center gap-1.5 text-sm text-slate-900">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                      {item.due_on
                        ? dateFormatter.format(new Date(`${item.due_on}T00:00:00`))
                        : labels.notSet}
                    </strong>
                  </div>
                </div>

                {receipts.length > 0 && (
                  <div className="border-t pt-4">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{labels.receipts}</span>
                    </h3>
                    <div className="space-y-2">
                      {receipts.map((rec) => (
                        <div
                          key={rec.id}
                          className="flex flex-col gap-1 rounded-xl border bg-slate-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="flex items-center gap-1.5 text-slate-500">
                            <Clock3 className="h-3.5 w-3.5" />
                            {dateFormatter.format(new Date(rec.paid_at))}
                            {rec.reference ? ` · Ref: ${rec.reference}` : ""}
                            {rec.method ? ` (${rec.method})` : ""}
                          </span>
                          <strong className="font-mono text-slate-900 font-semibold">
                            {formatMoney(Number(rec.amount_paid), rec.currency, locale)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-white p-10 text-center sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf4f1] text-[#17645b]">
            <CreditCard className="h-6 w-6" />
          </span>
          <h2 className="text-base font-bold text-slate-900">
            {labels.emptyTitle}
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {labels.emptyDescription}
          </p>
        </div>
      )}

      {selectedInvoice && (
        <InvoiceModal
          payment={selectedInvoice.payment}
          project={selectedInvoice.project}
          locale={locale}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
}
