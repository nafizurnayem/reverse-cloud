"use client";

import { useSyncExternalStore } from "react";

// Shares what the visitor picked in the booking form with the hero calendar card.
export interface ScheduleSelection {
  date: string | null;
  meetingKey: string | null;
  slotStart: string | null;
  timeZone: string | null;
  pickedDay: boolean;
}

const emptySelection: ScheduleSelection = {
  date: null,
  meetingKey: null,
  slotStart: null,
  timeZone: null,
  pickedDay: false,
};

let selection = emptySelection;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateScheduleSelection(patch: Partial<ScheduleSelection>) {
  const next = { ...selection, ...patch };
  const changed = (Object.keys(next) as (keyof ScheduleSelection)[]).some(
    (key) => next[key] !== selection[key]
  );
  if (!changed) return;
  selection = next;
  listeners.forEach((listener) => listener());
}

export function resetScheduleSelection() {
  updateScheduleSelection(emptySelection);
}

export function useScheduleSelection() {
  return useSyncExternalStore(
    subscribe,
    () => selection,
    () => emptySelection
  );
}
