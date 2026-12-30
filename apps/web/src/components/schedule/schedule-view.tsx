"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import Script from "next/script";
import { Check, ChevronDown, Clock, Globe, Loader2, RotateCw } from "lucide-react";
import type { ScheduleMeetingType, SchedulePrefill } from "@/lib/schedule-server";
import { scheduleDayRange, upcomingScheduleDays } from "@/lib/schedule-time";
import { Link } from "@/i18n/navigation";
import { bookingCountryCodes, normalizePhoneNumber } from "@/lib/phone";
import { resetScheduleSelection, updateScheduleSelection } from "./schedule-selection";

interface ScheduleViewProps {
  meetingTypes: ScheduleMeetingType[];
  prefill: SchedulePrefill;
  locale: string;
  siteKey: string;
}

interface SlotItem {
  start: string;
  end: string;
}

interface BookingConfirmedDetails {
  uid: string;
  startsAt: string;
  endsAt: string;
  meetingUrl?: string;
}

const TIME_ZONE_OPTIONS = [
  { value: "Asia/Dhaka", label: "Dhaka (GMT+6)" },
  { value: "UTC", label: "UTC" },
  { value: "Europe/London", label: "London" },
  { value: "America/New_York", label: "New York" },
];

// Shared button motion: lift on hover, press in on click.
const pressable =
  "transition-[transform,box-shadow,background-color,border-color,color] duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] motion-reduce:transform-none";

// Choice buttons in the picker: bigger lift on hover, press in on click.
const liftable =
  "transition-[transform,box-shadow,background-color,border-color,color] duration-200 ease-out hover:-translate-y-1 active:translate-y-0 active:scale-[0.96] motion-reduce:transform-none";

// A soft ripple that spreads from where the button was clicked or tapped.
function ripple(event: React.PointerEvent<HTMLElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const wave = document.createElement("span");
  wave.className = "schedule-ripple";
  wave.style.width = `${size}px`;
  wave.style.height = `${size}px`;
  wave.style.left = `${event.clientX - rect.left - size / 2}px`;
  wave.style.top = `${event.clientY - rect.top - size / 2}px`;
  target.appendChild(wave);
  window.setTimeout(() => wave.remove(), 650);
}

