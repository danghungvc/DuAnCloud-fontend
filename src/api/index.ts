import { mockApi } from "./mock/mockApi";
import { httpApi } from "./http/httpApi";

const mode = import.meta.env.VITE_API_MODE ?? "mock"; // "mock" | "http"
export const api = mode === "http" ? httpApi : mockApi;
