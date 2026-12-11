"use client";

import { useSyncExternalStore } from "react";

// Shares how far the visitor has got with the enquiry form with the
// "What happens next" steps beside it.
export interface ContactProgress {
  project: boolean;
  reach: boolean;
  sent: boolean;
}

const emptyProgress: ContactProgress = { project: false, reach: false, sent: false };

let progress = emptyProgress;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateContactProgress(patch: Partial<ContactProgress>) {
  const next = { ...progress, ...patch };
  if (next.project === progress.project && next.reach === progress.reach && next.sent === progress.sent) return;
  progress = next;
  listeners.forEach((listener) => listener());
}

export function resetContactProgress() {
  updateContactProgress(emptyProgress);
}

export function useContactProgress() {
  return useSyncExternalStore(subscribe, () => progress, () => emptyProgress);
}
