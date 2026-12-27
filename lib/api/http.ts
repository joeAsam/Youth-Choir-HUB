import type { AuthError } from "@supabase/supabase-js";
import { supabase } from "../supabase";
import {
  ApiError,
  type Announcement,
  type AttendanceStatus,
  type AttendanceSummary,
  type Choir,
  type Due,
  type DueInput,
  type EventKind,
  type Member,
  type MemberStatus,
  type MyDue,
  type Payment,
  type Recording,
  type Rehearsal,
  type RehearsalInput,
  type RsvpStatus,
  type Song,
  type SongInput,
  type VoicePart,
} from "../types";
import type { ChoirApi } from "./contract";

/*
 * The real backend. Supabase signs people in and keeps the session fresh; everything else
 * comes from the FastAPI server at NEXT_PUBLIC_API_URL. This file is the only place that
 * knows the backend's names (snake_case, admin/member, events), which are listed in API.md.
 */

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

/* Requests ------------------------------------------------------------------ */

async function accessToken() {
  const { data } = await supabase().auth.getSession();
  return data.session?.access_token ?? null;
}

/** FastAPI sends `detail` as a sentence, or as a list of problems when validation fails. */
function problem(detail: unknown, status: number) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg).replace(/^Value error, /, "");
  return `Request failed (${status}).`;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = await accessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, problem(data?.detail, response.status));
  return data as T;
}

const PAGE = 100;

/** Lists come in pages of up to 100; this collects them all. */
async function all<T>(path: string): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const page = await request<{ data: T[]; count: number }>("GET", `${path}${path.includes("?") ? "&" : "?"}limit=${PAGE}&offset=${rows.length}`);
    rows.push(...page.data);
    if (!page.data.length || rows.length >= page.count) return rows;
  }
}

/**
 * Renames the fields present in `source` for a request. A field that is there but undefined was
 * cleared in a form, so it's sent as null; a field that isn't there is left out.
 */
function rename<T extends object>(source: T, names: Partial<Record<keyof T, string>>) {
  const out: Record<string, unknown> = {};
  for (const [from, to] of Object.entries(names) as Array<[keyof T, string]>) {
    if (from in source) out[to] = source[from] ?? null;
  }
  return out;
}

/* Members ------------------------------------------------------------------- */

type MemberRow = {
  id: string;
  email?: string;
  full_name: string | null;
  phone?: string | null;
  voice_part: VoicePart | null;
  role: "admin" | "member";
  status?: MemberStatus;
  joined_at: string | null;
};

const toMember = (r: MemberRow): Member => ({
  id: r.id,
  name: r.full_name ?? r.email?.split("@")[0] ?? "Unnamed member",
  email: r.email ?? "",
  phone: r.phone ?? undefined,
  voicePart: r.voice_part,
  role: r.role === "admin" ? "leader" : "chorister",
  status: r.status ?? "active",
  joinedAt: r.joined_at,
});

/* Songs --------------------------------------------------------------------- */

type SongRow = {
  id: string;
  title: string;
  composer: string | null;
  arranger: string | null;
  voicing: string;
  song_key: string | null;
  tags: string[];
  created_at: string;
  // Only on a single song, not in lists
  lyrics?: string | null;
  notes?: string | null;
  sheet_music_url?: string | null;
  recordings?: Array<Omit<Recording, "label"> & { label: string | null }>;
};

const toSong = (r: SongRow): Song => ({
  id: r.id,
  title: r.title,
  composer: r.composer ?? "Unknown",
  arranger: r.arranger ?? undefined,
  voicing: r.voicing,
  key: r.song_key ?? undefined,
  tags: r.tags,
  lyrics: r.lyrics ?? undefined,
  notes: r.notes ?? undefined,
  sheetMusicUrl: r.sheet_music_url ?? undefined,
  recordings: (r.recordings ?? []).map((x) => ({ part: x.part, url: x.url, label: x.label ?? undefined })),
  addedAt: r.created_at,
});

const fromSong = (s: Partial<SongInput>) =>
  rename(s, {
    title: "title",
    composer: "composer",
    arranger: "arranger",
    voicing: "voicing",
    key: "song_key",
    tags: "tags",
    lyrics: "lyrics",
    notes: "notes",
    sheetMusicUrl: "sheet_music_url",
    recordings: "recordings",
  });

/* Schedule ------------------------------------------------------------------ */

type EventRow = {
  id: string;
  type: EventKind;
  title: string;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  description: string | null;
  status: Rehearsal["status"];
  song_ids: string[];
  my_rsvp: RsvpStatus | null;
  rsvp_counts: Record<RsvpStatus, number>;
  attendance_taken: boolean;
};

const toRehearsal = (r: EventRow): Rehearsal => ({
  id: r.id,
  kind: r.type,
  title: r.title,
  startsAt: r.starts_at,
  endsAt: r.ends_at ?? r.starts_at,
  venue: r.location ?? "",
  notes: r.description ?? undefined,
  songIds: r.song_ids,
  status: r.status,
  myRsvp: r.my_rsvp,
  rsvpCounts: r.rsvp_counts,
  attendanceTaken: r.attendance_taken,
});

