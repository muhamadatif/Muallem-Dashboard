"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";

type Subject = { id: string; key: string; labelAr: string; labelEn: string; aliases: string[]; sortOrder: number; isActive: boolean };

export default function SubjectsSettings() {
  const [items, setItems] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAr, setNewAr] = useState("");
  const [newEn, setNewEn] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/subjects?all=1");
    const data = await res.json();
    setItems(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!newAr.trim()) return;
    await fetch("/api/subjects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ labelAr: newAr.trim(), labelEn: newEn.trim() || newAr.trim() }) });
    setNewAr(""); setNewEn("");
    load();
  };

  const update = async (id: string, patch: Partial<Subject>) => {
    await fetch(`/api/subjects/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
    load();
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const a = items[index], b = items[target];
    await Promise.all([
      fetch(`/api/subjects/${a.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sortOrder: b.sortOrder }) }),
      fetch(`/api/subjects/${b.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sortOrder: a.sortOrder }) }),
    ]);
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-white">كتالوج المواد</h1>
      <div className="flex flex-wrap gap-2">
        <input value={newAr} onChange={(e) => setNewAr(e.target.value)} placeholder="اسم المادة (عربي)" className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white" />
        <input value={newEn} onChange={(e) => setNewEn(e.target.value)} placeholder="Name (English)" className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white" />
        <button onClick={add} className="inline-flex items-center gap-1 rounded-xl bg-teal-500 px-3 py-2 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> إضافة</button>
      </div>
      {loading ? <p className="text-slate-400">جارٍ التحميل…</p> : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr><th className="px-3 py-2 text-start">المادة (عربي)</th><th className="px-3 py-2 text-start">Name (EN)</th><th className="px-3 py-2">مفعّلة</th><th className="px-3 py-2">ترتيب</th><th className="px-3 py-2">إجراءات</th></tr>
            </thead>
            <tbody>
              {items.map((s, i) => (
                <tr key={s.id} className="border-t border-white/5">
                  <td className="px-3 py-2">
                    <input defaultValue={s.labelAr} onBlur={(e) => { if (e.target.value !== s.labelAr) update(s.id, { labelAr: e.target.value }); }} className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-2 py-1 text-white" />
                  </td>
                  <td className="px-3 py-2">
                    <input defaultValue={s.labelEn} onBlur={(e) => { if (e.target.value !== s.labelEn) update(s.id, { labelEn: e.target.value }); }} className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-2 py-1 text-white" />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <input type="checkbox" checked={s.isActive} onChange={(e) => update(s.id, { isActive: e.target.checked })} />
                  </td>
                  <td className="px-3 py-2 text-center text-slate-400">{s.sortOrder}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <button onClick={() => move(i, -1)} className="rounded-lg p-1 text-slate-300 hover:bg-white/10"><ArrowUp className="h-4 w-4" /></button>
                      <button onClick={() => move(i, 1)} className="rounded-lg p-1 text-slate-300 hover:bg-white/10"><ArrowDown className="h-4 w-4" /></button>
                      <button onClick={() => update(s.id, { isActive: false })} className="rounded-lg p-1 text-rose-300 hover:bg-white/10"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}