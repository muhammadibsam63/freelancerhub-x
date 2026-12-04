"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft, faCircleCheck, faCloudArrowUp, faComments, faFileLines,
  faListCheck, faMessage, faPlus, faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

const COLUMNS: { key: string; label: string }[] = [
  { key: "todo", label: "To do" },
  { key: "in_progress", label: "In progress" },
  { key: "done", label: "Done" },
];

export default function WorkspacePage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [task, setTask] = useState("");
  const [busy, setBusy] = useState(false);
  const [deliverable, setDeliverable] = useState({ title: "", description: "", fileUrl: "" });
  const [showDeliverable, setShowDeliverable] = useState(false);
  const [tab, setTab] = useState<"board" | "files" | "activity">("board");

  const load = useCallback(async () => {
    const res = await fetch(`/api/workspace/${id}`);
    const d = await res.json();
    if (!res.ok) { setError(d.error || "Workspace unavailable"); return; }
    setData(d);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim()) return;
    setBusy(true);
    await fetch(`/api/workspace/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: task }) });
    setTask(""); setBusy(false); load();
  }

  async function moveTask(taskId: string, status: string) {
    await fetch(`/api/workspace/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId, status }) });
    load();
  }

  async function submitDeliverable(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await fetch("/api/deliverables", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...deliverable, contractId: id }) });
    setShowDeliverable(false); setDeliverable({ title: "", description: "", fileUrl: "" }); setBusy(false); load();
  }

  if (error) return <div className="shell py-24 text-center"><h1 className="display-lg">{error}</h1><Link href="/dashboard" className="btn btn-primary mt-6">Back to dashboard</Link></div>;
  if (!data) return <div className="shell space-y-4 py-10"><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-72 rounded-2xl" /></div>;

  const { contract, project, client, freelancer, tasks, deliverables, activity } = data;

  return (
    <div className="min-h-screen bg-midnight/30">
      <div className="border-b border-border bg-background/70">
        <div className="shell py-6">
          <Link href="/dashboard/workspaces" className="inline-flex items-center gap-2 font-ui text-xs text-muted hover:text-foreground">
            <FontAwesomeIcon icon={faArrowLeft} className="h-2.5 w-2.5" /> Workspaces
          </Link>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight">{contract.title}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                <span>{client?.name} → {freelancer?.name}</span>
                <span className="badge">{contract.status.replace("_", " ")}</span>
                <span className="badge badge-accent">${Number(contract.amount).toLocaleString()}</span>
              </div>
            </div>
            <Link href="/messages" className="btn btn-secondary btn-sm"><FontAwesomeIcon icon={faMessage} className="h-2.5 w-2.5" /> Discussion</Link>
          </div>
        </div>
      </div>

      <div className="shell grid gap-5 py-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className="flex gap-1 rounded-xl border border-border bg-surface p-1">
            {[{ k: "board", l: "Task board", i: faListCheck }, { k: "files", l: "Deliverables", i: faCloudArrowUp }, { k: "activity", l: "Activity", i: faComments }].map((t) => (
              <button key={t.k} onClick={() => setTab(t.k as any)} className={cn("flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 font-ui text-xs font-medium transition-colors", tab === t.k ? "bg-accent/12 text-accent" : "text-muted hover:text-foreground")}>
                <FontAwesomeIcon icon={t.i} className="h-2.5 w-2.5" /> {t.l}
              </button>
            ))}
          </div>

          {tab === "board" && (
            <section className="card p-5">
              <form onSubmit={addTask} className="flex gap-2">
                <input value={task} onChange={(e) => setTask(e.target.value)} placeholder="Add a task and press enter…" aria-label="New workspace task" />
                <button type="submit" disabled={busy} className="btn btn-primary btn-sm shrink-0"><FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" /> Add</button>
              </form>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {COLUMNS.map((col) => (
                  <div key={col.key} className="rounded-xl bg-surface-2/50 p-2">
                    <div className="flex items-center justify-between px-1.5 py-1">
                      <span className="font-ui text-[0.66rem] font-bold uppercase tracking-[0.12em] text-muted">{col.label}</span>
                      <span className="text-[0.62rem] text-muted">{tasks.filter((t: any) => t.status === col.key).length}</span>
                    </div>
                    <div className="mt-1 space-y-1.5">
                      {tasks.filter((t: any) => t.status === col.key).map((t: any) => (
                        <div key={t.id} className="rounded-lg border border-border bg-surface p-2.5">
                          <div className="text-[0.78rem] leading-snug">{t.title}</div>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {COLUMNS.filter((c) => c.key !== t.status).map((c) => (
                              <button key={c.key} onClick={() => moveTask(t.id, c.key)} className="rounded border border-border px-1.5 py-0.5 text-[0.6rem] text-muted hover:border-accent/40 hover:text-accent">
                                {c.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      {tasks.filter((t: any) => t.status === col.key).length === 0 && <p className="px-1.5 py-2 text-[0.68rem] text-muted">Empty</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === "files" && (
            <section className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-semibold">Deliverables</h2>
                <button onClick={() => setShowDeliverable((s) => !s)} className="btn btn-primary btn-sm"><FontAwesomeIcon icon={faCloudArrowUp} className="h-2.5 w-2.5" /> Submit</button>
              </div>
              {showDeliverable && (
                <form onSubmit={submitDeliverable} className="mt-4 space-y-2 rounded-xl border border-border bg-surface-2/40 p-4">
                  <input required placeholder="Deliverable title" value={deliverable.title} onChange={(e) => setDeliverable({ ...deliverable, title: e.target.value })} />
                  <textarea rows={3} placeholder="Notes for the client" value={deliverable.description} onChange={(e) => setDeliverable({ ...deliverable, description: e.target.value })} />
                  <input placeholder="File or repository URL" value={deliverable.fileUrl} onChange={(e) => setDeliverable({ ...deliverable, fileUrl: e.target.value })} />
                  <button type="submit" disabled={busy} className="btn btn-primary btn-sm">Submit deliverable</button>
                </form>
              )}
              <div className="mt-4 space-y-2">
                {deliverables.length === 0 && <p className="text-sm text-muted">No deliverables submitted yet.</p>}
                {deliverables.map((d: any) => (
                  <div key={d.id} className="rounded-xl border border-border p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-ui text-sm font-medium">{d.title}</div>
                        <p className="mt-0.5 text-[0.78rem] text-muted">{d.description}</p>
                      </div>
                      <span className="badge shrink-0">{d.status.replace("_", " ")}</span>
                    </div>
                    {d.fileUrl && <a href={d.fileUrl} target="_blank" rel="noreferrer noopener" className="mt-2 block truncate text-[0.72rem] text-accent">{d.fileUrl}</a>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === "activity" && (
            <section className="card p-5">
              <h2 className="font-heading text-base font-semibold">Activity history</h2>
              <ol className="mt-4 space-y-4 border-l border-border pl-5">
                {activity.map((a: any, i: number) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[27px] top-1 h-2 w-2 rounded-full bg-accent" />
                    <div className="text-[0.82rem] font-medium">{a.label}</div>
                    <div className="text-[0.7rem] text-muted">{a.detail} · {new Date(a.at).toLocaleString()}</div>
                  </li>
                ))}
                {activity.length === 0 && <p className="text-sm text-muted">No activity recorded yet.</p>}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-heading text-sm font-semibold"><FontAwesomeIcon icon={faFileLines} className="h-3 w-3 text-accent" /> Milestones</h2>
            <div className="mt-3 space-y-2">
              {(contract.milestones || []).length === 0 && <p className="text-[0.78rem] text-muted">No milestones defined on this contract.</p>}
              {(contract.milestones || []).map((m: any, i: number) => (
                <div key={i} className="flex items-start gap-2 rounded-lg border border-border bg-surface-2/40 p-2.5">
                  <FontAwesomeIcon icon={faCircleCheck} className={cn("mt-0.5 h-3 w-3", m.status === "completed" ? "text-mint" : "text-muted/40")} />
                  <div className="min-w-0">
                    <div className="text-[0.78rem] font-medium">{m.title}</div>
                    <div className="text-[0.66rem] text-muted">${Number(m.amount || 0).toLocaleString()} · {m.status || "pending"}{m.dueDate ? ` · ${m.dueDate}` : ""}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {project && (
            <div className="card p-5">
              <h2 className="font-heading text-sm font-semibold">Project</h2>
              <Link href={`/projects/${project.id}`} className="mt-1 block font-ui text-[0.82rem] font-medium text-accent">{project.title}</Link>
              <p className="mt-2 line-clamp-4 text-[0.78rem] leading-relaxed text-muted">{project.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">{project.skills?.slice(0, 5).map((s: string) => <span key={s} className="badge text-[0.6rem]">{s}</span>)}</div>
            </div>
          )}

          <div className="rounded-xl border border-border bg-surface/50 p-4 text-[0.74rem] leading-relaxed text-muted">
            <FontAwesomeIcon icon={faShieldHalved} className="mr-1.5 h-3 w-3 text-mint" />
            Workspace access is limited to the client, the awarded freelancer and administrators. Payments remain sandbox records.
          </div>
        </aside>
      </div>
    </div>
  );
}
