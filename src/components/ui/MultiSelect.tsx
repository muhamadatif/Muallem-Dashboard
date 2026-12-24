"use client";

import { useId, useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { normalizeText } from "@/lib/subjects";

export type MultiSelectOption = { value: string; label: string };

type Props = {
  id?: string;
  value: string[];
  onChange: (values: string[]) => void;
  options: MultiSelectOption[];
  placeholder: string;
  searchPlaceholder: string;
  clearLabel: string;
  noResultsLabel: string;
  invalid?: boolean;
};

export default function MultiSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  clearLabel,
  noResultsLabel,
  invalid = false,
}: Props) {
  const listId = `${useId()}-list`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return q ? options.filter((o) => normalizeText(o.label).includes(q)) : options;
  }, [options, query]);

  const selected = useMemo(() => new Set(value), [value]);
  const labels = value.map((v) => options.find((o) => o.value === v)?.label ?? v);

  const toggle = (optionValue: string) => {
    onChange(selected.has(optionValue) ? value.filter((v) => v !== optionValue) : [...value, optionValue]);
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-11 w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl border bg-slate-900/70 px-3 py-2 text-start text-sm outline-none transition hover:border-white/20 focus-visible:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-400/40 ${
          invalid ? "border-rose-400/60" : open ? "border-teal-400/60 ring-2 ring-teal-400/20" : "border-white/10"
        }`}
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {labels.length === 0 ? (
            <span className="text-slate-400">{placeholder}</span>
          ) : (
            labels.map((label, i) => (
              <span key={value[i]} className="max-w-full truncate rounded-lg bg-teal-400/15 px-2.5 py-1 text-xs font-medium text-teal-200">
                {label}
              </span>
            ))
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div id={listId} className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/60">
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 min-w-0 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
            />
            {value.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-teal-200 hover:bg-white/10"
              >
                {clearLabel}
              </button>
            )}
          </div>
          <ul className="max-h-56 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-sm text-slate-400">{noResultsLabel}</li>
            ) : (
              filtered.map((option) => {
                const isSelected = selected.has(option.value);
                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggle(option.value)}
                      className={`flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-start text-sm transition hover:bg-white/10 ${
                        isSelected ? "font-medium text-teal-200" : "text-slate-200"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isSelected ? "border-teal-400 bg-teal-500" : "border-white/20"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5 text-white" />}
                      </span>
                      <span className="min-w-0 truncate">{option.label}</span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
