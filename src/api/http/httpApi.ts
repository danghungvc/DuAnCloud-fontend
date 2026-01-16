import type { ApiContract } from "../types";

/**
 * Placeholder for real backend integration.
 * Implement all methods to match your backend contract.
 */
export const httpApi: ApiContract = {
  auth: {
    async login() { throw new Error("httpApi not implemented"); },
    async register() { throw new Error("httpApi not implemented"); },
    async me() { throw new Error("httpApi not implemented"); },
    async logout() { throw new Error("httpApi not implemented"); }
  },
  users: {
    async list() { throw new Error("httpApi not implemented"); }
  },
  documents: {
    async list() { throw new Error("httpApi not implemented"); },
    async create() { throw new Error("httpApi not implemented"); },
    async get() { throw new Error("httpApi not implemented"); },
    async download() { throw new Error("httpApi not implemented"); }
  },
  permissions: {
    async listAcl() { throw new Error("httpApi not implemented"); },
    async grant() { throw new Error("httpApi not implemented"); },
    async revoke() { throw new Error("httpApi not implemented"); },
    async authorize() { throw new Error("httpApi not implemented"); }
  }
};