// Moves one highlight behind the selected button so a new choice slides into place.
function useSlidingHighlight(selectedKey: string | null, layoutKey: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const highlight = highlightRef.current;
    if (!container || !highlight) return;

    const target = selectedKey
      ? Array.from(container.querySelectorAll<HTMLElement>("[data-highlight-key]")).find(
          (element) => element.dataset.highlightKey === selectedKey
        )
      : undefined;

    const place = (animate: boolean) => {
      if (!target) {
        highlight.style.opacity = "0";
        return;
      }
      const wasHidden = highlight.style.opacity !== "1";
      if (wasHidden || !animate) highlight.style.transition = "none";
      highlight.style.width = `${target.offsetWidth}px`;
      highlight.style.height = `${target.offsetHeight}px`;
      highlight.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
      highlight.style.opacity = "1";
      if (wasHidden || !animate) {
        void highlight.offsetWidth;
        highlight.style.transition = "";
      }
    };

    place(true);
    // Only re-measure (without animating) when the layout really changes size.
    let lastSize = `${container.clientWidth}x${container.clientHeight}`;
    const observer = new ResizeObserver(() => {
      const size = `${container.clientWidth}x${container.clientHeight}`;
      if (size === lastSize) return;
      lastSize = size;
      place(false);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [selectedKey, layoutKey]);

  return { containerRef, highlightRef };
}

const highlightClass =
  "pointer-events-none absolute left-0 top-0 z-0 bg-primary opacity-0 shadow-card transition-[transform,width,height,opacity] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

// Names are letters only (any language), with spaces, dots, hyphens and apostrophes.
const NAME_BLOCKED_CHARACTERS = /[^\p{L}\p{M}\s.'-]/gu;
const NAME_PATTERN = /^\p{L}[\p{L}\p{M}\s.'-]*$/u;
// name@example.com: a local part, a domain, and a letters-only ending such as .com or .com.bd.
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const fieldClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15";

export function ScheduleView({ meetingTypes, prefill, locale, siteKey }: ScheduleViewProps) {
  const isBn = locale === "bn";
  const dateLocale = isBn ? "bn-BD" : "en-US";

  const [selectedMeetingType, setSelectedMeetingType] = useState<string>(
    meetingTypes[0]?.key || "discovery_call"
  );
  const [timeZone, setTimeZone] = useState<string>(() => {
    try {
      return prefill.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  });
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    upcomingScheduleDays(new Date(), timeZone, "en-US", 1)[0].iso
  );

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [availabilityError, setAvailabilityError] = useState<boolean>(false);
  const [availabilityRetry, setAvailabilityRetry] = useState<number>(0);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  const [name, setName] = useState<string>(prefill.name);
  const [email, setEmail] = useState<string>(prefill.email);
  const [nameHasBlockedCharacters, setNameHasBlockedCharacters] = useState<boolean>(false);
  const [emailTouched, setEmailTouched] = useState<boolean>(false);
  const [phoneCountry, setPhoneCountry] = useState<string>("BD");
  const [phone, setPhone] = useState<string>("");
  const [company, setCompany] = useState<string>(prefill.company);
  const [notes, setNotes] = useState<string>("");

  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);
  const [confirmedDetails, setConfirmedDetails] = useState<BookingConfirmedDetails | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, startSubmit] = useTransition();

  // Keep each visible date and submitted date key in the selected timezone.
  const upcomingDays = upcomingScheduleDays(new Date(), timeZone, dateLocale);
  const { containerRef: dayStripRef, highlightRef: dayHighlightRef } = useSlidingHighlight(selectedDate, timeZone);
  const { containerRef: timeGridRef, highlightRef: timeHighlightRef } = useSlidingHighlight(
    selectedSlot?.start ?? null,
    `${selectedMeetingType}-${selectedDate}-${timeZone}-${slots.length}`
  );

  // Fetch live availability from Cal.com through the scheduling API.
  useEffect(() => {
    let active = true;

    async function fetchSlots() {
      try {
        const { start, end } = scheduleDayRange(selectedDate, timeZone);
        const res = await fetch(
          `/api/schedule/slots?meetingType=${encodeURIComponent(
            selectedMeetingType
          )}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&timeZone=${encodeURIComponent(
            timeZone
          )}`
        );
        const json = await res.json();
        if (!active) return;
        if (res.ok && json.ok && Array.isArray(json.slots)) {
          setSlots(json.slots);
          setSelectedSlot((current) =>
            current && json.slots.some((slot: SlotItem) => slot.start === current.start && slot.end === current.end)
              ? current
              : null
          );
          setAvailabilityError(false);
        } else {
          setSlots([]);
          setAvailabilityError(true);
        }
      } catch {
        if (!active) return;
        setSlots([]);
        setAvailabilityError(true);
      } finally {
        if (active) setLoadingSlots(false);
      }
    }

    const timer = setTimeout(() => {
      if (active) {
        setLoadingSlots(true);
        setAvailabilityError(false);
        void fetchSlots();
      }
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedMeetingType, selectedDate, timeZone, availabilityRetry]);

  // Let the hero calendar card show what is picked here.
  useEffect(() => {
    updateScheduleSelection({
      date: selectedDate,
      meetingKey: selectedMeetingType,
      slotStart: selectedSlot?.start ?? null,
      timeZone,
    });
  }, [selectedDate, selectedMeetingType, selectedSlot, timeZone]);

  useEffect(() => resetScheduleSelection, []);

  useEffect(() => {
    const refresh = () => setAvailabilityRetry((value) => value + 1);
    const interval = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  function handleBooking(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2 || !NAME_PATTERN.test(name.trim())) {
      setErrorMsg(
        isBn
          ? "অনুগ্রহ করে শুধু অক্ষর দিয়ে আপনার নাম লিখুন।"
          : "Enter your name using letters only."
      );
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setEmailTouched(true);
      setErrorMsg(
        isBn
          ? "ইমেইল এই রকম হতে হবে: name@example.com"
          : "Enter your email like this: name@example.com"
      );
      return;
    }
    const phoneCode = bookingCountryCodes.find((item) => item.country === phoneCountry)?.code ?? "";
    const normalizedPhone = phone.trim() ? normalizePhoneNumber(phoneCode, phone) : null;
    if (phone.trim() && !normalizedPhone) {
      setErrorMsg(
        isBn
          ? "সঠিক ফোন নম্বর লিখুন, অথবা ঘরটি খালি রাখুন।"
          : "Enter a valid phone number for the country you picked, or leave it empty."
      );
      return;
    }
    if (!selectedSlot) {
      setErrorMsg(isBn ? "অনুগ্রহ করে একটি সময় নির্বাচন করুন।" : "Pick a time for the call.");
      return;
    }

    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const turnstileToken =
      (formData.get("cf-turnstile-response") as string) ||
      (typeof window !== "undefined" && (window as unknown as { turnstileToken?: string }).turnstileToken) ||
      "";

    startSubmit(async () => {
      try {
        const res = await fetch("/api/schedule/book", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            meetingType: selectedMeetingType,
            start: selectedSlot.start,
            end: selectedSlot.end,
            timeZone,
            name: name.trim(),
            email: email.trim(),
            phone: normalizedPhone,
            company: company.trim() || null,
            notes: notes.trim() || null,
            locale: isBn ? "bn" : "en",
            turnstileToken,
          }),
        });

        const data = await res.json();
        if (res.ok && data.ok) {
          if (data.booking) {
            setConfirmedDetails(data.booking);
          }
          setBookingConfirmed(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          window.turnstile?.reset();
          if (data.code === "slot_unavailable") {
            setSelectedSlot(null);
            setAvailabilityRetry((value) => value + 1);
            setErrorMsg(
              isBn
                ? "এই সময়টি আর উপলব্ধ নেই। অনুগ্রহ করে অন্য একটি সময় নির্বাচন করুন।"
                : "Someone just took that time. Pick another one."
            );
          } else if (data.code === "active_booking_exists") {
            const availableAfter = typeof data.availableAfter === "string"
              ? new Date(data.availableAfter).toLocaleString(dateLocale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone,
                })
              : null;
            setErrorMsg(
              isBn
                ? `এই ইমেইলে ইতিমধ্যে একটি সক্রিয় বুকিং রয়েছে। বর্তমান মিটিং শেষ হওয়ার পর${availableAfter ? ` (${availableAfter})` : ""} আপনি আবার বুক করতে পারবেন।`
                : `This email already has a call booked. You can book another one after it ends${availableAfter ? ` (${availableAfter})` : ""}.`
            );
          } else if (data.code === "turnstile_failed") {
            setErrorMsg(
              isBn
                ? "সিকিউরিটি ভেরিফিকেশন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
                : "The security check didn't pass. Try booking again."
            );
          } else {
            setErrorMsg(
              data.message ||
                (isBn
                  ? "বুকিং সম্পন্ন করা যায়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"
                  : "The call couldn't be booked. Try again in a few minutes.")
            );
          }
        }
      } catch {
        window.turnstile?.reset();
        setErrorMsg(
          isBn
            ? "নেটওয়ার্ক ত্রুটি। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "We couldn't reach the server. Check your connection and try again."
        );
      }
    });
  }

  function formatSlotTime(slotIso: string) {
    try {
      return new Date(slotIso).toLocaleTimeString(dateLocale, {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone,
      });
    } catch {
      return slotIso.slice(11, 16);
    }
  }

  function formatLongDate(isoDate: string) {
    try {
      return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString(dateLocale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      });
    } catch {
      return isoDate;
    }
  }

  const currentMeeting = meetingTypes.find((m) => m.key === selectedMeetingType) || meetingTypes[0];
  const minutesLabel = isBn ? "মিনিট" : "min";
  const timeZoneOptions = TIME_ZONE_OPTIONS.some((option) => option.value === timeZone)
    ? TIME_ZONE_OPTIONS
    : [{ value: timeZone, label: timeZone.replace(/_/g, " ") }, ...TIME_ZONE_OPTIONS];

  if (bookingConfirmed) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center shadow-card sm:p-12 animate-in fade-in zoom-in-95 duration-500 motion-reduce:animate-none">
        <svg
          viewBox="0 0 52 52"
          className="schedule-check mx-auto h-16 w-16 text-primary"
          aria-hidden="true"
        >
          <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground">
          {isBn ? "আপনার মিটিং নিশ্চিত হয়েছে" : "Your call is booked"}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isBn
            ? `আমরা ${email} ঠিকানায় মিটিং লিঙ্ক এবং ক্যালেন্ডার ইনভাইট পাঠিয়েছি।`
            : `We sent a calendar invite with the Google Meet link to ${email}.`}
        </p>

        <dl className="mt-8 divide-y divide-border rounded-xl bg-secondary/60 px-5 text-left text-sm">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{isBn ? "মিটিং" : "Meeting"}</dt>
            <dd className="text-right font-semibold text-foreground">
              {currentMeeting?.name}, {currentMeeting?.durationMinutes} {minutesLabel}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{isBn ? "সময়" : "When"}</dt>
            <dd className="text-right font-semibold text-foreground">
              {formatLongDate(selectedDate)}
              {selectedSlot ? `, ${formatSlotTime(selectedSlot.start)}` : ""}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{isBn ? "সময় অঞ্চল" : "Time zone"}</dt>
            <dd className="text-right font-semibold text-foreground">{timeZone.replace(/_/g, " ")}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {confirmedDetails?.meetingUrl && (
            <a
              href={confirmedDetails.meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:shadow-card ${pressable}`}
            >
              {isBn ? "মিটিংয়ে যোগ দিন" : "Open meeting link"}
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setBookingConfirmed(false);
              setSelectedSlot(null);
            }}
            className={`inline-flex items-center justify-center rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary/40 hover:shadow-subtle ${pressable}`}
          >
            {isBn ? "আরেকটি মিটিং বুক করুন" : "Book another call"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-card lg:grid-cols-[minmax(0,1fr)_380px] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150 fill-mode-both motion-reduce:animate-none">
      {/* Choices */}
      <div className="min-w-0 space-y-10 p-6 sm:p-8 lg:p-10">
        <section aria-labelledby="schedule-step-meeting">
          <StepHeading id="schedule-step-meeting" number={1}>
            {isBn ? "মিটিংয়ের ধরন" : "Choose a meeting"}
          </StepHeading>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {meetingTypes.map((mt) => {
              const isSelected = selectedMeetingType === mt.key;
              return (
                <button
                  key={mt.key}
                  type="button"
                  aria-pressed={isSelected}
                  onPointerDown={ripple}
                  onClick={() => {
                    if (mt.key !== selectedMeetingType) setSlots([]);
                    setSelectedMeetingType(mt.key);
                    setSelectedSlot(null);
                  }}
                  className={`schedule-choice group relative isolate overflow-hidden rounded-xl border p-5 text-left ${liftable} ${
                    isSelected
                      ? "border-primary bg-primary/[0.06] shadow-subtle hover:shadow-card"
                      : "border-border bg-card hover:border-primary/50 hover:shadow-card"
                  }`}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-base font-semibold text-foreground">{mt.name}</span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-200 group-hover:scale-110 motion-reduce:transform-none ${
                        isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border group-hover:border-primary"
                      }`}
                    >
                      {isSelected && (
                        <Check className="schedule-check-pop h-3 w-3" strokeWidth={3} />
                      )}
                    </span>
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {mt.durationMinutes} {minutesLabel}
                  </span>
                  <span className="mt-3 block text-sm leading-relaxed text-muted-foreground">{mt.description}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="schedule-step-day">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StepHeading id="schedule-step-day" number={2}>
              {isBn ? "দিন বেছে নিন" : "Pick a day"}
            </StepHeading>
            <label className="group flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:border-primary/50 hover:shadow-subtle focus-within:border-primary">
              <Globe className="h-4 w-4 transition-[transform,color] duration-500 group-hover:rotate-[30deg] group-hover:text-primary motion-reduce:transform-none" aria-hidden="true" />
              <span className="sr-only">{isBn ? "সময় অঞ্চল" : "Time zone"}</span>
              <select
                value={timeZone}
                onChange={(e) => {
                  const nextTimeZone = e.target.value;
                  setSlots([]);
                  setTimeZone(nextTimeZone);
                  setSelectedDate(upcomingScheduleDays(new Date(), nextTimeZone, "en-US", 1)[0].iso);
                  setSelectedSlot(null);
                }}
                className="cursor-pointer bg-transparent text-foreground focus:outline-none"
              >
                {timeZoneOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div ref={dayStripRef} className="schedule-strip relative -mx-1 mt-4 flex snap-x gap-2 overflow-x-auto px-1 pb-3 pt-2">
            <span ref={dayHighlightRef} className={`${highlightClass} rounded-xl`} aria-hidden="true" />
            {upcomingDays.map((day) => {
              const isSelected = selectedDate === day.iso;
              return (
                <button
                  key={day.iso}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={formatLongDate(day.iso)}
                  data-highlight-key={day.iso}
                  onPointerDown={ripple}
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                    if (day.iso !== selectedDate) setSlots([]);
                    updateScheduleSelection({ pickedDay: true });
                    setSelectedDate(day.iso);
                    setSelectedSlot(null);
                  }}
                  className={`group relative z-10 flex min-w-[4.25rem] snap-start flex-col items-center overflow-hidden rounded-xl border px-2 py-3 transition-[transform,box-shadow,border-color,color] duration-300 ease-out ${
                    isSelected
                      ? "border-transparent text-primary-foreground"
                      : "border-border text-foreground hover:-translate-y-1 hover:border-primary/50 hover:shadow-card active:translate-y-0 active:scale-[0.94] motion-reduce:transform-none"
                  }`}
                >
                  <span className={`text-xs transition-colors duration-300 ${isSelected ? "opacity-85" : "text-muted-foreground"}`}>{day.dayName}</span>
                  <span className="mt-0.5 text-xl font-bold leading-none transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none">{day.dayNumber}</span>
                  <span className={`mt-1 text-xs transition-colors duration-300 ${isSelected ? "opacity-85" : "text-muted-foreground"}`}>{day.monthName}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="schedule-step-time" aria-busy={loadingSlots}>
          <StepHeading id="schedule-step-time" number={3}>
            {isBn ? "সময় বেছে নিন" : "Pick a time"}
          </StepHeading>
          <p className="mt-1 pl-9 text-sm text-muted-foreground">{formatLongDate(selectedDate)}</p>

          <div className="mt-4">
            {loadingSlots && slots.length === 0 ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => (
                  <div key={index} className="h-11 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : availabilityError ? (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm text-foreground animate-in fade-in duration-300">
                <p>
                  {isBn
                    ? "সময়সূচি এখন লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।"
                    : "Open times couldn't be loaded right now."}
                </p>
                <button
                  type="button"
                  onClick={() => setAvailabilityRetry((value) => value + 1)}
                  className={`group mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 font-semibold hover:border-primary/40 hover:shadow-subtle ${pressable}`}
                >
                  <RotateCw className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
                  {isBn ? "আবার চেষ্টা করুন" : "Try again"}
                </button>
              </div>
            ) : slots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground animate-in fade-in duration-300">
                {isBn
                  ? "এই দিনে কোনো খালি সময় নেই। অন্য একটি দিন বেছে নিন।"
                  : "No open times on this day. Try another day."}
              </div>
            ) : (
              <div
                key={`${selectedMeetingType}-${selectedDate}-${timeZone}`}
                ref={timeGridRef}
                className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4"
              >
                <span ref={timeHighlightRef} className={`${highlightClass} rounded-lg`} aria-hidden="true" />
                {slots.map((slot, index) => {
                  const isSelected = selectedSlot?.start === slot.start;
                  return (
                    <button
                      key={slot.start}
                      type="button"
                      aria-pressed={isSelected}
                      data-highlight-key={slot.start}
                      onPointerDown={ripple}
                      onClick={() => setSelectedSlot(slot)}
                      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
                      className={`relative z-10 overflow-hidden rounded-lg border px-3 py-2.5 text-sm font-semibold tabular-nums transition-[transform,box-shadow,border-color,color] duration-300 ease-out animate-in fade-in slide-in-from-bottom-2 fill-mode-backwards motion-reduce:animate-none ${
                        isSelected
                          ? "border-transparent text-primary-foreground"
                          : "border-border text-foreground hover:-translate-y-1 hover:border-primary hover:text-primary hover:shadow-card active:translate-y-0 active:scale-[0.94] motion-reduce:transform-none"
                      }`}
                    >
                      {formatSlotTime(slot.start)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Details */}
      <div className="border-t border-border bg-gradient-to-b from-primary/[0.045] to-primary/[0.015] p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{isBn ? "আপনার তথ্য" : "Your details"}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {prefill.isSignedIn ? (
              isBn ? "আপনার অ্যাকাউন্ট থেকে তথ্য পূরণ করা হয়েছে।" : "Filled in from your account."
            ) : (
              <>
                {isBn ? "অ্যাকাউন্ট আছে? " : "Have an account? "}
                <Link
                  href="/login?next=%2Fschedule"
                  className="font-semibold text-primary underline-offset-4 transition-colors hover:underline"
                >
                  {isBn ? "সাইন ইন করে তথ্য পূরণ করুন" : "Sign in to fill this in"}
                </Link>
              </>
            )}
          </p>

          <form onSubmit={handleBooking} className="mt-6 space-y-4" noValidate>
            <Field
              id="scheduleName"
              label={isBn ? "নাম" : "Name"}
              hint={
                nameHasBlockedCharacters
                  ? isBn
                    ? "নামে শুধু অক্ষর ব্যবহার করুন, কোনো সংখ্যা নয়।"
                    : "Use letters only. Numbers can't be part of a name."
                  : undefined
              }
            >
              <input
                id="scheduleName"
                type="text"
                required
                autoComplete="name"
                value={name}
                aria-describedby={nameHasBlockedCharacters ? "scheduleName-hint" : undefined}
                onChange={(e) => {
                  const typed = e.target.value;
                  const lettersOnly = typed.replace(NAME_BLOCKED_CHARACTERS, "").replace(/^\s+/, "");
                  setNameHasBlockedCharacters(lettersOnly !== typed.replace(/^\s+/, ""));
                  setName(lettersOnly);
                }}
                placeholder={isBn ? "আব্দুর রহিম" : "Alex Morgan"}
                className={fieldClass}
              />
            </Field>

            <Field
              id="scheduleEmail"
              label={isBn ? "ইমেইল" : "Email"}
              hint={
                emailTouched && email.trim() && !EMAIL_PATTERN.test(email.trim())
                  ? isBn
                    ? "ইমেইল এই রকম হতে হবে: name@example.com"
                    : "Enter your email like this: name@example.com"
                  : undefined
              }
            >
              <input
                id="scheduleEmail"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                aria-invalid={emailTouched && Boolean(email.trim()) && !EMAIL_PATTERN.test(email.trim())}
                aria-describedby="scheduleEmail-hint"
                onChange={(e) => setEmail(e.target.value.replace(/\s/g, ""))}
                onBlur={() => setEmailTouched(true)}
                placeholder="name@example.com"
                className={`${fieldClass} aria-[invalid=true]:border-destructive aria-[invalid=true]:focus:ring-destructive/15`}
              />
            </Field>

            <Field id="schedulePhone" label={isBn ? "ফোন নম্বর" : "Phone number"} optional={isBn ? "ঐচ্ছিক" : "optional"}>
              <div className="flex rounded-lg border border-input bg-card transition-[border-color,box-shadow] duration-200 hover:border-primary/40 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
                <div className="relative flex shrink-0 items-center gap-1 border-r border-input pl-3.5 pr-2.5 text-sm text-foreground">
                  <span className="tabular-nums">
                    {phoneCountry} {bookingCountryCodes.find((item) => item.country === phoneCountry)?.code}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  <select
                    aria-label={isBn ? "দেশের ফোন কোড" : "Country calling code"}
                    value={phoneCountry}
                    onChange={(e) => setPhoneCountry(e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  >
                    {bookingCountryCodes.map((item) => (
                      <option key={item.country} value={item.country}>
                        {item.label} ({item.code})
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  id="schedulePhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) => {
                    // The country code already covers the leading 0 (017… becomes +880 17…).
                    const value = e.target.value;
                    setPhone(value.trimStart().startsWith("+") ? value : value.replace(/^[\s0]+/, ""));
                  }}
                  placeholder={phoneCountry === "BD" ? "1712 345678" : ""}
                  className="min-w-0 flex-1 rounded-r-lg bg-transparent px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
                />
              </div>
            </Field>

            <Field id="scheduleCompany" label={isBn ? "কোম্পানি" : "Company"} optional={isBn ? "ঐচ্ছিক" : "optional"}>
              <input
                id="scheduleCompany"
                type="text"
                autoComplete="organization"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={fieldClass}
              />
            </Field>

            <Field
              id="scheduleNotes"
              label={isBn ? "কী নিয়ে কথা বলতে চান?" : "What would you like to discuss?"}
              optional={isBn ? "ঐচ্ছিক" : "optional"}
            >
              <textarea
                id="scheduleNotes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isBn
                    ? "প্রজেক্ট, সময়সীমা বা বর্তমান সমস্যা সংক্ষেপে লিখুন"
                    : "Your project, timeline, or the problem you're facing"
                }
                className={`${fieldClass} resize-y`}
              />
            </Field>

            <div className="rounded-xl border border-border bg-card p-4" aria-live="polite">
              {selectedSlot ? (
                <div key={selectedSlot.start} className="animate-in fade-in slide-in-from-left-2 duration-300 motion-reduce:animate-none">
                  <p className="text-sm font-semibold text-foreground">
                    {formatLongDate(selectedDate)}, {formatSlotTime(selectedSlot.start)}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {currentMeeting?.name}, {currentMeeting?.durationMinutes} {minutesLabel}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {isBn ? "এখনো কোনো সময় বেছে নেওয়া হয়নি।" : "No time picked yet."}
                </p>
              )}
            </div>

            {errorMsg && (
              <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive animate-in fade-in slide-in-from-top-1 duration-200">
                {errorMsg}
              </p>
            )}

            {/* Turnstile verification */}
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
            {siteKey ? (
              <div className="booking-turnstile">
                <div
                  className="cf-turnstile"
                  data-sitekey={siteKey}
                  data-action="schedule_booking"
                  data-language={locale}
                  data-size="flexible"
                />
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || !selectedSlot || !name.trim() || !email.trim() || !siteKey}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:shadow-glow ${pressable} disabled:pointer-events-none disabled:opacity-45`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {isBn ? "বুক করা হচ্ছে…" : "Booking…"}
                </>
              ) : isBn ? (
                "মিটিং বুক করুন"
              ) : (
                "Book this call"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function StepHeading({ id, number, children }: { id: string; number: number; children: React.ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-lg font-semibold text-foreground">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary" aria-hidden="true">
        {number}
      </span>
      {children}
    </h2>
  );
}

function Field({
  id,
  label,
  optional,
  hint,
  children,
}: {
  id: string;
  label: string;
  optional?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> ({optional})</span>}
      </label>
      {children}
      {hint && (
        <p
          id={`${id}-hint`}
          role="status"
          className="text-xs text-destructive animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none"
        >
          {hint}
        </p>
      )}
    </div>
  );
}
