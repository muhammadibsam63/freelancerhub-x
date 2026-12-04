"use client";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilm, faImage, faFile } from "@fortawesome/free-solid-svg-icons";

type MediaItem = { name: string; url: string; type: "video" | "image" | "other"; size: number };

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/admin/media").then((r) => r.json()).then((d) => { setItems(d.items || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  const fmt = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">Media library</h1>
        <p className="mt-1 text-sm text-muted">Files served from public/media. {items.length} assets.</p>
      </div>
      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center text-sm text-muted">No media files found.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((m) => (
            <div key={m.url} className="card overflow-hidden">
              <div className="aspect-video bg-surface-2">
                {m.type === "video" ? (
                  <video src={m.url} muted loop playsInline className="h-full w-full object-cover" />
                ) : m.type === "image" ? (
                  <img src={m.url} alt={m.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-muted"><FontAwesomeIcon icon={faFile} /></div>
                )}
              </div>
              <div className="flex items-center justify-between p-3">
                <div className="min-w-0">
                  <div className="truncate text-[0.78rem] font-medium">{m.name}</div>
                  <div className="text-[0.66rem] text-muted">{fmt(m.size)}</div>
                </div>
                <FontAwesomeIcon icon={m.type === "video" ? faFilm : m.type === "image" ? faImage : faFile} className="text-muted" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
