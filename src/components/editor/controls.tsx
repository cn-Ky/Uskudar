"use client";
import { useEffect, useState } from "react";

export const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-2 border-b border-tas px-3 py-3">
    <h3 className="font-display text-sm text-lacivert">{title}</h3>
    {children}
  </section>
);

export function NumberInput({ label, value, onChange, min, max, step = 1 }: {
  label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number;
}) {
  const shown = String(Math.round(value * 100) / 100);
  const [draft, setDraft] = useState<string | null>(null);
  useEffect(() => setDraft(null), [shown]);
  const commit = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(n)) return;
    onChange(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n)));
  };
  return (
    <label className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#6d6654]">
      <span className="shrink-0">{label}</span>
      <input
        className="field" type="number" step={step} value={draft ?? shown}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => { commit(e.target.value); setDraft(null); }}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      />
    </label>
  );
}

export function Slider({ label, value, onChange, min, max, step = 0.01, format }: {
  label: string; value: number; onChange: (n: number) => void; min: number; max: number; step?: number; format?: (n: number) => string;
}) {
  return (
    <label className="block text-xs font-medium text-[#6d6654]">
      <span className="flex justify-between"><span>{label}</span><span>{format ? format(value) : Math.round(value * 100) / 100}</span></span>
      <input className="w-full" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

const hex = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#000000");

export function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="flex items-center gap-2 text-xs font-medium text-[#6d6654]">
      <input type="color" aria-label={label} className="h-8 w-8 shrink-0" value={hex(value)} onChange={(e) => onChange(e.target.value)} />
      <span className="w-14 shrink-0">{label}</span>
      <input
        className="field font-mono uppercase" aria-label={`${label} kodu`} value={draft} maxLength={7}
        onChange={(e) => { setDraft(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value.toLowerCase()); }}
        onBlur={() => setDraft(value)}
      />
    </label>
  );
}

export function IconButton({ label, active, onClick, children, disabled }: {
  label: string; active?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean;
}) {
  return (
    <button
      type="button" title={label} aria-label={label} aria-pressed={active} onClick={onClick} disabled={disabled}
      className={`flex h-8 min-w-8 flex-1 items-center justify-center rounded-md border ${active ? "border-altin bg-altin-acik" : "border-tas bg-white hover:border-altin"}`}
    >
      {children}
    </button>
  );
}
