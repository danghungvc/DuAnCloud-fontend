import { useState } from "react";
import { api } from "../../../api";

export function UploadDialog({
  open,
  onClose,
  onUploaded
}: {
  open: boolean;
  onClose: () => void;
  onUploaded: () => void;
}) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [tags, setTags] = useState("HR,Policy");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-xl border p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Upload tài liệu</h3>
          <button onClick={onClose} className="text-slate-600">
            ✕
          </button>
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <label className="text-sm font-medium">Tiêu đề</label>
            <input className="mt-1 w-full border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Mô tả</label>
            <textarea className="mt-1 w-full border rounded px-3 py-2" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Tags (phân cách bằng dấu phẩy)</label>
            <input className="mt-1 w-full border rounded px-3 py-2" value={tags} onChange={(e) => setTags(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">File</label>
            <input className="mt-1 w-full" type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button className="px-4 py-2 rounded border" onClick={onClose}>
              Huỷ
            </button>
            <button
              disabled={loading}
              className="px-4 py-2 rounded bg-slate-900 text-white disabled:opacity-60"
              onClick={async () => {
                if (!title.trim()) return alert("Vui lòng nhập tiêu đề");
                setLoading(true);
                try {
                  await api.documents.create({
                    title: title.trim(),
                    description: desc.trim() || undefined,
                    tags: tags.split(",").map((x) => x.trim()).filter(Boolean),
                    file
                  });
                  onUploaded();
                } catch (e: any) {
                  alert(e?.message ?? "Upload failed");
                } finally {
                  setLoading(false);
                }
              }}
            >
              {loading ? "Đang upload..." : "Upload"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
