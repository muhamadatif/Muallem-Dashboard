"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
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
  const reactId = useId();
  const listId = `${reactId}-list`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState<"down" | "up">("down");
  const [listStyle, setListStyle] = useState<{ top?: number; bottom?: number; left: number; width: number; maxHeight: number }>({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 272,
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return q ? options.filter((o) => normalizeText(o.label).includes(q)) : options;
  }, [options, query]);

  const selected = useMemo(() => new Set(value), [value]);
  const labels = value.map((v) => options.find((o) => o.value === v)?.label ?? v);

  const close = (focusTrigger = true) => {
    setOpen(false);
    setQuery("");
    if (focusTrigger) triggerRef.current?.focus();
  };

  const updatePosition = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const margin = 8;
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUp = spaceBelow < 320 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(160, Math.min(288, openUp ? spaceAbove - 56 : spaceBelow - 56));
    setPlacement(openUp ? "up" : "down");
    setListStyle(
      openUp
        ? { bottom: window.innerHeight - rect.top + margin, left: rect.left, width: rect.width, maxHeight }
        : { top: rect.bottom + margin, left: rect.left, width: rect.width, maxHeight },
    );
  };

  const openList = () => {
    updatePosition();
    setActive(0);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus({ preventScroll: true });
    const onPointer = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (rootRef.current?.contains(t)) return;
      if (listRef.current?.contains(t)) return;
      if (t.closest(`[data-select-list="${CSS.escape(listId)}"]`)) return;
      close(false);
    };
    const onReposition = () => updatePosition();
    // Consume Escape before an enclosing Dialog handles it, so closing the list
    // does not close (or prompt to discard) the whole form.
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      close();
    };
    document.addEventListener("click", onPointer);
    document.addEventListener("keydown", onEscape, true);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("click", onPointer);
      document.removeEventListener("keydown", onEscape, true);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${reactId}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [active, open, reactId]);

  const toggle = (optionValue: string) => {
    onChange(selected.has(optionValue) ? value.filter((v) => v !== optionValue) : [...value, optionValue]);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(Math.max(0, filtered.length - 1), i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(Math.max(0, filtered.length - 1));
        break;
      case "Enter":
      case " ":
        if (e.key === " " && query) return;
        e.preventDefault();
        if (filtered[active]) toggle(filtered[active].value);
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const panel = (
    <div
      data-select-list={listId}
      style={{
        position: "fixed",
        top: placement === "down" ? listStyle.top : undefined,
        bottom: placement === "up" ? listStyle.bottom : undefined,
        left: listStyle.left,
        width: listStyle.width,
        zIndex: 80,
      }}
      className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-950/95 shadow-2xl shadow-black/50 ring-1 ring-white/5 backdrop-blur-xl"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-label={searchPlaceholder}
          aria-activedescendant={filtered[active] ? `${reactId}-opt-${active}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onSearchKey}
          placeholder={searchPlaceholder}
          className="h-8 min-w-0 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
        />
        {value.length > 0 && (
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => onChange([])}
            className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-teal-200 hover:bg-white/10"
          >
            {clearLabel}
          </button>
        )}
        <button
          type="button"
          aria-label="Close"
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => close()}
          className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-multiselectable="true"
        aria-label={placeholder}
        style={{ maxHeight: listStyle.maxHeight }}
        className="min-h-0 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {filtered.length === 0 ? (
          <li className="px-3 py-4 text-center text-sm text-slate-400">{noResultsLabel}</li>
        ) : (
          filtered.map((option, index) => {
            const isSelected = selected.has(option.value);
            const isActive = index === active;
            return (
              <li
                key={option.value}
                id={`${reactId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(index)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggle(option.value);
                }}
                className={`flex min-h-10 cursor-pointer select-none items-center gap-3 rounded-lg px-3 text-start text-sm transition hover:bg-white/10 ${
                  isActive ? "bg-white/8" : ""
                } ${isSelected ? "font-medium text-teal-200" : "text-slate-200"}`}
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
              </li>
            );
          })
        )}
      </ul>
    </div>
  );

  return (
    <div ref={rootRef} className="flex flex-col gap-2">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            openList();
          }
        }}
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
      {typeof document !== "undefined" && open ? createPortal(panel, document.body) : null}
    </div>
  );
}
