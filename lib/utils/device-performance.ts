"use client";

import { useEffect, useState } from "react";

interface NavigatorWithDeviceHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
}

/**
 * SSR-safe hook that detects low-end / resource-constrained devices on mount.
 * Always returns `false` during SSR and initial hydration to prevent hydration mismatches.
 */
export function useIsLowEndDevice(): boolean {
  const [isLowEnd, setIsLowEnd] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined") return;

    const nav = navigator as NavigatorWithDeviceHints;
    const lowCores =
      typeof nav.hardwareConcurrency === "number" &&
      nav.hardwareConcurrency <= 4;
    const lowMemory =
      typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
    const saveData = Boolean(nav.connection?.saveData);

    if (lowCores || lowMemory || saveData) {
      setIsLowEnd(true);
    }
  }, []);

  return isLowEnd;
}
