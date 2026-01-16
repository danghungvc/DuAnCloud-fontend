import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const loc = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-semibold">Enterprise Docs</Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{user?.name} ({user?.role})</span>
            <button onClick={logout} className="px-3 py-1 rounded bg-slate-900 text-white">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex gap-6">
          <aside className="w-56">
            <nav className="bg-white border rounded p-2 text-sm">
              <Link className={`block px-3 py-2 rounded ${loc.pathname === "/" ? "bg-slate-100" : ""}`} to="/">
                Documents
              </Link>
            </nav>
          </aside>
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
