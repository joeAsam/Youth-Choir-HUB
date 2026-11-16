/*
 * Data shapes shared by the frontend and the backend. API.md documents the same
 * shapes as JSON; keep the two in step.
 */

export type VoicePart = "soprano" | "alto" | "tenor" | "bass";
export type Role = "leader" | "chorister";

export const VOICE_PARTS: VoicePart[] = ["soprano", "alto", "tenor", "bass"];

export type Member = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  voicePart: VoicePart;
  role: Role;
  /** ISO date */
  joinedAt: string;
};

export type Choir = {
  name: string;
  tagline?: string;
  defaultVenue: string;
};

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

export type Rehearsal = {
  id: string;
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

export type RehearsalInput = Pick<Rehearsal, "title" | "startsAt" | "endsAt" | "venue" | "notes" | "songIds">;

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

export type Session = { token: string; member: Member };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
