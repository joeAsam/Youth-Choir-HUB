import {
  ApiError,
  type Announcement,
  type AttendanceRecord,
  type AttendanceSummary,
  type Choir,
  type Due,
  type Member,
  type Payment,
  type Rehearsal,
  type RsvpStatus,
  type Song,
} from "../types";
import type { ChoirApi } from "./contract";
import {
  DEMO_PASSWORD,
  seedAnnouncements,
  seedAttendance,
  seedChoir,
  seedDues,
  seedMembers,
  seedPending,
  seedRehearsalPlan,
  seedSongs,
} from "./seed";

/*
 * Mock backend: sample data kept in localStorage so the whole app can be clicked
 * through before the real API exists. It enforces the same rules the real API
 * should (401 when signed out, 403 for leader-only actions).
 */

type StoredRehearsal = Omit<Rehearsal, "myRsvp" | "rsvpCounts" | "attendanceTaken"> & {
  rsvps: Record<string, RsvpStatus>;
};

type Db = {
  choir: Choir;
  members: Member[];
  passwords: Record<string, string>;
  songs: Song[];
  rehearsals: StoredRehearsal[];
  attendance: Record<string, AttendanceRecord[]>;
  announcements: Omit<Announcement, "authorName">[];
  dues: Due[];
  payments: Record<string, Record<string, Pick<Payment, "paid" | "amountPaid" | "paidAt" | "note">>>;
  session: string | null;
  nextId: number;
};

const KEY = "choirhub:mock:v2";
let memory: Db | null = null;

function at(dayOffset: number, hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(Math.floor(hour), Math.round((hour % 1) * 60), 0, 0);
  return d;
}

function build(): Db {
  const rsvpPattern: Array<RsvpStatus | null> = ["going", "going", "maybe", "going", "not_going", null, "going"];
  const attendance: Db["attendance"] = {};
  const rehearsals = seedRehearsalPlan.map((plan, index) => {
    const start = at(plan.dayOffset, plan.startHour);
    const end = new Date(start.getTime() + plan.hours * 3600000);
    const rsvps: Record<string, RsvpStatus> = {};
    seedMembers.forEach((m, i) => {
      const answer = rsvpPattern[(i * 2 + index * 3) % rsvpPattern.length];
      if (answer && i > 1) rsvps[m.id] = answer;
    });
    if (plan.dayOffset < 0) attendance[plan.id] = seedAttendance(index, seedMembers);
    return {
      id: plan.id,
      kind: plan.kind ?? ("rehearsal" as const),
      title: plan.title,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      venue: plan.venue ?? seedChoir.defaultVenue,
      notes: plan.notes,
      songIds: plan.songIds,
      status: "scheduled" as const,
      rsvps,
    };
  });
  const payments: Db["payments"] = {};
  const dues = seedDues.map(({ dueInDays, paidEvery, ...due }) => {
    payments[due.id] = Object.fromEntries(
      seedMembers.map((m, i) => {
        const paid = Math.floor((i + 1) / paidEvery) > Math.floor(i / paidEvery);
        return [m.id, { paid, amountPaid: paid ? due.amount : 0, paidAt: paid ? at(-2, 12).toISOString() : null }];
      }),
    );
    return { ...due, dueDate: at(dueInDays, 12).toISOString().slice(0, 10) };
  });
  const members = [...seedMembers, ...seedPending];
  return {
    choir: seedChoir,
    members,
    dues,
    payments,
    passwords: Object.fromEntries(members.map((m) => [m.id, DEMO_PASSWORD])),
    songs: seedSongs,
    rehearsals,
    attendance,
    announcements: seedAnnouncements,
    session: null,
    nextId: 100,
  };
}

function load(): Db {
  if (memory) return memory;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return (memory = JSON.parse(raw) as Db);
  } catch {
    /* storage unavailable: keep the data in memory for this page view */
  }
  return (memory = build());
}

function save(db: Db) {
  memory = db;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* see load() */
  }
}

/** Wipes the mock data back to the samples (used by the "Reset demo data" button). */
export function resetMockData() {
  memory = null;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 160));
