"use client";

import { AdminResourceTable } from "@/components/admin/AdminResourceTable";

export default function AdminReviewsPage() {
  return (
    <AdminResourceTable
      resource="reviews"
      title="Reviews"
      description="Reviews are only creatable on completed contracts. Ratings below three should be reviewed for context."
      columns={[
        { key: "personName", label: "Reviewer", render: (r) => r.personName || "—" },
        { key: "rating", label: "Rating", render: (r) => <span className={r.rating <= 2 ? "font-semibold text-danger" : "font-semibold"}>{r.rating}/5</span> },
        { key: "comment", label: "Comment" },
        { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      statusKey="rating"
    />
  );
}
