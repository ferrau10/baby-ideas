"use client";

import { useSyncExternalStore } from "react";

let opened: Date | null = null;
const noopSubscribe = () => () => {};

/** The time the page was opened in this browser; null while rendering on the server. */
export function useNow(): Date | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => (opened ??= new Date()),
    () => null,
  );
}
