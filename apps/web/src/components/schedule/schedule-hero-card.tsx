"use client";

import { useSyncExternalStore } from "react";
import { Video } from "lucide-react";
import type { ScheduleMeetingType } from "@/lib/schedule-server";
import { upcomingScheduleDays } from "@/lib/schedule-time";
import { useScheduleSelection } from "./schedule-selection";

interface ScheduleHeroCardProps {
  meetingTypes: ScheduleMeetingType[];
  locale: string;
}

const subscribe = () => () => {};

// The earliest bookable day depends on the visitor's own time zone, so it is
// only worked out in the browser. The server renders an empty sheet instead.
function useEarliestDay() {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        return upcomingScheduleDays(new Date(), timeZone, "en-US", 1)[0].iso;
      } catch {
        return null;
      }
    },
    () => null
  );
}

export function ScheduleHeroCard({ meetingTypes, locale }: ScheduleHeroCardProps) {
  const isBn = locale === "bn";
  const dateLocale = isBn ? "bn-BD" : "en-US";
  const earliestDay = useEarliestDay();
  const selection = useScheduleSelection();
  const day = selection.date ?? earliestDay;
  const date = day ? new Date(`${day}T12:00:00Z`) : null;
  const format = (options: Intl.DateTimeFormatOptions) =>
    date ? date.toLocaleDateString(dateLocale, { ...options, timeZone: "UTC" }) : "";

  let pickedTime: string | null = null;
  if (selection.slotStart && selection.timeZone) {
    try {
      const time = new Date(selection.slotStart).toLocaleTimeString(dateLocale, {
        hour: "numeric",
        minute: "2-digit",
        timeZone: selection.timeZone,
      });
      const place = selection.timeZone.split("/").pop()?.replace(/_/g, " ") ?? selection.timeZone;
      pickedTime = `${time}, ${place}`;
    } catch {
      pickedTime = null;
    }
  }

  const caption = selection.pickedDay
    ? isBn ? "আপনার বেছে নেওয়া দিন" : "Your chosen day"
    : isBn ? "নিচের ক্যালেন্ডারের প্রথম দিন" : "First day in the calendar below";

  return (
    <div className="schedule-hero-card group relative w-[19rem] [perspective:1200px]" aria-hidden="true">
      {/* Sheet underneath, like the next page of a desk calendar */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[5deg] rounded-2xl border border-border bg-card/70 shadow-subtle transition-transform duration-500 ease-out group-hover:translate-x-5 group-hover:rotate-[8deg] motion-reduce:transition-none" />

      <div className="schedule-hero-sheet relative overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-[1.5deg] motion-reduce:transition-none">
        <div className="relative bg-primary px-6 pb-4 pt-7 text-primary-foreground">
          <span className="absolute left-10 top-2.5 h-3 w-3 rounded-full bg-background shadow-inner" />
          <span className="absolute right-10 top-2.5 h-3 w-3 rounded-full bg-background shadow-inner" />
          <p key={`month-${day}`} className="schedule-page-turn min-h-[1.5rem] text-base font-semibold">
            {format({ month: "long", year: "numeric" })}
          </p>
        </div>

        {/* Keyed by day, so picking a new day turns the page. */}
        <div key={`page-${day}`} className="schedule-page-turn px-6 pb-5 pt-4 text-center">
          <p className="min-h-[5.5rem] text-[5.5rem] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {format({ day: "numeric" })}
          </p>
          <p className="mt-1 min-h-[1.5rem] text-base font-medium text-foreground">{format({ weekday: "long" })}</p>
        </div>

        <div className="-mt-4 min-h-[3.75rem] px-6 pb-4 text-center">
          {pickedTime ? (
            <div key={selection.slotStart} className="animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
              <p className="text-base font-semibold tabular-nums text-primary">{pickedTime}</p>
              <p className="text-sm text-muted-foreground">{isBn ? "আপনার বেছে নেওয়া সময়" : "Your chosen time"}</p>
            </div>
          ) : (
            <p key={caption} className="pt-0.5 text-sm text-muted-foreground animate-in fade-in duration-300 motion-reduce:animate-none">
              {caption}
            </p>
          )}
        </div>

        <ul className="space-y-2 border-t border-dashed border-border px-6 py-4 text-sm">
          {meetingTypes.map((meeting, index) => {
            const isPicked = selection.meetingKey === meeting.key;
            return (
              <li
                key={meeting.key}
                style={{ animationDelay: `${1300 + index * 120}ms` }}
                className={`flex items-center justify-between gap-3 transition-colors animate-in fade-in slide-in-from-left-2 duration-500 fill-mode-backwards motion-reduce:animate-none ${
                  isPicked ? "font-semibold text-foreground" : selection.meetingKey ? "text-muted-foreground" : "text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full border border-primary transition-[transform,background-color] duration-300 ${
                      isPicked || !selection.meetingKey ? "scale-125 bg-primary" : "bg-transparent"
                    }`}
                  />
                  {meeting.name}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {meeting.durationMinutes.toLocaleString(isBn ? "bn-BD" : "en-US")} {isBn ? "মিনিট" : "min"}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="flex items-center gap-2 bg-secondary/70 px-6 py-3 text-sm text-muted-foreground">
          <Video className="h-4 w-4 text-primary" />
          {isBn ? "গুগল মিট লিংক সহ" : "Google Meet link included"}
        </p>
      </div>
    </div>
  );
}
