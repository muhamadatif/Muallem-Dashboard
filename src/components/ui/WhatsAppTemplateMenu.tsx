"use client";

import { KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, MessageCircle } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { whatsappHref, whatsappMessageHref } from "@/lib/whatsapp";
import {
  DEFAULT_SCHOOL_WHATSAPP_TEMPLATES,
  DEFAULT_TEACHER_WHATSAPP_TEMPLATES,
  renderWhatsAppTemplate,
  type TemplateAudience,
  type WhatsAppPlaceholderValues,
} from "@/lib/whatsapp-templates";
import { useWhatsAppTemplates } from "@/features/settings/hooks/useWhatsAppTemplates";

type Props = {
  phone: string | null | undefined;
  audience: TemplateAudience;
  values: WhatsAppPlaceholderValues;
};

type Position = { top: number; left: number };

const triggerClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 border border-teal-400/40 text-teal-200 hover:bg-teal-400/10";

export default function WhatsAppTemplateMenu({ phone, audience, values }: Props) {
  const { t, lang } = useLang();
  const rtl = lang === "ar";
  const baseHref = whatsappHref(phone);
  const menuId = useId();
  const { data: storedTemplates } = useWhatsAppTemplates();
  const defaults = audience === "teacher" ? DEFAULT_TEACHER_WHATSAPP_TEMPLATES : DEFAULT_SCHOOL_WHATSAPP_TEMPLATES;
  const templates = storedTemplates
    ? storedTemplates.filter((item) => {
        if (item.audience !== audience || !item.isActive) return false;
        if (item.requires?.length) {
          return item.requires.every((key) => {
            const v = values[key];
            return v !== null && v !== undefined && String(v).trim() !== "" && String(v).trim().toLowerCase() !== "غير محدد";
          });
        }
        return true;
      })
    : defaults.filter((item) => {
        if (item.requires?.length) {
          return item.requires.every((key) => {
            const v = values[key];
            return v !== null && v !== undefined && String(v).trim() !== "" && String(v).trim().toLowerCase() !== "غير محدد";
          });
        }
        return true;
      });

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const focusItemRef = useRef(false);

  const items = baseHref
    ? [
        ...templates.map((tpl) => ({
          id: tpl.id,
          label: rtl ? tpl.label_ar : tpl.label_en,
          href: whatsappMessageHref(phone, renderWhatsAppTemplate(tpl, values, lang)) ?? baseHref,
          custom: false,
        })),
        {
          id: "custom",
          label: t.whatsapp.custom,
          href: baseHref,
          custom: true,
        },
      ]
    : [];

  useLayoutEffect(() => {
    if (!open || !baseHref) return;
    const place = () => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;
      const rect = trigger.getBoundingClientRect();
      const width = menu.offsetWidth || 220;
      const height = menu.offsetHeight || items.length * 40 + 8;
      let left = rtl ? rect.right - width : rect.left;
      left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
      const below = rect.bottom + 6;
      const above = rect.top - height - 6;
      let top = below + height > window.innerHeight - 8 ? above : below;
      top = Math.max(8, Math.min(top, window.innerHeight - height - 8));
      setPosition({ top, left });
    };
    place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lang, rtl, baseHref]);

  useEffect(() => {
    if (open && position && focusItemRef.current) {
      itemRefs.current[activeIndex]?.focus();
    }
  }, [open, activeIndex, position]);

  useEffect(() => {
    if (!open) return;
    const close = (restoreFocus = false) => {
      setOpen(false);
      setPosition(null);
      focusItemRef.current = false;
      if (restoreFocus) triggerRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      close(false);
    };
    const onDocKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close(true);
      }
    };
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && menuRef.current?.contains(e.target)) return;
      close(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onDocKey, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onDocKey, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open]);

  if (!baseHref) {
    return (
      <button type="button" disabled aria-disabled="true" title={t.whatsapp.noPhone} className={triggerClass}>
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t.whatsapp.noPhone}</span>
      </button>
    );
  }

  const openMenu = (index: number) => {
    setActiveIndex(index);
    focusItemRef.current = true;
    setOpen(true);
  };

  const closeMenu = (restoreFocus: boolean) => {
    setOpen(false);
    setPosition(null);
    focusItemRef.current = false;
    if (restoreFocus) triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openMenu(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMenu(items.length - 1);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closeMenu(true);
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItemRef.current = true;
      setActiveIndex((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItemRef.current = true;
      setActiveIndex((i) => (i - 1 + items.length) % items.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItemRef.current = true;
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItemRef.current = true;
      setActiveIndex(items.length - 1);
    } else if (e.key === "Tab") {
      closeMenu(true);
    }
  };

  return (
    <div className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? closeMenu(false) : openMenu(0))}
        onKeyDown={onTriggerKeyDown}
        className={triggerClass}
      >
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t.whatsapp.open}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={t.whatsapp.menuLabel}
            dir={rtl ? "rtl" : "ltr"}
            onKeyDown={onMenuKeyDown}
            style={{
              position: "fixed",
              top: position?.top ?? -9999,
              left: position?.left ?? -9999,
              visibility: position ? "visible" : "hidden",
              maxHeight: "calc(100vh - 1rem)",
            }}
            className="z-[70] w-max min-w-[220px] max-w-[calc(100vw-1rem)] overflow-y-auto overflow-x-hidden rounded-xl border border-white/10 bg-slate-900/95 py-1 shadow-xl shadow-black/40 ring-1 ring-white/5 backdrop-blur-xl"
          >
            {items.map((item, i) => (
              <a
                key={item.id}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                role="menuitem"
                tabIndex={i === activeIndex ? 0 : -1}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeMenu(false)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex min-h-10 w-full cursor-pointer items-center px-4 py-2 text-start text-sm leading-snug text-slate-200 transition hover:bg-white/10 focus:bg-white/10 focus:outline-none ${
                  item.custom ? "mt-1 border-t border-white/10 text-teal-200" : ""
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
