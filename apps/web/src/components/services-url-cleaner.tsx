"use client";

import { useEffect } from "react";

export function ServicesUrlCleaner() {
  useEffect(() => {
    if (window.location.search || window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  });

  return null;
}