const id = (db: Db, prefix: string) => `${prefix}${(db.nextId += 1)}`;

function current(db: Db): Member {
  const member = db.members.find((m) => m.id === db.session);
  if (!member) throw new ApiError(401, "Sign in to continue.");
  return member;
}

function leader(db: Db): Member {
  const member = current(db);
  if (member.role !== "leader") throw new ApiError(403, "Only choir leaders can do that.");
  return member;
}

const dueTotals = (db: Db, due: Due): Due => {
  const rows = Object.values(db.payments[due.id] ?? {});
  const paid = rows.filter((p) => p.paid);
  return { ...due, totals: { paid: paid.length, unpaid: rows.length - paid.length, collected: paid.reduce((sum, p) => sum + p.amountPaid, 0) } };
};

function find<T extends { id: string }>(list: T[], itemId: string, what: string): T {
  const item = list.find((x) => x.id === itemId);
  if (!item) throw new ApiError(404, `That ${what} doesn't exist any more.`);
  return item;
}

function present(db: Db, r: StoredRehearsal, me: Member): Rehearsal {
  const { rsvps, ...rest } = r;
  const rsvpCounts = { going: 0, maybe: 0, not_going: 0 };
  Object.values(rsvps).forEach((status) => (rsvpCounts[status] += 1));
  return { ...rest, myRsvp: rsvps[me.id] ?? null, rsvpCounts, attendanceTaken: !!db.attendance[r.id] };
}

function summarise(db: Db, memberId: string): AttendanceSummary {
  const summary: AttendanceSummary = { memberId, present: 0, late: 0, absent: 0, excused: 0, total: 0, rate: 0 };
  Object.values(db.attendance).forEach((records) => {
    const record = records.find((x) => x.memberId === memberId);
    if (!record) return;
    summary[record.status] += 1;
    summary.total += 1;
  });
  summary.rate = summary.total ? (summary.present + summary.late) / summary.total : 0;
  return summary;
}

