import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export function LoginPage() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@corp.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border rounded-xl p-6">
        <h1 className="text-xl font-semibold">Đăng nhập</h1>
        <p className="text-sm text-slate-600 mt-1">Chào mừng quay lại hệ thống quản lý tài liệu.</p>

        {error && <div className="mt-4 p-3 rounded bg-red-50 text-red-700 text-sm">{error}</div>}

        <div className="mt-5 space-y-3">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input className="mt-1 w-full border rounded px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Mật khẩu</label>
            <input type="password" className="mt-1 w-full border rounded px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <button
            disabled={loading}
            onClick={async () => {
              setError(null);
              setLoading(true);
              try {
                await login(email.trim(), password);
                nav("/");
              } catch (e: any) {
                setError(e?.message ?? "Đăng nhập thất bại");
              } finally {
                setLoading(false);
              }
            }}
            className="w-full mt-2 rounded bg-slate-900 text-white py-2 disabled:opacity-60"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <p className="text-sm text-slate-600">
            Chưa có tài khoản? <Link className="text-slate-900 font-medium" to="/register">Đăng ký</Link>
          </p>

          <div className="text-xs text-slate-500 mt-3">
            Tài khoản test: <b>admin@corp.com / 123456</b>
          </div>
        </div>
      </div>
    </div>
  );
}
