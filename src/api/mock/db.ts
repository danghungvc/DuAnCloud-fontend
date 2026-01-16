export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";

export type PermissionCode = "VIEW" | "DOWNLOAD" | "EDIT" | "DELETE" | "SHARE";

export type User = {
  id: string;
  name: string;
  email: string;
  password: string; // mock only
  role: Role;
};

export type DocumentItem = {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  mime: string;
  size: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type AclEntry = {
  id: string;
  documentId: string;
  subjectType: "USER" | "ROLE";
  subjectId: string; // userId or role string
  permissions: PermissionCode[];
};

export const mockDb: {
  users: User[];
  documents: DocumentItem[];
  acl: AclEntry[];
} = {
  users: [
    { id: "u1", name: "Admin", email: "admin@corp.com", password: "123456", role: "ADMIN" },
    { id: "u2", name: "Lan", email: "lan@corp.com", password: "123456", role: "MANAGER" },
    { id: "u3", name: "Minh", email: "minh@corp.com", password: "123456", role: "EMPLOYEE" },
    { id: "u4", name: "Huy", email: "huy@corp.com", password: "123456", role: "EMPLOYEE" }
  ],
  documents: [
    {
      id: "d1",
      title: "Quy định nhân sự 2026",
      description: "Bản cập nhật quy định nhân sự nội bộ.",
      ownerId: "u2",
      mime: "application/pdf",
      size: 1024 * 540,
      tags: ["HR", "Policy"],
      createdAt: "2026-01-01T09:00:00Z",
      updatedAt: "2026-01-05T10:00:00Z"
    },
    {
      id: "d2",
      title: "Báo cáo tài chính Q4",
      description: "Tổng hợp doanh thu/chi phí Q4.",
      ownerId: "u1",
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      size: 1024 * 820,
      tags: ["Finance", "Report"],
      createdAt: "2025-12-20T09:00:00Z",
      updatedAt: "2025-12-25T10:00:00Z"
    },
    {
      id: "d3",
      title: "Hướng dẫn sử dụng hệ thống",
      description: "Guide onboarding nhân viên mới.",
      ownerId: "u1",
      mime: "application/pdf",
      size: 1024 * 250,
      tags: ["Guide"],
      createdAt: "2026-01-10T09:00:00Z",
      updatedAt: "2026-01-10T09:00:00Z"
    }
  ],
  acl: [
    { id: "a1", documentId: "d1", subjectType: "USER", subjectId: "u2", permissions: ["VIEW","DOWNLOAD","EDIT","DELETE","SHARE"] },
    { id: "a2", documentId: "d2", subjectType: "USER", subjectId: "u1", permissions: ["VIEW","DOWNLOAD","EDIT","DELETE","SHARE"] },
    { id: "a3", documentId: "d3", subjectType: "USER", subjectId: "u1", permissions: ["VIEW","DOWNLOAD","EDIT","DELETE","SHARE"] },

    { id: "a4", documentId: "d1", subjectType: "USER", subjectId: "u3", permissions: ["VIEW","DOWNLOAD"] },

    { id: "a5", documentId: "d3", subjectType: "ROLE", subjectId: "EMPLOYEE", permissions: ["VIEW"] }
  ]
};
