"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import {
  ALLOWED_PLACEHOLDERS,
  PREVIEW_SCHOOL_VALUES,
  PREVIEW_VALUES,
  renderWhatsAppTemplate,
  validateWhatsAppTemplate,
  type StoredWhatsAppTemplate,
  type TemplateAudience,
  type WhatsAppTemplate,
} from "@/lib/whatsapp-templates";
import {
  useResetWhatsAppTemplates,
  useSaveWhatsAppTemplates,
  useWhatsAppTemplates,
} from "../hooks/useWhatsAppTemplates";

export default function WhatsAppMessagesSettings() {
  const { t } = useLang();
  const { data, isPending, isError } = useWhatsAppTemplates();

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (isError || !data) return <p className="text-rose-300">{t.errors.generic}</p>;

  return <TemplatesEditor initial={data} />;
}

type Editing = { mode: "new"; id: string } | { mode: "edit"; id: string };

function TemplatesEditor({ initial }: { initial: StoredWhatsAppTemplate[] }) {
  const { t, lang } = useLang();
  const [draft, setDraft] = useState<StoredWhatsAppTemplate[]>(initial);
  const [tab, setTab] = useState<TemplateAudience>("teacher");
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<"saved" | "failed" | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StoredWhatsAppTemplate | null>(null);

  const save = useSaveWhatsAppTemplates();
  const reset = useResetWhatsAppTemplates();
  const busy = save.isPending || reset.isPending;
  const visible = draft.filter((item) => item.audience === tab);

  const patch = (id: string, changes: Partial<StoredWhatsAppTemplate>) => {
    setDraft((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
    setDirty(true);
    setNotice(null);
  };

  const move = (index: number, delta: number) => {
    const to = index + delta;
    if (to < 0 || to >= visible.length) return;
    setDraft((prev) => {
      const positions = prev.map((item, i) => (item.audience === tab ? i : -1)).filter((i) => i >= 0);
      const copy = [...prev];
      const a = positions[index];
      const b = positions[to];
      [copy[a], copy[b]] = [copy[b], copy[a]];
      return copy.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    });
    setDirty(true);
    setNotice(null);
  };

  const add = () => {
    const id = `tpl-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Date.now()}`;
    setNotice(null);
    setEditing({ mode: "new", id });
  };

  const hasInvalid = draft.some((item) => !item.label_ar.trim() || !item.label_en.trim() || !item.body_ar.trim() || !item.body_en.trim());

  const remove = (id: string) => {
    const target = draft.find((item) => item.id === id);
    if (target) setDeleteTarget(target);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDraft((prev) =>
      prev
        .filter((item) => item.id !== id)
        .map((item, i) => ({ ...item, sortOrder: i + 1 })),
    );
    setDirty(true);
    setNotice(null);
    if (editing?.mode === "edit" && editing.id === id) setEditing(null);
    setDeleteTarget(null);
  };

  const onSave = () => {
    setNotice(null);
    save.mutate(draft, {
      onSuccess: (saved) => {
        setDraft(saved);
        setDirty(false);
        setNotice("saved");
      },
      onError: () => setNotice("failed"),
    });
  };

  const onReset = () => {
    if (!confirm(t.settings.resetConfirm)) return;
    setNotice(null);
    reset.mutate(undefined, {
      onSuccess: (saved) => {
        setDraft(saved);
        setDirty(false);
        setEditing(null);
        setNotice("saved");
      },
      onError: () => setNotice("failed"),
    });
  };

  const editingTemplate = editing?.mode === "edit" ? draft.find((x) => x.id === editing.id) : undefined;
  const newTemplate = editing?.mode === "new"
    ? {
        id: editing.id,
        audience: tab,
        sortOrder: draft.filter((x) => x.audience === tab).length + 1,
        isActive: true,
        label_ar: "رسالة جديدة",
        label_en: "New message",
        body_ar: tab === "teacher" ? "السلام عليكم أستاذ {teacher_name}، " : "السلام عليكم، ",
        body_en: tab === "teacher" ? "Peace be upon you, Mr. {teacher_name}, " : "Peace be upon you, ",
      }
    : undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-white">{t.settings.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{t.settings.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" disabled={busy} onClick={onReset}>
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t.settings.reset}
          </Button>
          <Button disabled={busy || !dirty || hasInvalid} onClick={onSave}>
            <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t.settings.save}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button variant={tab === "teacher" ? "primary" : "ghost"} onClick={() => setTab("teacher")}>
            {t.settings.teacherTab}
          </Button>
          <Button variant={tab === "school" ? "primary" : "ghost"} onClick={() => setTab("school")}>
            {t.settings.schoolTab}
          </Button>
        </div>
        <Button variant="outline" disabled={busy} onClick={add}>
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          {t.settings.addTemplate}
        </Button>
      </div>

      {dirty && <p className="text-xs font-medium text-amber-300">{t.settings.unsaved}</p>}
      {notice === "saved" && <p className="text-sm text-teal-300">{t.settings.saved}</p>}
      {notice === "failed" && <p className="text-sm text-rose-300">{t.settings.saveFailed}</p>}

      {visible.length === 0 ? (
        <GlassCard className="p-6 text-center text-slate-400">{t.settings.empty}</GlassCard>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((item, index) => {
            const label = (lang === "ar" ? item.label_ar : item.label_en) || item.label_ar || item.label_en;
            const firstLine = ((lang === "ar" ? item.body_ar : item.body_en) || "").split(/\r?\n/)[0] || t.settings.noBody;
            return (
              <GlassCard key={item.id} data-template-row={item.id} className={`min-w-0 p-4 ${item.isActive ? "" : "opacity-60"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-teal-300">{item.sortOrder}</span>
                      <span className="font-semibold text-white">{label}</span>
                      {!item.isActive && (
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">{t.settings.inactive}</span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-400" dir={lang === "ar" ? "rtl" : "ltr"}>{firstLine}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.isActive}
                      aria-label={item.isActive ? t.settings.deactivate : t.settings.activate}
                      title={item.isActive ? t.settings.deactivate : t.settings.activate}
                      onClick={() => patch(item.id, { isActive: !item.isActive })}
                      className={`relative flex h-9 w-14 cursor-pointer items-center rounded-full border transition ${item.isActive ? "border-teal-400/50 bg-teal-500/30" : "border-white/15 bg-slate-800"}`}
                    >
                      <span
                        className={`absolute h-6 w-6 rounded-full transition-all ${item.isActive ? (lang === "ar" ? "start-1" : "end-1") : (lang === "ar" ? "end-1" : "start-1")} ${item.isActive ? "bg-teal-300" : "bg-slate-400"}`}
                      />
                    </button>
                    <IconButton disabled={index === 0} onClick={() => move(index, -1)} label={t.settings.moveUp} icon={<ArrowUp className="h-4 w-4" />} />
                    <IconButton disabled={index === visible.length - 1} onClick={() => move(index, 1)} label={t.settings.moveDown} icon={<ArrowDown className="h-4 w-4" />} />
                    <IconButton onClick={() => setEditing({ mode: "edit", id: item.id })} label={t.settings.editTemplate} icon={<Pencil className="h-4 w-4" />} />
                    <IconButton onClick={() => remove(item.id)} label={t.settings.delete} icon={<Trash2 className="h-4 w-4" />} danger />
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <p className="text-xs text-slate-500">{t.settings.customNote}</p>

      {editing && (
        <TemplateForm
          audience={tab}
          mode={editing.mode}
          template={editingTemplate ?? newTemplate!}
          onApply={(updated) => {
            setDraft((prev) => {
              if (editing?.mode === "new") return [...prev, updated];
              return prev.some((x) => x.id === updated.id) ? prev.map((x) => (x.id === updated.id ? { ...x, ...updated } : x)) : [...prev, updated];
            });
            setDirty(true);
            setNotice(null);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white">{t.settings.deleteConfirm}</h2>
            <p className="mt-2 text-sm text-slate-300">{deleteTarget.label_ar || deleteTarget.label_en}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>{t.settings.cancel}</Button>
              <Button variant="outline" className="border-rose-400/40 text-rose-200 hover:bg-rose-500/10" onClick={confirmDelete}>{t.settings.delete}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function IconButton({
  disabled,
  onClick,
  label,
  icon,
  danger,
}: {
  disabled?: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 transition disabled:cursor-not-allowed disabled:opacity-40 ${danger ? "text-rose-300 hover:bg-rose-500/10" : "text-slate-300 hover:bg-white/10"}`}
    >
      {icon}
    </button>
  );
}

function TemplateForm({
  audience,
  template,
  mode,
  onApply,
  onClose,
}: {
  audience: TemplateAudience;
  template: StoredWhatsAppTemplate;
  mode: "new" | "edit";
  onApply: (value: WhatsAppTemplate & { id: string; audience: TemplateAudience; sortOrder: number; isActive: boolean; requires?: string[] }) => void;
  onClose: () => void;
}) {
  const { t, lang } = useLang();
  const [labelAr, setLabelAr] = useState(template.label_ar);
  const [labelEn, setLabelEn] = useState(template.label_en);
  const [bodyAr, setBodyAr] = useState(template.body_ar);
  const [bodyEn, setBodyEn] = useState(template.body_en);
  const [activeField, setActiveField] = useState<"ar" | "en">(lang === "ar" ? "ar" : "en");
  const arRef = useRef<HTMLTextAreaElement>(null);
  const enRef = useRef<HTMLTextAreaElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);

  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    labelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const error = validateWhatsAppTemplate({ body_ar: bodyAr, body_en: bodyEn }, audience);
  const errorMessage = error
    ? error.reason === "unbalanced"
      ? `${error.field === "ar" ? t.settings.bodyAr : t.settings.bodyEn}: ${t.settings.validationUnbalanced}`
      : `${error.field === "ar" ? t.settings.bodyAr : t.settings.bodyEn}: ${t.settings.validationUnknown({ placeholder: error.placeholder ?? "" })}`
    : null;

  const insertPlaceholder = (key: string) => {
    const field = activeField;
    const el = field === "ar" ? arRef.current : enRef.current;
    const current = field === "ar" ? bodyAr : bodyEn;
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const token = `{${key}}`;
    const next = current.slice(0, start) + token + current.slice(end);
    if (field === "ar") setBodyAr(next);
    else setBodyEn(next);
    setTimeout(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    }, 0);
  };

  const previewValues = audience === "school" ? PREVIEW_SCHOOL_VALUES : PREVIEW_VALUES;
  const preview = renderWhatsAppTemplate({ id: template.id, label_ar: labelAr, label_en: labelEn, body_ar: bodyAr, body_en: bodyEn }, previewValues, lang);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settings.editTemplate}
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900 p-4 shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">{mode === "new" ? t.settings.addTemplate : t.settings.editTemplate}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.settings.close}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-slate-300">
              {t.settings.labelAr}
              <input
                ref={labelRef}
                dir="rtl"
                value={labelAr}
                onChange={(e) => setLabelAr(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-teal-400/60"
              />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-slate-300">
              {t.settings.labelEn}
              <input
                dir="ltr"
                value={labelEn}
                onChange={(e) => setLabelEn(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-teal-400/60"
              />
            </label>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-slate-300">{t.settings.placeholders}</p>
            <div className="flex flex-wrap gap-1.5">
              {ALLOWED_PLACEHOLDERS[audience].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => insertPlaceholder(key)}
                  dir="ltr"
                  className="cursor-pointer rounded-lg border border-teal-400/30 bg-teal-500/10 px-2 py-1 font-mono text-xs text-teal-200 transition hover:bg-teal-500/20"
                >
                  {`{${key}}`}
                </button>
              ))}
            </div>
          </div>

          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-slate-300">
            {t.settings.bodyAr}
            <textarea
              ref={arRef}
              dir="rtl"
              rows={5}
              value={bodyAr}
              onFocus={() => setActiveField("ar")}
              onChange={(e) => setBodyAr(e.target.value)}
              className="w-full min-w-0 resize-y rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm leading-relaxed text-white outline-none focus:border-teal-400/60"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-slate-300">
            {t.settings.bodyEn}
            <textarea
              ref={enRef}
              dir="ltr"
              rows={5}
              value={bodyEn}
              onFocus={() => setActiveField("en")}
              onChange={(e) => setBodyEn(e.target.value)}
              className="w-full min-w-0 resize-y rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm leading-relaxed text-white outline-none focus:border-teal-400/60"
            />
          </label>
          <p className="text-xs text-slate-500">{t.settings.optionalHint}</p>

          {errorMessage && <p role="alert" className="text-sm font-medium text-rose-300">{errorMessage}</p>}

          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3">
            <p className="mb-1.5 text-xs font-semibold text-teal-200">{audience === "school" ? t.settings.previewSchool : t.settings.preview}</p>
            <p dir={lang === "ar" ? "rtl" : "ltr"} className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{preview}</p>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={onClose}>{t.settings.cancel}</Button>
            <Button
              disabled={!!errorMessage || !labelAr.trim() || !labelEn.trim() || !bodyAr.trim() || !bodyEn.trim()}
              onClick={() => onApply({ ...template, label_ar: labelAr.trim(), label_en: labelEn.trim(), body_ar: bodyAr.trim(), body_en: bodyEn.trim(), requires: template.requires })}
            >
              {t.settings.apply}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
