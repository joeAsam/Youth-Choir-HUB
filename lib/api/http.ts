import { ApiError, type Member } from "../types";
import type { ChoirApi } from "./contract";

/*
 * The real backend, as documented in API.md. Switched on by setting
 * NEXT_PUBLIC_API_URL (see .env.example). The session token returned by
 * /auth/login and /auth/signup is kept in localStorage and sent as a Bearer token.
 */

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const TOKEN_KEY = "choirhub:token";

const token = {
  get: () => {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (value: string | null) => {
    try {
      if (value) window.localStorage.setItem(TOKEN_KEY, value);
      else window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable: the session lasts for this page view only */
    }
  },
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const saved = token.get();
  if (saved) headers.Authorization = `Bearer ${saved}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data?.message ?? `Request failed (${response.status}).`);
  return data as T;
}

const query = (params: Record<string, string | undefined>) => {
  const entries = Object.entries(params).filter(([, v]) => v) as Array<[string, string]>;
  return entries.length ? `?${new URLSearchParams(entries)}` : "";
};

export const httpApi: ChoirApi = {
  async signup(input) {
    const session = await request<{ token: string; member: Member }>("POST", "/auth/signup", input);
    token.set(session.token);
    return session;
  },
  async login(email, password) {
    const session = await request<{ token: string; member: Member }>("POST", "/auth/login", { email, password });
    token.set(session.token);
    return session;
  },
  async logout() {
    await request("POST", "/auth/logout").catch(() => undefined);
    token.set(null);
  },
  async me() {
    if (!token.get()) return null;
    try {
      return await request<Member>("GET", "/me");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        token.set(null);
        return null;
      }
      throw error;
    }
  },
  updateMe: (patch) => request("PATCH", "/me", patch),

  choir: () => request("GET", "/choir"),
  members: () => request("GET", "/members"),
  updateMember: (id, patch) => request("PATCH", `/members/${id}`, patch),

  songs: (q) => request("GET", `/songs${query({ q: q?.q, tag: q?.tag })}`),
  song: (id) => request("GET", `/songs/${id}`),
  createSong: (input) => request("POST", "/songs", input),
  updateSong: (id, patch) => request("PATCH", `/songs/${id}`, patch),
  deleteSong: (id) => request("DELETE", `/songs/${id}`),

  rehearsals: (when) => request("GET", `/rehearsals${query({ when })}`),
  rehearsal: (id) => request("GET", `/rehearsals/${id}`),
  createRehearsal: (input) => request("POST", "/rehearsals", input),
  updateRehearsal: (id, patch) => request("PATCH", `/rehearsals/${id}`, patch),
  setRsvp: (id, status) => request("PUT", `/rehearsals/${id}/rsvp`, { status }),
  attendance: (id) => request("GET", `/rehearsals/${id}/attendance`),
  saveAttendance: (id, records) => request("PUT", `/rehearsals/${id}/attendance`, { records }),
  attendanceSummary: () => request("GET", "/attendance/summary"),
  myAttendance: () => request("GET", "/me/attendance"),

  announcements: () => request("GET", "/announcements"),
  createAnnouncement: (input) => request("POST", "/announcements", input),
  updateAnnouncement: (id, patch) => request("PATCH", `/announcements/${id}`, patch),
  deleteAnnouncement: (id) => request("DELETE", `/announcements/${id}`),
};
