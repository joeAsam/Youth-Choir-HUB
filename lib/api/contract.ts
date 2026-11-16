import type {
  Announcement,
  AnnouncementInput,
  AttendanceRecord,
  AttendanceSummary,
  Choir,
  Member,
  MyAttendance,
  Rehearsal,
  RehearsalInput,
  Role,
  RsvpStatus,
  Session,
  SignupInput,
  Song,
  SongInput,
  VoicePart,
} from "../types";

/**
 * Everything the frontend asks of the backend. Two implementations exist:
 * `mock.ts` (sample data in localStorage) and `http.ts` (the teammate's REST API,
 * documented in API.md). Pages only ever call these methods.
 */
export interface ChoirApi {
  // Auth
  signup(input: SignupInput): Promise<Session>;
  login(email: string, password: string): Promise<Session>;
  logout(): Promise<void>;
  me(): Promise<Member | null>;
  updateMe(patch: Partial<Pick<Member, "name" | "phone" | "voicePart">>): Promise<Member>;

  // Choir & members
  choir(): Promise<Choir>;
  members(): Promise<Member[]>;
  updateMember(id: string, patch: { role?: Role; voicePart?: VoicePart }): Promise<Member>;

  // Songs
  songs(query?: { q?: string; tag?: string }): Promise<Song[]>;
  song(id: string): Promise<Song>;
  createSong(input: SongInput): Promise<Song>;
  updateSong(id: string, patch: Partial<SongInput>): Promise<Song>;
  deleteSong(id: string): Promise<void>;

  // Rehearsals & attendance
  rehearsals(when: "upcoming" | "past"): Promise<Rehearsal[]>;
  rehearsal(id: string): Promise<Rehearsal>;
  createRehearsal(input: RehearsalInput): Promise<Rehearsal>;
  updateRehearsal(id: string, patch: Partial<RehearsalInput> & { status?: Rehearsal["status"] }): Promise<Rehearsal>;
  setRsvp(id: string, status: RsvpStatus): Promise<Rehearsal>;
  attendance(rehearsalId: string): Promise<AttendanceRecord[]>;
  saveAttendance(rehearsalId: string, records: AttendanceRecord[]): Promise<AttendanceRecord[]>;
  attendanceSummary(): Promise<AttendanceSummary[]>;
  myAttendance(): Promise<MyAttendance>;

  // Announcements
  announcements(): Promise<Announcement[]>;
  createAnnouncement(input: AnnouncementInput): Promise<Announcement>;
  updateAnnouncement(id: string, patch: Partial<AnnouncementInput>): Promise<Announcement>;
  deleteAnnouncement(id: string): Promise<void>;
}
