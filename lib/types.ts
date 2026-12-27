/*
 * The shapes the pages work with. `lib/api/http.ts` translates them to and from what the
 * backend sends (see API.md), so pages never deal with the backend's own names.
 */

export type VoicePart = "soprano" | "alto" | "tenor" | "bass";
export type Role = "leader" | "chorister";
/** New sign-ups are pending until a leader approves them */
export type MemberStatus = "pending" | "active" | "inactive";

export const VOICE_PARTS: VoicePart[] = ["soprano", "alto", "tenor", "bass"];

export type Member = {
  id: string;
  name: string;
  email: string;
  /** Leaders see everyone's; members only see their own */
  phone?: string;
  /** Null until they choose one, e.g. straight after signing up with Google */
  voicePart: VoicePart | null;
  role: Role;
  status: MemberStatus;
  /** ISO date; null until a leader approves them */
  joinedAt: string | null;
};

export type Choir = {
  name: string;
  tagline?: string;
  defaultVenue: string;
};

/** The backend only accepts these. To change the list, edit ALLOWED_TAGS in backend/app/schemas/songs.py too. */
export const SONG_TAGS = ["Praise", "Worship", "Communion", "Christmas", "Easter", "Hymn", "Thanksgiving"];

export type RecordingPart = VoicePart | "full";

export type Recording = {
  part: RecordingPart;
  url: string;
  label?: string;
};

export type Song = {
  id: string;
  title: string;
  composer: string;
  arranger?: string;
  /** e.g. "SATB", "SSA", "SATB divisi" */
  voicing: string;
  key?: string;
  tags: string[];
  lyrics?: string;
  notes?: string;
  sheetMusicUrl?: string;
  recordings: Recording[];
  /** ISO date */
  addedAt: string;
};

export type SongInput = Omit<Song, "id" | "addedAt">;

export type RsvpStatus = "going" | "maybe" | "not_going";

export type EventKind = "rehearsal" | "service" | "program" | "other";

/** Anything on the schedule: `kind` says whether it's a rehearsal, a service or something else */
export type Rehearsal = {
  id: string;
  kind: EventKind;
  title: string;
  /** ISO date-time */
  startsAt: string;
  /** ISO date-time */
  endsAt: string;
  venue: string;
  notes?: string;
  songIds: string[];
  status: "scheduled" | "cancelled";
  /** The signed-in member's answer, if any */
  myRsvp: RsvpStatus | null;
  rsvpCounts: Record<RsvpStatus, number>;
  /** True once a leader has saved attendance */
  attendanceTaken: boolean;
};

export type RehearsalInput = Pick<Rehearsal, "kind" | "title" | "startsAt" | "endsAt" | "venue" | "notes" | "songIds">;

export type AttendanceStatus = "present" | "late" | "absent" | "excused";

export type AttendanceRecord = {
  memberId: string;
  status: AttendanceStatus;
};

export type AttendanceSummary = {
  memberId: string;
  present: number;
  late: number;
  absent: number;
  excused: number;
  /** Rehearsals with attendance taken since the member joined */
  total: number;
  /** (present + late) / total, 0–1; 0 when total is 0 */
  rate: number;
};

export type MyAttendance = {
  summary: AttendanceSummary;
  history: Array<{ rehearsalId: string; title: string; startsAt: string; status: AttendanceStatus }>;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  /** ISO date-time */
  createdAt: string;
  pinned: boolean;
};

export type AnnouncementInput = Pick<Announcement, "title" | "body" | "pinned">;

export type SignupInput = {
  name: string;
  email: string;
  password: string;
  voicePart: VoicePart;
  phone?: string;
};

export type Due = {
  id: string;
  title: string;
  description?: string;
  /** Naira */
  amount: number;
  /** ISO date */
  dueDate: string | null;
  /** Leaders only */
  totals?: { paid: number; unpaid: number; collected: number };
};

export type DueInput = Pick<Due, "title" | "description" | "amount" | "dueDate">;

export type MyDue = {
  dueId: string;
  title: string;
  amount: number;
  dueDate: string | null;
  paid: boolean;
  amountPaid: number;
  paidAt: string | null;
};

export type Payment = {
  memberId: string;
  name: string;
  voicePart: VoicePart | null;
  paid: boolean;
  amountPaid: number;
  paidAt: string | null;
  note?: string;
};

export type PaymentInput = { paid: boolean; amountPaid?: number; note?: string };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