const fromRehearsal = (r: Partial<RehearsalInput> & { status?: Rehearsal["status"] }) =>
  rename(r, {
    kind: "type",
    title: "title",
    startsAt: "starts_at",
    endsAt: "ends_at",
    venue: "location",
    notes: "description",
    songIds: "song_ids",
    status: "status",
  });

/* Attendance ---------------------------------------------------------------- */

type TotalsRow = { member_id: string; present: number; late: number; absent: number; excused: number; total: number };

const toSummary = ({ member_id, ...t }: TotalsRow): AttendanceSummary => ({
  ...t,
  memberId: member_id,
  rate: t.total ? (t.present + t.late) / t.total : 0,
});

/* Announcements ------------------------------------------------------------- */

type AnnouncementRow = { id: string; title: string; body: string; pinned: boolean; created_at: string; author_id: string | null; author_name: string | null };

const toAnnouncement = (r: AnnouncementRow): Announcement => ({
  id: r.id,
  title: r.title,
  body: r.body,
  pinned: r.pinned,
  createdAt: r.created_at,
  authorId: r.author_id ?? "",
  authorName: r.author_name ?? "A leader",
});

/* Dues: money arrives as text ("2000.00") so no precision is lost ------------- */

type DueRow = {
  id: string;
  title: string;
  description: string | null;
  amount: string;
  due_date: string | null;
  paid_count?: number;
  unpaid_count?: number;
  total_collected?: string;
};

const toDue = (r: DueRow): Due => ({
  id: r.id,
  title: r.title,
  description: r.description ?? undefined,
  amount: Number(r.amount),
  dueDate: r.due_date,
  totals: r.paid_count === undefined ? undefined : { paid: r.paid_count, unpaid: r.unpaid_count ?? 0, collected: Number(r.total_collected) },
});

const fromDue = (d: Partial<DueInput>) => rename(d, { title: "title", description: "description", amount: "amount", dueDate: "due_date" });

type PaymentRow = {
  member_id: string;
  full_name: string | null;
  voice_part: VoicePart | null;
  status: "paid" | "unpaid";
  amount_paid: string;
  paid_at: string | null;
  note: string | null;
};

const toPayment = (r: PaymentRow): Payment => ({
  memberId: r.member_id,
  name: r.full_name ?? "Unnamed member",
  voicePart: r.voice_part,
  paid: r.status === "paid",
  amountPaid: Number(r.amount_paid),
  paidAt: r.paid_at,
  note: r.note ?? undefined,
});

/* Signing in ---------------------------------------------------------------- */

const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password don't match an account.",
  email_not_confirmed: "Confirm your email first. We sent you a link when you signed up.",
  user_already_exists: "An account with that email already exists. Sign in instead.",
  email_exists: "An account with that email already exists. Sign in instead.",
  weak_password: "That password is too easy to guess. Try a longer one.",
  same_password: "That's already your password. Choose a different one.",
  over_email_send_rate_limit: "Too many emails sent just now. Wait a while and try again.",
  over_request_rate_limit: "Too many attempts. Wait a few minutes and try again.",
};

const authError = (e: AuthError) => new ApiError(e.status ?? 0, (e.code && AUTH_MESSAGES[e.code]) || e.message);

/** Has to be on the redirect list in Supabase: Authentication > URL Configuration. */
const returnTo = (path: string) => `${window.location.origin}${path}`;

const me = async () => toMember(await request<MemberRow>("GET", "/me"));

