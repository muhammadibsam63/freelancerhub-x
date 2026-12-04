"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminUsersPage() {
  return (
    <AdminResourceTable
      resource="users"
      title="Users"
      description="Every member account. Suspending blocks login; reactivating restores access. Role changes are audit logged."
      columns={[
        { key: "name", label: "Name", render: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[0.68rem] text-muted">{r.email}</div></div> },
        { key: "role", label: "Role", render: (r) => <span className="badge capitalize">{r.role}</span> },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "emailVerified", label: "Verified", render: (r) => <span className="badge">{r.emailVerified ? "yes" : "no"}</span> },
        { key: "createdAt", label: "Joined", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[
        { label: "Suspend", value: "suspended", tone: "danger" },
        { label: "Reactivate", value: "active" },
      ]}
    />
  );
}
