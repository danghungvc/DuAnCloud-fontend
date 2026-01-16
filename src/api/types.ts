import type { PermissionCode, Role, DocumentItem } from "./mock/db";

export type LoginInput = { email: string; password: string };
export type RegisterInput = { name: string; email: string; password: string };

export type AuthSession = {
  accessToken: string;
  user: { id: string; name: string; email: string; role: Role };
};

export type SearchQuery = {
  q?: string;
  tags?: string[];
  mime?: string;
  owner?: "me" | "shared" | "all";
};

export type GrantPayload = {
  documentId: string;
  subjectType: "USER" | "ROLE";
  subjectId: string; // userId or role string
  permissions: PermissionCode[];
};

export interface ApiContract {
  auth: {
    login(input: LoginInput): Promise<AuthSession>;
    register(input: RegisterInput): Promise<AuthSession>;
    me(): Promise<AuthSession["user"]>;
    logout(): Promise<void>;
  };
  users: {
    list(): Promise<Array<{ id: string; name: string; email: string; role: Role }>>;
  };
  documents: {
    list(query?: SearchQuery): Promise<DocumentItem[]>;
    create(input: { title: string; description?: string; tags: string[]; file?: File | null }): Promise<DocumentItem>;
    get(id: string): Promise<DocumentItem>;
    download(id: string): Promise<{ url: string }>;
  };
  permissions: {
    listAcl(documentId: string): Promise<GrantPayload[]>;
    grant(payload: GrantPayload): Promise<void>;
    revoke(payload: { documentId: string; subjectType: "USER" | "ROLE"; subjectId: string }): Promise<void>;
    authorize(payload: { documentId: string; action: PermissionCode }): Promise<{ allow: boolean }>;
  };
}
