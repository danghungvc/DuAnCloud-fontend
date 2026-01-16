import { useEffect, useMemo, useState } from "react";
import { api } from "../../../api";
import type { DocumentItem, PermissionCode } from "../../../api/mock/db";

const ALL_PERMS: PermissionCode[] = ["VIEW", "DOWNLOAD", "EDIT", "DELETE", "SHARE"];

export function ShareDialog({
  doc,
  onClose,
  onChanged
}: {
  doc: DocumentItem | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [users, setUsers] = useState<Array<{ id: string; name: string; email: string; role: any }>>([]);
  const [subjectType, setSubjectType] = useState<"USER" | "ROLE">("USER");
  const [subjectId, setSubjectId] = useState("");
  const [perms, setPerms] = useState<PermissionCode[]>(["VIEW"]);
  const [acl, setAcl] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!doc) return;
    api.users.list().then(setUsers);
    api.permissions.listAcl(doc.id).then(setAcl);
  }, [doc]);

  const roleOptions = useMemo(() => ["ADMIN", "MANAGER", "EMPLOYEE"], []);

  if (!doc) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Chia sẻ & Phân quyền</h3>
            <p className="text-sm text-slate-600">{doc.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-600">
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded-lg p-3">
            <div className="font-medium text-sm">Cấp quyền</div>

            <div className="mt-3 flex gap-2">
              <select className="border rounded px-2 py-2" value={subjectType} onChange={(e) => setSubjectType(e.target.value as any)}>
                <option value="USER">User</option>
                <option value="ROLE">Role</option>
              </select>

              {subjectType === "USER" ? (
                <select className="border rounded px-2 py-2 flex-1" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">-- Chọn user --</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              ) : (
                <select className="border rounded px-2 py-2 flex-1" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">-- Chọn role --</option>
                  {roleOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="mt-3">
              <div className="text-sm font-medium">Quyền</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_PERMS.map((p) => {
                  const active = perms.includes(p);
                  return (
                    <button
                      key={p}
                      className={`px-3 py-1.5 rounded border text-sm ${active ? "bg-slate-900 text-white" : "bg-white"}`}
                      onClick={() => setPerms((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]))}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button className="px-4 py-2 rounded border" onClick={onClose}>
                Đóng
              </button>
              <button
                disabled={loading}
                className="px-4 py-2 rounded bg-slate-900 text-white disabled:opacity-60"
                onClick={async () => {
                  if (!subjectId) return alert("Chọn user/role trước");
                  if (perms.length === 0) return alert("Chọn ít nhất 1 quyền");
                  setLoading(true);
                  try {
                    await api.permissions.grant({ documentId: doc.id, subjectType, subjectId, permissions: perms });
                    const nextAcl = await api.permissions.listAcl(doc.id);
                    setAcl(nextAcl);
                    onChanged();
                  } catch (e: any) {
                    alert(e?.message ?? "Grant failed");
                  } finally {
                    setLoading(false);
                  }
                }}
              >
                {loading ? "Đang lưu..." : "Cấp quyền"}
              </button>
            </div>
          </div>

          <div className="border rounded-lg p-3">
            <div className="font-medium text-sm">Danh sách quyền hiện tại</div>
            <div className="mt-3 space-y-2">
              {acl.map((a, idx) => (
                <div key={idx} className="border rounded p-2 text-sm flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">
                      {a.subjectType}: {a.subjectId}
                    </div>
                    <div className="text-slate-600">{a.permissions.join(", ")}</div>
                  </div>
                  <button
                    className="px-3 py-1.5 rounded border"
                    onClick={async () => {
                      await api.permissions.revoke({ documentId: doc.id, subjectType: a.subjectType, subjectId: a.subjectId });
                      const nextAcl = await api.permissions.listAcl(doc.id);
                      setAcl(nextAcl);
                    }}
                  >
                    Revoke
                  </button>
                </div>
              ))}
              {acl.length === 0 && <div className="text-slate-500 text-sm">Chưa có quyền chia sẻ nào</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
