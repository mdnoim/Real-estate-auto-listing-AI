"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { Agent } from "@/config/company";
import { readLogo } from "@/lib/photos";
import { defaultSettings, saveSettings, type Settings, useSettings } from "@/lib/settings";
import { newId } from "@/lib/store";
import { BrandMark } from "./brand-mark";

const ALWAYS_ON = [
  "Nothing is invented: no figures, tenants, cap rates or awards that aren’t in the listing.",
  "Missing details stay out of the copy.",
  "Fair Housing wording applies to every multifamily or loft listing.",
  "Business names on signs in photos are never mentioned.",
];

const validEmail = (email: string) => !email.trim() || /^\S+@\S+\.\S+$/.test(email.trim());

export function SettingsForm() {
  const saved = useSettings();
  const [edits, setEdits] = useState<Settings | null>(null);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const draft = edits ?? saved;
  const dirty = edits !== null;

  const set = (change: Partial<Settings>) => {
    setNote("");
    setEdits({ ...draft, ...change });
  };
  const setAgent = (id: string, change: Partial<Agent>) =>
    set({ agents: draft.agents.map((a) => (a.id === id ? { ...a, ...change } : a)) });

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // Links inside the app don't trigger beforeunload.
    const ask = (event: MouseEvent) => {
      if (!(event.target as Element).closest("a[href]")) return;
      if (confirm("Leave without saving your settings?")) return;
      event.preventDefault();
      event.stopPropagation();
    };
    addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return () => {
      removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
    };
  }, [dirty]);

  function save() {
    if (!draft.companyName.trim()) return setProblem("Add a company name.");
    if (draft.agents.some((a) => !a.name.trim())) return setProblem("Every agent needs a name. Add one or remove the empty row.");
    const wrong = draft.agents.find((a) => !validEmail(a.email));
    if (wrong) return setProblem(`Check ${wrong.name}’s email address.`);
    const rules = draft.rules.map((rule) => rule.trim()).filter(Boolean);
    if (rules.length > 15) return setProblem(`Keep it to 15 writing rules. You have ${rules.length}.`);
    if (rules.some((rule) => rule.length > 300)) return setProblem("One writing rule is over 300 characters. Shorten it or split it in two.");
    saveSettings({ ...draft, rules });
    setProblem("");
    setEdits(null);
    setNote("Settings saved in this browser.");
  }

  async function chooseLogo(picked: File | undefined) {
    if (!picked) return;
    try {
      set({ logo: await readLogo(picked) });
      setProblem("");
    } catch {
      setProblem("Couldn’t open that logo. Use a PNG or JPG file.");
    }
  }

  return (
    <>
      <div className="on-navy bg-navy text-white">
        <div className="mx-auto max-w-[84rem] px-5 sm:px-8">
          <div className="border-t border-navy-line pt-8 pb-24">
            <h1 className="text-3xl sm:text-4xl">Settings</h1>
            <p className="mt-3 max-w-xl text-navy-text">
              Used in everything written from now on. Copy you already have stays
              as it is until you rewrite it.
            </p>
          </div>
        </div>
      </div>

      <form
        noValidate
        className="mx-auto max-w-[84rem] px-5 sm:px-8"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="sheet relative -mt-14 px-5 sm:px-8 lg:px-10">
          <Section title="Company" about="Appears in email sign-offs and as the fallback contact.">
            <Input label="Company name" value={draft.companyName} max={80} onChange={(v) => set({ companyName: v })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Office phone" type="tel" value={draft.officePhone} max={40} onChange={(v) => set({ officePhone: v })} />
              <Input label="Website" value={draft.website} max={100} onChange={(v) => set({ website: v })} />
            </div>
          </Section>

          <Section title="Logo" about="Shown on the login screen and in the header.">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex h-28 items-center bg-navy px-7">
                <BrandMark className="h-16" logo={draft.logo} />
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <input
                  ref={file}
                  type="file"
                  accept="image/*"
                  hidden
                  data-testid="logo-input"
                  onChange={(event) => {
                    void chooseLogo(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <button type="button" className="btn btn-line" onClick={() => file.current?.click()}>
                  Replace logo
                </button>
                {draft.logo && (
                  <button type="button" className="link py-2 text-sm" onClick={() => set({ logo: "" })}>
                    Use the H &amp; Co. mark
                  </button>
                )}
              </div>
            </div>
          </Section>

          <Section title="Agents" about="Each listing has one agent as its contact. If a phone is blank, the copy gives the office phone instead.">
            <ul className="space-y-8">
              {draft.agents.map((agent, i) => (
                <li key={agent.id} className={i ? "border-t border-line pt-7" : ""}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="Name" value={agent.name} max={80} onChange={(v) => setAgent(agent.id, { name: v })} />
                    <Input label="Title" value={agent.title} max={60} onChange={(v) => setAgent(agent.id, { title: v })} />
                    <Input label="Phone" type="tel" value={agent.phone} max={40} onChange={(v) => setAgent(agent.id, { phone: v })} />
                    <Input label="Email" type="email" value={agent.email} max={120} onChange={(v) => setAgent(agent.id, { email: v })} />
                  </div>
                  {draft.agents.length > 1 && (
                    <button
                      type="button"
                      className="link mt-3 py-2 text-sm text-grey"
                      onClick={() => set({ agents: draft.agents.filter((a) => a.id !== agent.id) })}
                    >
                      Remove {agent.name.trim() || "this agent"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => set({ agents: [...draft.agents, { id: newId(), name: "", title: "Agent", phone: "", email: "" }] })}
            >
              Add an agent
            </button>
          </Section>

          <Section title="Writing rules" about="House style for every draft, one rule per line.">
            <textarea
              aria-label="Writing rules"
              className="field resize-y leading-relaxed"
              rows={7}
              value={draft.rules.join("\n")}
              onChange={(e) => set({ rules: e.target.value.split("\n") })}
            />
            <div className="bg-paper p-5 text-sm">
              <p className="font-medium">Always on, whatever you write above</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-grey marker:text-edge">
                {ALWAYS_ON.map((rule) => <li key={rule}>{rule}</li>)}
              </ul>
            </div>
          </Section>
        </div>

        <div className="sticky bottom-0 mt-6 border-t border-line bg-paper py-4">
          {problem && <p role="alert" className="mb-3 font-medium">{problem}</p>}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button className="btn btn-main" disabled={!dirty}>Save settings</button>
            {dirty ? (
              <button
                type="button"
                className="link py-2 text-sm"
                onClick={() => {
                  setEdits(null);
                  setProblem("");
                }}
              >
                Discard changes
              </button>
            ) : (
              saved !== defaultSettings && (
                <button type="button" className="link py-2 text-sm text-grey" onClick={() => set(defaultSettings)}>
                  Go back to the original settings
                </button>
              )
            )}
            <p role="status" className="text-sm text-grey">{dirty ? "Not saved yet" : note}</p>
          </div>
        </div>
      </form>
    </>
  );
}

function Section({ title, about, children }: { title: string; about: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-6 border-b border-line py-9 last:border-b-0 lg:grid-cols-12 lg:py-11">
      <div className="lg:col-span-4">
        <h2 className="text-xl text-navy">{title}</h2>
        <p className="mt-2 max-w-xs text-sm text-grey">{about}</p>
      </div>
      <div className="min-w-0 space-y-5 lg:col-span-8">{children}</div>
    </section>
  );
}

function Input({
  label,
  value,
  onChange,
  max,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  type?: "text" | "tel" | "email";
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} type={type} className="field" autoComplete="off" maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
