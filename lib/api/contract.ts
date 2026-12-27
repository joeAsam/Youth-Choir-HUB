import type {
  Announcement,
  AnnouncementInput,
  AttendanceRecord,
  AttendanceSummary,
  Choir,
  Due,
  DueInput,
  Member,
  MemberStatus,
  MyAttendance,
  MyDue,
  Payment,
  PaymentInput,
  Rehearsal,
  RehearsalInput,
  Role,
  RsvpStatus,
  SignupInput,
  Song,
  SongInput,
  VoicePart,
} from "../types";

/**
 * Everything the frontend asks of the backend. Two implementations exist:
 * `mock.ts` (sample data in localStorage) and `http.ts` (Supabase sign-in plus the
 * FastAPI backend, documented in API.md). Pages only ever call these methods.
 */
export interface ChoirApi {
  // Auth
  /** Null means the account was made but the email has to be confirmed first. */
  signup(input: SignupInput): Promise<Member | null>;
  login(email: string, password: string): Promise<Member>;
  /** Leaves the page; Google sends the browser back to /auth/callback. */
  loginWithGoogle(): Promise<void>;
  /** Emails a link to /reset-password. */
  sendPasswordReset(email: string): Promise<void>;
  setPassword(password: string): Promise<void>;
  /** Calls back when the session ends by itself, e.g. signed out in another tab. Returns an unsubscribe. */
  onSignedOut(callback: () => void): () => void;
  logout(): Promise<void>;
  me(): Promise<Member | null>;
  updateMe(patch: Partial<Pick<Member, "name" | "phone" | "voicePart">>): Promise<Member>;

  // Choir & members
  choir(): Promise<Choir>;
  /** Approved members only. */
  members(): Promise<Member[]>;
  pendingMembers(): Promise<Member[]>;
  updateMember(id: string, patch: { role?: Role; voicePart?: VoicePart; status?: MemberStatus }): Promise<Member>;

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

  // Dues
  myDues(): Promise<MyDue[]>;
  dues(): Promise<Due[]>;
  createDue(input: DueInput): Promise<Due>;
  updateDue(id: string, patch: Partial<DueInput>): Promise<Due>;
  deleteDue(id: string): Promise<void>;
  payments(dueId: string): Promise<Payment[]>;
  setPayment(dueId: string, memberId: string, input: PaymentInput): Promise<Payment>;
}
