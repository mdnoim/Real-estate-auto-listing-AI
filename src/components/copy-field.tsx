"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Flag } from "@/lib/checks";

export function CopyField({
  name,
  value,
  prominent,
  list,
  counted,
  disabled,
  flags,
  onSave,
}: {
  name: string;
  value: string;
  prominent?: boolean;
  list?: boolean;
  counted?: boolean;
  disabled?: boolean;
  flags: Flag[];
  onSave: (value: string) => void;
}) {
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState<"" | "yes" | "failed">("");
  const editing = draft !== null;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(""), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  // The box grows with the text, so nothing is hidden behind a scrollbar.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight + 2}px`;
  }, [draft]);
  useEffect(() => {
    if (editing) box.current?.focus();
  }, [editing]);

  async function copy() {
    const text = list
      ? value.split("\n").filter(Boolean).map((line) => `• ${line}`).join("\n")
      : value;
    try {
      await navigator.clipboard.writeText(text);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <section aria-labelledby={id} className="border-b border-line py-7 last:border-b-0 last:pb-0">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 id={id} className="font-sans text-sm font-medium">{name}</h2>
        <div className="flex gap-2 text-sm">
          {editing ? (
            <>
              <button className="btn btn-line min-h-10 px-4" onClick={() => setDraft(null)}>Cancel</button>
              <button
                className="btn btn-main min-h-10 px-4"
                onClick={() => {
                  if (draft !== value) onSave(draft.trim());
                  setDraft(null);
                }}
              >
                Save
              </button>
            </>
          ) : (
            <>
              <button className="btn min-h-10 px-3 text-grey hover:text-ink" disabled={disabled} onClick={() => setDraft(value)} aria-label={`Edit ${name}`}>Edit</button>
              <button className="btn btn-line min-h-10 w-24 px-4" disabled={disabled} onClick={copy} aria-label={`Copy ${name}`}>
                {copied === "yes" ? "Copied" : "Copy"}
              </button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <textarea
          ref={box}
          aria-labelledby={id}
          className="field max-w-[68ch] resize-none leading-relaxed"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
      ) : list ? (
        <ul className="max-w-[62ch] list-disc space-y-1.5 pl-5 text-base marker:text-edge">
          {value.split("\n").filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}
        </ul>
      ) : (
        <p className={prominent ? "max-w-[34ch] font-serif text-2xl leading-snug text-navy" : "max-w-[62ch] text-base leading-relaxed break-words whitespace-pre-line"}>
          {value || "Empty"}
        </p>
      )}

      {copied === "failed" && (
        <p role="alert" className="mt-3 text-sm font-medium">
          This browser blocked copying. Select the text and copy it by hand.
        </p>
      )}
      {!editing && flags.length > 0 && (
        <ul className="mt-4 space-y-1 bg-paper p-4 text-sm">
          {flags.map((flag) => (
            <li key={flag.kind + flag.text}>
              <strong className="font-medium">Check this. </strong>
              {flag.message}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 flex justify-between gap-4 text-xs text-quiet">
        AI draft, check before use
        {counted && <span className="tabular-nums">{(draft ?? value).length} characters</span>}
      </p>
      <span role="status" className="sr-only">{copied === "yes" ? `${name} copied` : ""}</span>
    </section>
  );
}
