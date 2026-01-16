import { useEffect, useMemo, useState } from "react";
import { api } from "../../../api";
import type { DocumentItem } from "../../../api/mock/db";
import { Link } from "react-router-dom";
import { ShareDialog } from "../components/ShareDialog";
import { UploadDialog } from "../components/UploadDialog";

export function DocumentsPage() {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [q, setQ] = useState("");
  const [owner, setOwner] = useState<"all" | "me" | "shared">("all");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [openUpload, setOpenUpload] = useState(false);
  const [shareDoc, setShareDoc] = useState<DocumentItem | null>(null);

  async function load() {
    setErr(null);
    setLoading(true);
    try {
      const res = await api.documents.list({ q, owner });
      setDocs(res);
    } catch (e: any) {
      setErr(e?.message ?? "Load failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => docs, [docs]);

  return (
    <div className="space-y-4">
      <div className="bg-white border rounded-xl p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Tài liệu</h2>
            <p className="text-sm text-slate-600">Upload / Download / Share / Permission / Search</p>
          </div>
          <button onClick={() => setOpenUpload(true)} className="px-4 py-2 rounded bg-slate-900 text-white">
            Upload
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <input
            className="border rounded px-3 py-2 w-72"
            placeholder="Tìm kiếm theo tên, mô tả, tag…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select className="border rounded px-3 py-2" value={owner} onChange={(e) => setOwner(e.target.value as any)}>
            <option value="all">Tất cả</option>
            <option value="me">Của tôi</option>
            <option value="shared">Được chia sẻ</option>
          </select>
          <button onClick={load} className="px-3 py-2 rounded border bg-white">
            Search
          </button>
        </div>

        {err && <div className="mt-3 p-3 rounded bg-red-50 text-red-700 text-sm">{err}</div>}
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b text-sm text-slate-600">{loading ? "Đang tải..." : `${filtered.length} tài liệu`}</div>

        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-4 py-3">Tên</th>
              <th className="text-left px-4 py-3">Tags</th>
              <th className="text-left px-4 py-3">Updated</th>
              <th className="text-right px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="px-4 py-3">
                  <Link className="font-medium text-slate-900 hover:underline" to={`/documents/${d.id}`}>
                    {d.title}
                  </Link>
                  <div className="text-xs text-slate-500">
                    {d.mime} · {(d.size / 1024).toFixed(0)}KB
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {d.tags.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{new Date(d.updatedAt).toLocaleString()}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    className="px-3 py-1.5 rounded border"
                    onClick={async () => {
                      try {
                        const { url } = await api.documents.download(d.id);
                        window.open(url, "_blank");
                      } catch (e: any) {
                        alert(e?.message ?? "Download failed");
                      }
                    }}
                  >
                    Download
                  </button>
                  <button className="px-3 py-1.5 rounded border" onClick={() => setShareDoc(d)}>
                    Share
                  </button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-500" colSpan={4}>
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <UploadDialog
        open={openUpload}
        onClose={() => setOpenUpload(false)}
        onUploaded={async () => {
          setOpenUpload(false);
          await load();
        }}
      />

      <ShareDialog
        doc={shareDoc}
        onClose={() => setShareDoc(null)}
        onChanged={async () => {
          setShareDoc(null);
          await load();
        }}
      />
    </div>
  );
}
