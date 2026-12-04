"use client";

import { useCallback, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faInbox, faCheck, faXmark, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export type AdminColumn = { key: string; label: string; render?: (row: any) => React.ReactNode; className?: string };

export function AdminResourceTable({
  resource,
  title,
  description,
  columns,
  statusKey = "status",
  actions = [],
  onRow,
}: {
  resource: string;
  title: string;
  description?: string;
  columns: AdminColumn[];
  statusKey?: string;
  actions?: { label: string; value: string | boolean; key?: string; tone?: "primary" | "danger" | "muted" }[];
  onRow?: (row: any) => void;
}) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    const res = await fetch(`/api/admin/resource/${resource}?${params}`);
    const data = await res.json();
    if (!res.ok) { setRows([]); setMsg(data.error || "Could not load."); return; }
    setRows(data.items || []);
  }, [resource, q]);

  useEffect(() => { load(); }, [load]);

  async function apply(id: string, patch: Record<string, unknown>) {
    setBusy(id); setMsg("");
    const res = await fetch(`/api/admin/resource/${resource}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...patch }),
    });
    const d = await res.json();
    setBusy("");
    if (!res.ok) { setMsg(d.error || "Action failed."); return; }
    setMsg("Saved. This action is recorded in the audit log.");
    load();
  }

  const filtered = (rows || []).filter((r) => (filter ? String(r[statusKey] ?? "").toLowerCase().includes(filter.toLowerCase()) : true));
  const statuses = [...new Set((rows || []).map((r) => r[statusKey]).filter(Boolean))];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-semibold">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search records…" className="h-11 pl-10" aria-label="Search" />
          </div>
          {statuses.length > 0 && (
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="sm:w-48" aria-label="Filter status">
              <option value="">All statuses</option>
              {statuses.map((s) => <option key={String(s)} value={String(s)}>{String(s).replace(/_/g, " ")}</option>)}
            </select>
          )}
        </div>
        {msg && <p className="mt-2 text-[0.76rem] text-accent">{msg}</p>}
      </div>

      {rows === null ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FontAwesomeIcon icon={faInbox} className="h-5 w-5 text-muted" />
          <p className="mt-2 text-sm text-muted">No records found.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  {columns.map((c) => <th key={c.key} className={c.className}>{c.label}</th>)}
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className={onRow ? "cursor-pointer" : ""} onClick={() => onRow?.(row)}>
                    {columns.map((c) => (
                      <td key={c.key} className={c.className}>
                        {c.render ? c.render(row) : typeof row[c.key] === "string" && row[c.key].length > 90 ? `${row[c.key].slice(0, 90)}…` : (row[c.key] ?? "—")}
                      </td>
                    ))}
                    <td className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {actions.map((a) => (
                          <button
                            key={a.label + a.value}
                            disabled={busy === row.id}
                            onClick={(e) => { e.stopPropagation(); apply(row.id, { [a.key || "status"]: a.value }); }}
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-[0.66rem] font-semibold transition-colors",
                              a.tone === "danger" ? "border-danger/30 text-danger hover:bg-danger/10" : "border-border text-muted hover:border-accent/40 hover:text-accent"
                            )}
                          >
                            {busy === row.id ? <FontAwesomeIcon icon={faSpinner} spin className="h-2.5 w-2.5" /> : a.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function StatusBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    approved: "badge-mint", completed: "badge-mint", resolved: "badge-mint", paid: "badge-mint",
    pending: "badge-accent", under_review: "badge-accent", investigating: "badge-accent",
    rejected: "text-danger", open: "",
  };
  return (
    <span className={cn("badge capitalize", map[value])}>
      {value === "approved" && <FontAwesomeIcon icon={faCheck} className="h-2 w-2" />}
      {value === "rejected" && <FontAwesomeIcon icon={faXmark} className="h-2 w-2" />}
      {String(value || "—").replace(/_/g, " ")}
    </span>
  );
}
