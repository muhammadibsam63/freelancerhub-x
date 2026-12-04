"use client";
import { useEffect, useState } from "react";

type Values = Record<string, unknown>;

const FIELDS: { key: string; label: string; type: "text" | "number" | "boolean" }[] = [
  { key: "branding.platformName", label: "Platform name", type: "text" },
  { key: "branding.supportEmail", label: "Support email", type: "text" },
  { key: "branding.tagline", label: "Tagline", type: "text" },
  { key: "platform.currency", label: "Currency", type: "text" },
  { key: "platform.feePercent", label: "Platform fee %", type: "number" },
  { key: "platform.autoApproveProjects", label: "Auto-approve projects", type: "boolean" },
  { key: "platform.allowRegistrations", label: "Allow registrations", type: "boolean" },
  { key: "notifications.newProject", label: "Notify on new project", type: "boolean" },
  { key: "notifications.newUser", label: "Notify on new user", type: "boolean" },
  { key: "notifications.supportTicket", label: "Notify on support ticket", type: "boolean" },
  { key: "security.requireVerifiedEmail", label: "Require verified email", type: "boolean" },
  { key: "security.sessionDays", label: "Session length (days)", type: "number" },
];

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Values>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => { setValues(d.values || {}); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  async function save(key: string, value: unknown) {
    setSaving(key); setMsg("");
    const res = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value }) });
    const d = await res.json();
    setSaving(null);
    if (!res.ok) { setMsg(d.error || "Save failed."); return; }
    setValues((v) => ({ ...v, [key]: value }));
    setMsg("Saved.");
  }

  if (loading) return <p className="text-sm text-muted">Loading settings…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">Platform settings</h1>
        <p className="mt-1 text-sm text-muted">Persisted in the database. Changes are audit logged.</p>
      </div>
      {msg && <p className="text-[0.76rem] text-accent">{msg}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => {
          const v = values[f.key];
          return (
            <div key={f.key} className="card p-4">
              <label className="mb-1.5 block text-[0.72rem] font-semibold text-muted">{f.label}</label>
              {f.type === "boolean" ? (
                <button
                  onClick={() => save(f.key, !(v === true))}
                  disabled={saving === f.key}
                  className="a-btn a-btn-sm"
                >
                  {v === true ? "Enabled" : "Disabled"}
                </button>
              ) : (
                <div className="flex gap-2">
                  <input
                    type={f.type === "number" ? "number" : "text"}
                    defaultValue={v === undefined ? "" : String(v)}
                    onBlur={(e) => {
                      const raw = e.target.value;
                      const val = f.type === "number" ? Number(raw) : raw;
                      if (val !== v) save(f.key, val);
                    }}
                  />
                </div>
              )}
              <div className="mt-1 text-[0.66rem] text-faint">{f.key}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
