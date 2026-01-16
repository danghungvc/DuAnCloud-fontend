import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../../api";
import type { DocumentItem } from "../../../api/mock/db";

export function DocumentDetailPage() {
  const { id } = useParams();
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.documents
      .get(id)
      .then(setDoc)
      .catch((e: any) => setErr(e?.message ?? "Load failed"));
  }, [id]);

  return (
    <div className="space-y-4">
      <div className="bg-white border rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/" className="text-sm text-slate-600 hover:underline">← Back</Link>
            <h2 className="text-lg font-semibold mt-1">Chi tiết tài liệu</h2>
          </div>
          {doc && (
            <button
              className="px-4 py-2 rounded bg-slate-900 text-white"
              onClick={async () => {
                try {
                  const { url } = await api.documents.download(doc.id);
                  window.open(url, "_blank");
                } catch (e: any) {
                  alert(e?.message ?? "Download failed");
                }
              }}
            >
              Download
            </button>
          )}
        </div>

        {err && <div className="mt-3 p-3 rounded bg-red-50 text-red-700 text-sm">{err}</div>}

        {doc && (
          <div className="mt-4 text-sm">
            <div className="font-medium text-slate-900">{doc.title}</div>
            {doc.description && <div className="text-slate-600 mt-1">{doc.description}</div>}
            <div className="text-slate-600 mt-2">
              <div>Mime: {doc.mime}</div>
              <div>Size: {(doc.size / 1024).toFixed(0)}KB</div>
              <div>Updated: {new Date(doc.updatedAt).toLocaleString()}</div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              {doc.tags.map((t) => (
                <span key={t} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">{t}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