export const mockApi: ChoirApi = {
  async signup(input) {
    await pause();
    const db = load();
    const email = input.email.trim().toLowerCase();
    if (db.members.some((m) => m.email === email)) throw new ApiError(409, "An account with that email already exists. Sign in instead.");
    if (input.password.length < 8) throw new ApiError(422, "Use a password of at least 8 characters.");
    const member: Member = {
      id: id(db, "m"),
      name: input.name.trim(),
      email,
      phone: input.phone?.trim() || undefined,
      voicePart: input.voicePart,
      role: "chorister",
      status: "pending",
      joinedAt: null,
    };
    db.members.push(member);
    db.passwords[member.id] = input.password;
    db.session = member.id;
    save(db);
    return member;
  },

  async login(email, password) {
    await pause();
    const db = load();
    const member = db.members.find((m) => m.email === email.trim().toLowerCase());
    if (!member || db.passwords[member.id] !== password) throw new ApiError(401, "That email and password don't match an account.");
    db.session = member.id;
    save(db);
    return member;
  },

  /** Signs in as the sample newcomer who used Google, so the "choose your part" step can be seen. */
  async loginWithGoogle() {
    const db = load();
    db.session = "m22";
    save(db);
    window.location.assign("/home");
  },

  async sendPasswordReset() {
    await pause();
  },

  async setPassword(password) {
    await pause();
    const db = load();
    db.passwords[current(db).id] = password;
    save(db);
  },

  onSignedOut: () => () => undefined,

  async logout() {
    const db = load();
    db.session = null;
    save(db);
  },

  async me() {
    const db = load();
    return db.members.find((m) => m.id === db.session) ?? null;
  },

  async updateMe(patch) {
    await pause();
    const db = load();
    const member = current(db);
    Object.assign(member, patch);
    save(db);
    return { ...member };
  },

  async choir() {
    return load().choir;
  },

  async members() {
    await pause();
    const db = load();
    current(db);
    return db.members.filter((m) => m.status === "active").sort((a, b) => a.name.localeCompare(b.name));
  },

  async pendingMembers() {
    await pause();
    const db = load();
    leader(db);
    return db.members.filter((m) => m.status === "pending");
  },

  async updateMember(memberId, patch) {
    await pause();
    const db = load();
    const me = leader(db);
    const member = find(db.members, memberId, "member");
    if (member.id === me.id && patch.role === "chorister" && db.members.filter((m) => m.role === "leader").length === 1) {
      throw new ApiError(422, "The choir needs at least one leader. Make someone else a leader first.");
    }
    Object.assign(member, patch);
    if (member.status === "active") member.joinedAt ??= new Date().toISOString();
    save(db);
    return { ...member };
  },

  async songs(query) {
    await pause();
    const db = load();
    current(db);
    const q = query?.q?.trim().toLowerCase();
    return db.songs
      .filter((s) => !query?.tag || s.tags.includes(query.tag))
      .filter((s) => !q || `${s.title} ${s.composer} ${s.arranger ?? ""} ${s.lyrics ?? ""}`.toLowerCase().includes(q))
      .sort((a, b) => a.title.localeCompare(b.title));
  },

  async song(songId) {
    await pause();
    const db = load();
    current(db);
    return find(db.songs, songId, "song");
  },

  async createSong(input) {
    await pause();
    const db = load();
    leader(db);
    const song: Song = { ...input, id: id(db, "s"), addedAt: new Date().toISOString() };
    db.songs.push(song);
    save(db);
    return song;
  },

  async updateSong(songId, patch) {
    await pause();
    const db = load();
    leader(db);
    const song = find(db.songs, songId, "song");
    Object.assign(song, patch);
    save(db);
    return song;
  },

  async deleteSong(songId) {
    await pause();
    const db = load();
    leader(db);
    db.songs = db.songs.filter((s) => s.id !== songId);
    db.rehearsals.forEach((r) => (r.songIds = r.songIds.filter((x) => x !== songId)));
    save(db);
  },

  async rehearsals(when) {
    await pause();
    const db = load();
    const me = current(db);
    const now = Date.now();
    const list = db.rehearsals.filter((r) => (when === "upcoming" ? new Date(r.endsAt).getTime() >= now : new Date(r.endsAt).getTime() < now));
    list.sort((a, b) => (when === "upcoming" ? a.startsAt.localeCompare(b.startsAt) : b.startsAt.localeCompare(a.startsAt)));
    return list.map((r) => present(db, r, me));
  },

  async rehearsal(rehearsalId) {
    await pause();
    const db = load();
    const me = current(db);
    return present(db, find(db.rehearsals, rehearsalId, "rehearsal"), me);
  },

  async createRehearsal(input) {
    await pause();
    const db = load();
    const me = leader(db);
    if (new Date(input.endsAt) <= new Date(input.startsAt)) throw new ApiError(422, "The end time has to be after the start time.");
    const rehearsal: StoredRehearsal = { ...input, id: id(db, "r"), status: "scheduled", rsvps: {} };
    db.rehearsals.push(rehearsal);
    save(db);
    return present(db, rehearsal, me);
  },

  async updateRehearsal(rehearsalId, patch) {
    await pause();
    const db = load();
    const me = leader(db);
    const rehearsal = find(db.rehearsals, rehearsalId, "rehearsal");
    Object.assign(rehearsal, patch);
    if (new Date(rehearsal.endsAt) <= new Date(rehearsal.startsAt)) throw new ApiError(422, "The end time has to be after the start time.");
    save(db);
    return present(db, rehearsal, me);
  },

  async setRsvp(rehearsalId, status) {
    await pause();
    const db = load();
    const me = current(db);
    const rehearsal = find(db.rehearsals, rehearsalId, "rehearsal");
    rehearsal.rsvps[me.id] = status;
    save(db);
    return present(db, rehearsal, me);
  },

  async attendance(rehearsalId) {
    await pause();
    const db = load();
    leader(db);
    find(db.rehearsals, rehearsalId, "rehearsal");
    return db.attendance[rehearsalId] ?? [];
  },

  async saveAttendance(rehearsalId, records) {
    await pause();
    const db = load();
    leader(db);
    find(db.rehearsals, rehearsalId, "rehearsal");
    db.attendance[rehearsalId] = records;
    save(db);
    return records;
  },

  async attendanceSummary() {
    await pause();
    const db = load();
    leader(db);
    return db.members.filter((m) => m.status === "active").map((m) => summarise(db, m.id));
  },

  async myAttendance() {
    await pause();
    const db = load();
    const me = current(db);
    const history = db.rehearsals
      .filter((r) => db.attendance[r.id]?.some((x) => x.memberId === me.id))
      .sort((a, b) => b.startsAt.localeCompare(a.startsAt))
      .map((r) => ({
        rehearsalId: r.id,
        title: r.title,
        startsAt: r.startsAt,
        status: db.attendance[r.id].find((x) => x.memberId === me.id)!.status,
      }));
    return { summary: summarise(db, me.id), history };
  },

  async announcements() {
    await pause();
    const db = load();
    current(db);
    return db.announcements
      .map((a) => ({ ...a, authorName: db.members.find((m) => m.id === a.authorId)?.name ?? "A leader" }))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));
  },

  async createAnnouncement(input) {
    await pause();
    const db = load();
    const me = leader(db);
    const announcement = { ...input, id: id(db, "a"), authorId: me.id, createdAt: new Date().toISOString() };
    db.announcements.push(announcement);
    save(db);
    return { ...announcement, authorName: me.name };
  },

  async updateAnnouncement(announcementId, patch) {
    await pause();
    const db = load();
    leader(db);
    const announcement = find(db.announcements, announcementId, "announcement");
    Object.assign(announcement, patch);
    save(db);
    return { ...announcement, authorName: db.members.find((m) => m.id === announcement.authorId)?.name ?? "A leader" };
  },

  async deleteAnnouncement(announcementId) {
    await pause();
    const db = load();
    leader(db);
    db.announcements = db.announcements.filter((a) => a.id !== announcementId);
    save(db);
  },

  async myDues() {
    await pause();
    const db = load();
    const me = current(db);
    return db.dues.flatMap((d) => {
      const p = db.payments[d.id]?.[me.id];
      return p ? [{ dueId: d.id, title: d.title, amount: d.amount, dueDate: d.dueDate, paid: p.paid, amountPaid: p.amountPaid, paidAt: p.paidAt }] : [];
    });
  },

  async dues() {
    await pause();
    const db = load();
    const me = current(db);
    return me.role === "leader" ? db.dues.map((d) => dueTotals(db, d)) : db.dues;
  },

  async createDue(input) {
    await pause();
    const db = load();
    leader(db);
    const due: Due = { ...input, id: id(db, "d") };
    db.dues.unshift(due);
    db.payments[due.id] = Object.fromEntries(db.members.filter((m) => m.status === "active").map((m) => [m.id, { paid: false, amountPaid: 0, paidAt: null }]));
    save(db);
    return due;
  },

  async updateDue(dueId, patch) {
    await pause();
    const db = load();
    leader(db);
    const due = find(db.dues, dueId, "due");
    Object.assign(due, patch);
    save(db);
    return { ...due };
  },

  async deleteDue(dueId) {
    await pause();
    const db = load();
    leader(db);
    db.dues = db.dues.filter((d) => d.id !== dueId);
    delete db.payments[dueId];
    save(db);
  },

  async payments(dueId) {
    await pause();
    const db = load();
    leader(db);
    find(db.dues, dueId, "due");
    return Object.entries(db.payments[dueId]).map(([memberId, p]) => {
      const m = find(db.members, memberId, "member");
      return { memberId, name: m.name, voicePart: m.voicePart, ...p };
    });
  },

  async setPayment(dueId, memberId, input) {
    await pause();
    const db = load();
    leader(db);
    const due = find(db.dues, dueId, "due");
    const m = find(db.members, memberId, "member");
    const payment = {
      paid: input.paid,
      amountPaid: input.paid ? (input.amountPaid ?? due.amount) : 0,
      paidAt: input.paid ? new Date().toISOString() : null,
      note: input.note,
    };
    db.payments[dueId][memberId] = payment;
    save(db);
    return { memberId, name: m.name, voicePart: m.voicePart, ...payment };
  },
};
