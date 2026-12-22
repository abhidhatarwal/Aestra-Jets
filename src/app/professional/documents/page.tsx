"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { DOCUMENT_CATEGORY_LABELS } from "@/types";
import { formatDate } from "@/lib/utils";
import { Upload, Download } from "lucide-react";

export default function ProfessionalDocumentsPage() {
  const [docs, setDocs] = useState<Array<Record<string, unknown>>>([]);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState("licence");
  const [title, setTitle] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/documents");
    const d = await res.json();
    setDocs(d.documents || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF, JPEG, PNG, or WebP file.");
      return;
    }
    setUploading(true);
    setError("");
    setMessage("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    fd.append("title", title || file.name);
    if (expiryDate) fd.append("expiryDate", expiryDate);

    const res = await fetch("/api/documents", { method: "POST", body: fd });
    const out = await res.json();
    setUploading(false);
    if (!res.ok) setError(out.error || "Upload failed.");
    else {
      setMessage("Document uploaded securely. Status set to Submitted — awaiting authorised staff review.");
      setFile(null);
      setTitle("");
      setExpiryDate("");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">My Documents</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Uploaded documents remain strictly private and are never marked verified automatically.
        </p>
      </div>

      <form onSubmit={handleUpload} className="aestra-card p-6 space-y-4">
        <h2 className="font-serif text-2xl text-ivory">Upload Credential Document</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="aestra-label">Category</label>
            <select className="aestra-input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="aestra-label">Document Title</label>
            <input className="aestra-input" placeholder="e.g. DGCA ATPL Licence" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="aestra-label">Expiry Date</label>
            <input type="date" className="aestra-input" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
          <div>
            <label className="aestra-label">File (PDF/JPG/PNG/WebP ≤25MB)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="aestra-input !py-2" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
        </div>
        {message && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-3 py-2 rounded-[2px]">{message}</p>}
        {error && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">{error}</p>}
        <button type="submit" disabled={uploading} className="aestra-btn-primary">
          <Upload className="w-4 h-4" /> {uploading ? "Uploading..." : "Upload Secure Document"}
        </button>
      </form>

      <div className="aestra-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr>
              <th className="p-4">Document</th>
              <th className="p-4">Category</th>
              <th className="p-4">Expiry</th>
              <th className="p-4">Status</th>
              <th className="p-4">Notes</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {docs.map((d) => (
              <tr key={String(d.id)} className="hover:bg-forest-rich/40">
                <td className="p-4 text-ivory font-medium">{String(d.title)}</td>
                <td className="p-4 text-ivory-muted text-xs">{String(d.category).replace(/_/g, " ")}</td>
                <td className="p-4 text-ivory-muted text-xs tabular-nums">{formatDate(d.expiry_date as string | null)}</td>
                <td className="p-4"><StatusBadge status={String(d.status)} /></td>
                <td className="p-4 text-xs text-red-300">{String(d.rejection_reason || "—")}</td>
                <td className="p-4 text-right">
                  <a href={`/api/documents/${String(d.id)}/download`} className="text-xs text-gold-champagne hover:underline inline-flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
