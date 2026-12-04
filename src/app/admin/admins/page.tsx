"use client";
import { AdminResourceTable, StatusBadge } from "@/components/admin/AdminResourceTable";

export default function AdminAdminsPage() {
  return (
    <AdminResourceTable
      resource="admins"
      title="Admin users"
      description="Accounts with admin or superadmin access. You cannot modify your own account from here."
      columns={[
        { key: "name", label: "Name", render: (r) => <div><div className="font-medium">{r.name}</div><div className="text-[0.68rem] text-muted">{r.email}</div></div> },
        { key: "role", label: "Role", render: (r) => <span className="badge capitalize">{r.role}</span> },
        { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      actions={[
        { label: "Suspend", value: "suspended", tone: "danger" },
        { label: "Reactivate", value: "active" },
      ]}
    />
  );
}