export const httpApi: ChoirApi = {
  async signup(input) {
    const { data, error } = await supabase().auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        emailRedirectTo: returnTo("/auth/callback"),
        // A database trigger copies these onto the new profile.
        data: { full_name: input.name.trim(), voice_part: input.voicePart, phone: input.phone?.trim() || undefined },
      },
    });
    if (error) throw authError(error);
    // With email confirmation on, Supabase answers a taken email with a user that has no identities.
    if (data.user && !data.user.identities?.length) throw new ApiError(409, AUTH_MESSAGES.user_already_exists);
    return data.session ? me() : null;
  },
  async login(email, password) {
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw authError(error);
    return me();
  },
  async loginWithGoogle() {
    const { error } = await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: returnTo("/auth/callback") } });
    if (error) throw authError(error);
  },
  async sendPasswordReset(email) {
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: returnTo("/reset-password") });
    if (error) throw authError(error);
  },
  async setPassword(password) {
    const { error } = await supabase().auth.updateUser({ password });
    if (error) throw authError(error);
  },
  onSignedOut(callback) {
    const { data } = supabase().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") callback();
    });
    return () => data.subscription.unsubscribe();
  },
  async logout() {
    // "local" signs out this device only.
    await supabase().auth.signOut({ scope: "local" });
  },
  async me() {
    if (!(await accessToken())) return null;
    try {
      return await me();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await supabase().auth.signOut({ scope: "local" });
        return null;
      }
      throw error;
    }
  },
  updateMe: async (patch) => toMember(await request("PATCH", "/me", rename(patch, { name: "full_name", phone: "phone", voicePart: "voice_part" }))),

  async choir() {
    const r = await request<{ name: string; tagline: string | null; default_venue: string }>("GET", "/choir");
    return { name: r.name, tagline: r.tagline ?? undefined, defaultVenue: r.default_venue } satisfies Choir;
  },
  members: async () => (await all<MemberRow>("/members?status=active")).map(toMember),
  pendingMembers: async () => (await all<MemberRow>("/members/pending")).map(toMember),
  async updateMember(id, { role, voicePart, status }) {
    // JSON drops the undefined ones.
    const body = { role: role && (role === "leader" ? "admin" : "member"), voice_part: voicePart, status };
    return toMember(await request("PATCH", `/members/${id}`, body));
  },

  async songs(query) {
    const params = new URLSearchParams();
    if (query?.q?.trim()) params.set("search", query.q.trim());
    if (query?.tag) params.set("tag", query.tag);
    return (await all<SongRow>(`/songs${params.size ? `?${params}` : ""}`)).map(toSong);
  },
  song: async (id) => toSong(await request("GET", `/songs/${id}`)),
  createSong: async (input) => toSong(await request("POST", "/songs", fromSong(input))),
  updateSong: async (id, patch) => toSong(await request("PATCH", `/songs/${id}`, fromSong(patch))),
  deleteSong: (id) => request("DELETE", `/songs/${id}`),

  rehearsals: async (when) => (await all<EventRow>(`/events?when=${when}`)).map(toRehearsal),
  rehearsal: async (id) => toRehearsal(await request("GET", `/events/${id}`)),
  createRehearsal: async (input) => toRehearsal(await request("POST", "/events", fromRehearsal(input))),
  updateRehearsal: async (id, patch) => toRehearsal(await request("PATCH", `/events/${id}`, fromRehearsal(patch))),
  setRsvp: async (id, status) => toRehearsal(await request("PUT", `/events/${id}/rsvp`, { status })),

  async attendance(id) {
    // The register lists everyone, with a null status for anyone not marked yet.
    const rows = await all<{ member_id: string; status: AttendanceStatus | null }>(`/events/${id}/attendance`);
    return rows.flatMap((r) => (r.status ? [{ memberId: r.member_id, status: r.status }] : []));
  },
  async saveAttendance(id, records) {
    await request("PUT", `/events/${id}/attendance`, { records: records.map((r) => ({ member_id: r.memberId, status: r.status })) });
    return records;
  },
  attendanceSummary: async () => (await request<{ data: TotalsRow[] }>("GET", "/attendance/members")).data.map(toSummary),
  async myAttendance() {
    const [totals, history] = await Promise.all([
      request<TotalsRow>("GET", "/me/attendance/summary"),
      all<{ event_id: string; event_title: string; starts_at: string; status: AttendanceStatus }>("/me/attendance"),
    ]);
    return {
      summary: toSummary(totals),
      history: history.map((h) => ({ rehearsalId: h.event_id, title: h.event_title, startsAt: h.starts_at, status: h.status })),
    };
  },

  announcements: async () => (await all<AnnouncementRow>("/announcements")).map(toAnnouncement),
  createAnnouncement: async (input) => toAnnouncement(await request("POST", "/announcements", input)),
  updateAnnouncement: async (id, patch) => toAnnouncement(await request("PATCH", `/announcements/${id}`, patch)),
  deleteAnnouncement: (id) => request("DELETE", `/announcements/${id}`),

  async myDues() {
    const rows = await all<{ due_id: string; title: string; amount: string; due_date: string | null; status: "paid" | "unpaid"; amount_paid: string; paid_at: string | null }>("/me/dues");
    return rows.map(
      (r): MyDue => ({
        dueId: r.due_id,
        title: r.title,
        amount: Number(r.amount),
        dueDate: r.due_date,
        paid: r.status === "paid",
        amountPaid: Number(r.amount_paid),
        paidAt: r.paid_at,
      }),
    );
  },
  dues: async () => (await all<DueRow>("/dues")).map(toDue),
  createDue: async (input) => toDue(await request("POST", "/dues", fromDue(input))),
  updateDue: async (id, patch) => toDue(await request("PATCH", `/dues/${id}`, fromDue(patch))),
  deleteDue: (id) => request("DELETE", `/dues/${id}`),
  payments: async (dueId) => (await all<PaymentRow>(`/dues/${dueId}/payments`)).map(toPayment),
  setPayment: async (dueId, memberId, { paid, amountPaid, note }) =>
    toPayment(await request("PUT", `/dues/${dueId}/payments/${memberId}`, { status: paid ? "paid" : "unpaid", amount_paid: paid ? amountPaid : undefined, note })),
};
