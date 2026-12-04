"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Pie, PieChart, Cell, Legend } from "recharts";
import { Skeleton } from "@/components/ui/Skeleton";
import { Counter } from "@/components/ui/Counter";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [home, setHome] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/home").then((r) => r.json()),
    ]).then(([s, h]) => { setStats(s.stats); setHome(h); }).catch(() => {});
  }, []);

  if (!stats) return <Skeleton className="h-96 rounded-2xl" />;

  const funnel = [
    { s: "Members", v: stats.users },
    { s: "Project briefs", v: stats.projects },
    { s: "Contracts", v: stats.contracts },
    { s: "Completed", v: stats.completedContracts },
  ];
  const categories = (home?.categories || []).map((c: any) => ({ name: c.name, value: c.count }));
  const colors = ["#367BFF", "#367BFF", "#28B8F5", "#4DD9F2", "#45D6A1", "#F0ABFC", "#F59E0B", "#94A3B8"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">Platform analytics</h1>
        <p className="mt-1 text-sm text-muted">Live counts. Small numbers are honest numbers — this view never fabricates growth.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { l: "Total members", v: stats.users },
          { l: "Assessment attempts", v: stats.attempts },
          { l: "Portfolio items", v: stats.portfolios },
          { l: "Transactions", v: stats.transactions },
        ].map((k) => (
          <div key={k.l} className="card p-5">
            <div className="text-[0.64rem] uppercase tracking-[0.12em] text-muted">{k.l}</div>
            <div className="mt-1.5 font-display text-2xl font-semibold"><Counter value={k.v} /></div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Marketplace funnel</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={funnel} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs><linearGradient id="funnelFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#367BFF" stopOpacity={0.5} /><stop offset="100%" stopColor="#367BFF" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="s" tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="v" stroke="#367BFF" fill="url(#funnelFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-heading text-base font-semibold">Approved briefs by category</h2>
          <div className="mt-4 h-64">
            {categories.length === 0 ? (
              <p className="pt-16 text-center text-sm text-muted">No approved briefs yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "var(--muted)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 9, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="value" radius={[0, 5, 5, 0]}>
                    {categories.map((_: any, i: number) => <Cell key={i} fill={colors[i % colors.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
