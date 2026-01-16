import type { ApiContract } from "../types";
import { mockDb, type PermissionCode, type DocumentItem } from "./db";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rid = (p: string) => `${p}_${Math.random().toString(16).slice(2)}`;

const LS_TOKEN = "docapp_token";
const LS_USER = "docapp_userId";

function getCurrentUser() {
  const uid = localStorage.getItem(LS_USER);
  if (!uid) return null;
  return mockDb.users.find((u) => u.id === uid) ?? null;
}

function hasPermission(userId: string, role: string, docId: string, action: PermissionCode) {
  const entries = mockDb.acl.filter((a) => a.documentId === docId);

  const userEntry = entries.find((e) => e.subjectType === "USER" && e.subjectId === userId);
  if (userEntry?.permissions.includes(action)) return true;

  const roleEntry = entries.find((e) => e.subjectType === "ROLE" && e.subjectId === role);
  if (roleEntry?.permissions.includes(action)) return true;

  return false;
}

function visibleDocsFor(userId: string, role: string) {
  return mockDb.documents.filter((d) => {
    if (d.ownerId === userId) return true;
    return hasPermission(userId, role, d.id, "VIEW");
  });
}

export const mockApi: ApiContract = {
  auth: {
    async login(input) {
      await sleep(350);
      const u = mockDb.users.find((x) => x.email === input.email && x.password === input.password);
      if (!u) throw new Error("Sai email hoặc mật khẩu");

      const token = "mock_" + rid("token");
      localStorage.setItem(LS_TOKEN, token);
      localStorage.setItem(LS_USER, u.id);

      return {
        accessToken: token,
        user: { id: u.id, name: u.name, email: u.email, role: u.role }
      };
    },
    async register(input) {
      await sleep(350);
      const exists = mockDb.users.some((x) => x.email === input.email);
      if (exists) throw new Error("Email đã tồn tại");

      const u = { id: rid("u"), name: input.name, email: input.email, password: input.password, role: "EMPLOYEE" as const };
      mockDb.users.unshift(u);

      const token = "mock_" + rid("token");
      localStorage.setItem(LS_TOKEN, token);
      localStorage.setItem(LS_USER, u.id);

      return {
        accessToken: token,
        user: { id: u.id, name: u.name, email: u.email, role: u.role }
      };
    },
    async me() {
      await sleep(120);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");
      return { id: u.id, name: u.name, email: u.email, role: u.role };
    },
    async logout() {
      await sleep(80);
      localStorage.removeItem(LS_TOKEN);
      localStorage.removeItem(LS_USER);
    }
  },

  users: {
    async list() {
      await sleep(120);
      return mockDb.users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role }));
    }
  },

  documents: {
    async list(query) {
      await sleep(250);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");

      let docs = visibleDocsFor(u.id, u.role);

      if (query?.owner === "me") docs = docs.filter((d) => d.ownerId === u.id);
      if (query?.owner === "shared") docs = docs.filter((d) => d.ownerId !== u.id);

      if (query?.q?.trim()) {
        const q = query.q.toLowerCase();
        docs = docs.filter((d) =>
          (d.title + " " + (d.description ?? "") + " " + d.tags.join(" ")).toLowerCase().includes(q)
        );
      }
      if (query?.tags?.length) {
        docs = docs.filter((d) => query.tags!.every((t) => d.tags.includes(t)));
      }
      if (query?.mime) docs = docs.filter((d) => d.mime === query.mime);

      docs = [...docs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return docs;
    },

    async create(input) {
      await sleep(350);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");

      const now = new Date().toISOString();
      const doc: DocumentItem = {
        id: rid("d"),
        title: input.title,
        description: input.description,
        ownerId: u.id,
        mime: input.file?.type || "application/octet-stream",
        size: input.file?.size || 0,
        tags: input.tags,
        createdAt: now,
        updatedAt: now
      };
      mockDb.documents.unshift(doc);

      mockDb.acl.unshift({
        id: rid("a"),
        documentId: doc.id,
        subjectType: "USER",
        subjectId: u.id,
        permissions: ["VIEW", "DOWNLOAD", "EDIT", "DELETE", "SHARE"]
      });

      return doc;
    },

    async get(id) {
      await sleep(150);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");
      const d = mockDb.documents.find((x) => x.id === id);
      if (!d) throw new Error("Không tìm thấy tài liệu");

      const canView = d.ownerId === u.id || hasPermission(u.id, u.role, d.id, "VIEW");
      if (!canView) throw new Error("Bạn không có quyền xem tài liệu này");
      return d;
    },

    async download(id) {
      await sleep(120);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");
      const d = mockDb.documents.find((x) => x.id === id);
      if (!d) throw new Error("Không tìm thấy tài liệu");

      const allow = d.ownerId === u.id || hasPermission(u.id, u.role, d.id, "DOWNLOAD");
      if (!allow) throw new Error("Bạn không có quyền tải tài liệu này");

      return { url: `https://example.com/mock-download/${id}?token=${encodeURIComponent(localStorage.getItem(LS_TOKEN) ?? "")}` };
    }
  },

  permissions: {
    async listAcl(documentId) {
      await sleep(150);
      const entries = mockDb.acl.filter((a) => a.documentId === documentId);
      return entries.map((e) => ({
        documentId,
        subjectType: e.subjectType,
        subjectId: e.subjectId,
        permissions: e.permissions
      }));
    },

    async authorize(payload) {
      await sleep(80);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");
      const d = mockDb.documents.find((x) => x.id === payload.documentId);
      if (!d) throw new Error("Không tìm thấy tài liệu");
      const allow = d.ownerId === u.id || hasPermission(u.id, u.role, d.id, payload.action);
      return { allow };
    },

    async grant(payload) {
      await sleep(200);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");

      const d = mockDb.documents.find((x) => x.id === payload.documentId);
      if (!d) throw new Error("Không tìm thấy tài liệu");
      const canShare = d.ownerId === u.id || hasPermission(u.id, u.role, d.id, "SHARE");
      if (!canShare) throw new Error("Bạn không có quyền chia sẻ tài liệu này");

      const existing = mockDb.acl.find(
        (a) =>
          a.documentId === payload.documentId &&
          a.subjectType === payload.subjectType &&
          a.subjectId === payload.subjectId
      );
      if (existing) existing.permissions = payload.permissions;
      else mockDb.acl.unshift({ id: rid("a"), ...payload });
    },

    async revoke(payload) {
      await sleep(160);
      const u = getCurrentUser();
      if (!u) throw new Error("Unauthenticated");

      const idx = mockDb.acl.findIndex(
        (a) => a.documentId === payload.documentId && a.subjectType === payload.subjectType && a.subjectId === payload.subjectId
      );
      if (idx >= 0) mockDb.acl.splice(idx, 1);
    }
  }
};
