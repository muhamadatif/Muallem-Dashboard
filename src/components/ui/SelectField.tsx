"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";
import { normalizeText } from "@/lib/subjects";

export type SelectItem = { value: string; label: string };

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectItem[];
  placeholder: string;
  disabled?: boolean;
  hideLabel?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  noResultsLabel?: string;
  className?: string;
};

export default function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  hideLabel = false,
  searchable = false,
  searchPlaceholder,
  noResultsLabel = "No results",
  className = "",
}: Props) {
  const id = useId();
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [placement, setPlacement] = useState<"down" | "up">("down");
  const [listStyle, setListStyle] = useState<{ top?: number; bottom?: number; left: number; width: number; maxHeight: number }>({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 280,
  });

  const allOptions: SelectItem[] = [{ value: "", label: placeholder }, ...options];
  const visibleOptions = useMemo(() => {
    if (!searchable || !query.trim()) return allOptions;
    const q = normalizeText(query);
    return allOptions.filter((o) => o.value !== "" && normalizeText(o.label).includes(q));
  }, [allOptions, query, searchable]);
  const selectedIndex = allOptions.findIndex((o) => o.value === value);
  const selectedLabel = selectedIndex >= 0 ? allOptions[selectedIndex].label : placeholder;
  const hasValue = value !== "";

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
    const openUp = spaceBelow < 260 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(160, Math.min(288, openUp ? spaceAbove : spaceBelow));
    setPlacement(openUp ? "up" : "down");
    setListStyle(
      openUp
        ? { bottom: window.innerHeight - rect.top + margin, left: rect.left, width: rect.width, maxHeight }
        : { top: rect.bottom + margin, left: rect.left, width: rect.width, maxHeight },
    );
  };

  const openList = () => {
    if (disabled) return;
    updatePosition();
    setQuery("");
    setActive(Math.max(0, selectedIndex));
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    if (searchable) searchRef.current?.focus({ preventScroll: true });
    else listRef.current?.focus({ preventScroll: true });
    const onPointer = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (rootRef.current?.contains(t)) return;
      if (listRef.current?.contains(t)) return;
      if (t.closest(`[data-select-list="${CSS.escape(listId)}"]`)) return;
      if (t.closest('[role="listbox"]')) return;
      close(false);
    };
    const onReposition = () => updatePosition();
    document.addEventListener("click", onPointer);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("click", onPointer);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [active, open, id]);

  const choose = (index: number) => {
    const option = visibleOptions[index];
    if (!option) return;
    onChange(option.value);
    close();
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  };

  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(visibleOptions.length - 1, i + 1));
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
        setActive(visibleOptions.length - 1);
        break;
      case "Enter":
      case " ":
        if (e.key === " " && e.target === searchRef.current) return;
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const list = (
    <AnimatePresence>
      {open && (
        <motion.div
          data-select-list={listId}
          onKeyDown={onPanelKey}
          initial={{ opacity: 0, y: placement === "down" ? -6 : 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: placement === "down" ? -4 : 4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          style={{
            position: "fixed",
            top: listStyle.top,
            bottom: listStyle.bottom,
            left: listStyle.left,
            width: listStyle.width,
            zIndex: 80,
          }}
          className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 shadow-2xl shadow-black/40 ring-1 ring-white/5 backdrop-blur-xl"
        >
          {searchable && (
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-expanded
                aria-controls={listId}
                aria-activedescendant={visibleOptions[active] ? `${id}-opt-${active}` : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                placeholder={searchPlaceholder ?? placeholder}
                className="h-8 min-w-0 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={!searchable && active >= 0 ? `${id}-opt-${active}` : undefined}
            style={{ maxHeight: listStyle.maxHeight }}
            className="overflow-y-auto overscroll-contain p-1.5 focus:outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {visibleOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-sm text-slate-400">{noResultsLabel}</li>
            ) : (
              visibleOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = index === active;
                const isPlaceholder = option.value === "";
                return (
                  <li
                    key={`${option.value}-${index}`}
                    id={`${id}-opt-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActive(index)}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      choose(index);
                    }}
                    className={`flex min-h-10 cursor-pointer select-none items-center justify-between gap-3 rounded-xl px-3 text-sm transition-colors ${
                      isSelected ? "font-medium text-teal-200" : isPlaceholder ? "text-slate-400" : "text-slate-100"
                    } ${isActive ? "bg-white/8" : ""}`}
                  >
                    <span className="min-w-0 truncate">{option.label}</span>
                    {isSelected && !isPlaceholder && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-300" />}
                  </li>
                );
              })
            )}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div ref={rootRef} className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label
        htmlFor={id}
        className={hideLabel ? "sr-only" : "text-xs font-medium uppercase tracking-wider text-slate-400"}
      >
        {label}
      </label>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={hideLabel ? label : undefined}
        disabled={disabled}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onTriggerKey}
        className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-900/70 px-3.5 text-start text-sm outline-none transition hover:border-white/20 focus-visible:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-400/40 disabled:cursor-not-allowed disabled:opacity-50 ${
          open ? "border-teal-400/60 ring-2 ring-teal-400/20" : "border-white/10"
        }`}
      >
        <span className={`min-w-0 truncate ${hasValue ? "text-slate-100" : "text-slate-400"}`}>{selectedLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {typeof document !== "undefined" ? createPortal(list, document.body) : null}
    </div>
  );
}
