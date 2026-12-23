"use client";

import { useSettingsError } from "@/lib/settings";
import { useStore } from "@/lib/store";

export function SaveWarning() {
  const listings = useStore();
  const settings = useSettingsError();
  const error = listings.error || settings;
  if (!error) return null;
  return (
    <p role="alert" className="bg-ink px-5 py-3 text-center text-sm text-white">
      {error}
    </p>
  );
}
