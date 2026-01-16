import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "../auth/ProtectedRoute";
import { DashboardLayout } from "../pages/DashboardLayout";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { DocumentsPage } from "../features/documents/pages/DocumentsPage";
import { DocumentDetailPage } from "../features/documents/pages/DocumentDetailPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DocumentsPage /> },
      { path: "documents/:id", element: <DocumentDetailPage /> }
    ]
  }
]);
