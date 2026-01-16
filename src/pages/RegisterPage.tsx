import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export function RegisterPage() {
  const nav = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border rounded-xl p-6">
        <h1 className="text-xl font-semibold">Đăng ký</h1>
        <p className="text-sm text-slate-600 mt-1">Tạo tài khoản để sử dụng hệ thống.</p>

        {error && <div className="mt-4 p-3 rounded bg-red-50 text-red-700 text-sm">{error}</div>}

        <div className="mt-5 space-y-3">
          <div>
            <label className="text-sm font-medium">Họ tên</label>
            <input className="mt-1 w-full border rounded px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input className="mt-1 w-full border rounded px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Mật khẩu</label>
            <input type="password" className="mt-1 w-full border rounded px-3 py-2" value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Nhập lại mật khẩu</label>
            <input type="password" className="mt-1 w-full border rounded px-3 py-2" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          </div>

          <button
            disabled={loading}
            onClick={async () => {
              setError(null);
              if (!name.trim()) return setError("Vui lòng nhập họ tên");
              if (!email.trim()) return setError("Vui lòng nhập email");
              if (pw.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự");
              if (pw !== pw2) return setError("Mật khẩu nhập lại không khớp");

              setLoading(true);
              try {
                await register(name.trim(), email.trim(), pw);
                nav("/");
              } catch (e: any) {
                setError(e?.message ?? "Đăng ký thất bại");
              } finally {
                setLoading(false);
              }
            }}
            className="w-full mt-2 rounded bg-slate-900 text-white py-2 disabled:opacity-60"
          >
            {loading ? "Đang tạo..." : "Tạo tài khoản"}
          </button>

          <p className="text-sm text-slate-600">
            Đã có tài khoản? <Link className="text-slate-900 font-medium" to="/login">Đăng nhập</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
