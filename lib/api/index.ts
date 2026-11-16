import type { ChoirApi } from "./contract";
import { httpApi } from "./http";
import { mockApi } from "./mock";

/** True until NEXT_PUBLIC_API_URL points at the real backend. */
export const isMock = !process.env.NEXT_PUBLIC_API_URL;

export const api: ChoirApi = isMock ? mockApi : httpApi;

export type { ChoirApi } from "./contract";
