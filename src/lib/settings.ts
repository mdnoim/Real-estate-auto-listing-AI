"use client";

import { useSyncExternalStore } from "react";
import { type Agent, agents, company, writingRules } from "@/config/company";
import type { Contact } from "./types";

export interface Settings {
  companyName: string;
  officePhone: string;
  website: string;
  /** Data URL of an uploaded logo, or "" for the Hamilton mark. */
  logo: string;
  agents: Agent[];
  rules: string[];
}

export const defaultSettings: Settings = {
  companyName: company.name,
  officePhone: company.officePhone,
  website: company.website,
  logo: "",
  agents,
  rules: writingRules,
};

const KEY = "listing-studio-settings";
let current: Settings | undefined;
let error = "";
const listeners = new Set<() => void>();
const announce = () => listeners.forEach((listener) => listener());

function read(): Settings {
  if (current) return current;
  current = defaultSettings;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved) {
      const merged: Settings = { ...defaultSettings, ...saved };
      if (Array.isArray(merged.agents) && merged.agents.length > 0) current = merged;
    }
  } catch (cause) {
    console.error(cause);
  }
  return current;
}

export function saveSettings(settings: Settings) {
  current = settings;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
    error = "";
  } catch (cause) {
    console.error(cause);
    error = "Settings weren’t saved. The browser may be out of space or blocking storage.";
  }
  announce();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useSettings = () =>
  useSyncExternalStore(subscribe, read, () => defaultSettings);
export const useSettingsError = () =>
  useSyncExternalStore(subscribe, () => error, () => "");

/** Falls back to the first agent if the listing's agent was removed. */
export const agentFor = (settings: Settings, id: string): Agent =>
  settings.agents.find((agent) => agent.id === id) ?? settings.agents[0];

export function contactFor(settings: Settings, agentId: string): Contact {
  const { name, title, phone, email } = agentFor(settings, agentId);
  return {
    company: settings.companyName,
    officePhone: settings.officePhone,
    website: settings.website,
    agent: { name, title, phone, email },
  };
}
