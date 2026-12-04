"use client";

import { AdminResourceTable } from "@/components/admin/AdminResourceTable";

export default function AdminCommunityPage() {
  return (
    <AdminResourceTable
      resource="community"
      title="Community moderation"
      description="Reported threads are counted automatically. Hiding removes a post from the public hub; locking prevents new replies."
      columns={[
        { key: "title", label: "Thread" },
        { key: "personName", label: "Author", render: (r) => r.personName || "—" },
        { key: "space", label: "Space" },
        { key: "reports", label: "Reports", render: (r) => <span className={r.reports ? "font-semibold text-danger" : "text-muted"}>{r.reports}</span> },
        { key: "hidden", label: "Hidden", render: (r) => <span className="badge">{r.hidden ? "yes" : "no"}</span> },
        { key: "locked", label: "Locked", render: (r) => <span className="badge">{r.locked ? "yes" : "no"}</span> },
      ]}
      statusKey="space"
      actions={[
        { label: "Hide", value: true, key: "hidden", tone: "danger" },
        { label: "Show", value: false, key: "hidden" },
        { label: "Lock", value: true, key: "locked" },
      ]}
    />
  );
}
