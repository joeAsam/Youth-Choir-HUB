import type { Announcement, AttendanceRecord, AttendanceStatus, Choir, EventKind, Member, Song, VoicePart } from "../types";

/*
 * Sample data for the mock API. Dates are relative to "now" so there is always a
 * next rehearsal. Demo accounts (mock mode only, see API.md):
 *   leader     director@choir.test / rehearse
 *   chorister  ada@choir.test      / rehearse
 */

export const DEMO_PASSWORD = "rehearse";

export const seedChoir: Choir = {
  name: "Harmony Voices",
  tagline: "Community choir · Tuesdays & Saturdays",
  defaultVenue: "St. Luke's Hall, Room 2",
};

const people: Array<[string, VoicePart]> = [
  ["Grace Mensah", "soprano"],
  ["Ada Okafor", "soprano"],
  ["Lena Fischer", "soprano"],
  ["Priya Nair", "soprano"],
  ["Hana Sato", "soprano"],
  ["Esi Boateng", "soprano"],
  ["Marta Ruiz", "alto"],
  ["Joy Adeyemi", "alto"],
  ["Claire Dubois", "alto"],
  ["Noor Haddad", "alto"],
  ["Ines Ferreira", "alto"],
  ["Daniel Owusu", "tenor"],
  ["Tomás Reyes", "tenor"],
  ["Kofi Mensah", "tenor"],
  ["Elias Berg", "tenor"],
  ["Samuel Eze", "bass"],
  ["Jonah Park", "bass"],
  ["Idris Cole", "bass"],
  ["Felix Weber", "bass"],
  ["Bram Keller", "bass"],
];

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

export const seedMembers: Member[] = people.map(([name, voicePart], i) => ({
  id: `m${i + 1}`,
  name,
  email: i === 0 ? "director@choir.test" : `${name.split(" ")[0].toLowerCase()}@choir.test`,
  phone: `0803 555 ${String(1000 + i * 37).slice(-4)}`,
  voicePart,
  role: i === 0 || i === 11 ? "leader" : "chorister",
  status: "active",
  joinedAt: daysAgo(400 - i * 9),
}));

/** Waiting for a leader's approval. The second came in through Google, so has no part yet. */
export const seedPending: Member[] = [
  { id: "m21", name: "Tolu Bassey", email: "tolu@choir.test", phone: "08031234567", voicePart: "alto", role: "chorister", status: "pending", joinedAt: null },
  { id: "m22", name: "Emeka Udo", email: "emeka@choir.test", voicePart: null, role: "chorister", status: "pending", joinedAt: null },
];

export type SeedDue = { id: string; title: string; description?: string; amount: number; dueInDays: number; paidEvery: number };
export const seedDues: SeedDue[] = [
  { id: "d2", title: "Robe levy", description: "New robes for the winter concert.", amount: 7500, dueInDays: 20, paidEvery: 3 },
  { id: "d1", title: "Monthly dues", amount: 2000, dueInDays: -4, paidEvery: 1.25 },
];

const lyrics = {
  amazing: `Amazing grace! How sweet the sound
That saved a wretch like me!
I once was lost, but now am found;
Was blind, but now I see.

'Twas grace that taught my heart to fear,
And grace my fears relieved;
How precious did that grace appear
The hour I first believed.`,
  ode: `Joyful, joyful, we adore thee,
God of glory, Lord of love;
Hearts unfold like flowers before thee,
Opening to the sun above.`,
  shenandoah: `Oh Shenandoah, I long to see you,
Away, you rolling river.
Oh Shenandoah, I long to see you,
Away, I'm bound away
'Cross the wide Missouri.`,
};

export const seedSongs: Song[] = [
  { id: "s1", title: "Amazing Grace", composer: "John Newton", arranger: "Traditional, arr. for SATB", voicing: "SATB", key: "G major", tags: ["Hymn"], lyrics: lyrics.amazing, notes: "Verse 3 tenors take the melody. Breathe after 'sound', not before.", sheetMusicUrl: "", recordings: [], addedAt: daysAgo(120) },
  { id: "s2", title: "Joyful, Joyful", composer: "L. van Beethoven", arranger: "H. van Dyke", voicing: "SATB", key: "D major", tags: ["Hymn", "Praise"], lyrics: lyrics.ode, recordings: [], addedAt: daysAgo(90) },
  { id: "s3", title: "Shenandoah", composer: "American folk song", arranger: "arr. J. Erb", voicing: "SATB", key: "D♭ major", tags: [], lyrics: lyrics.shenandoah, notes: "Very legato. Altos: watch the tuning on 'river'.", recordings: [], addedAt: daysAgo(60) },
  { id: "s4", title: "Siyahamba", composer: "South African traditional", voicing: "SATB", key: "G major", tags: ["Praise"], recordings: [], addedAt: daysAgo(55) },
  { id: "s5", title: "The Lord Bless You and Keep You", composer: "John Rutter", voicing: "SATB", key: "E♭ major", tags: ["Worship"], recordings: [], addedAt: daysAgo(48) },
  { id: "s6", title: "Hallelujah Chorus", composer: "G. F. Handel", voicing: "SATB", key: "D major", tags: ["Christmas"], recordings: [], addedAt: daysAgo(40) },
  { id: "s7", title: "Bridge Over Troubled Water", composer: "Paul Simon", arranger: "arr. K. Shaw", voicing: "SATB", key: "E♭ major", tags: [], recordings: [], addedAt: daysAgo(33) },
  { id: "s8", title: "Ave Verum Corpus", composer: "W. A. Mozart", voicing: "SATB", key: "D major", tags: ["Communion"], recordings: [], addedAt: daysAgo(30) },
  { id: "s9", title: "Africa", composer: "Toto", arranger: "arr. Kirby Shaw", voicing: "SATB", key: "B major", tags: ["Praise"], recordings: [], addedAt: daysAgo(21) },
  { id: "s10", title: "O Holy Night", composer: "Adolphe Adam", voicing: "SATB", key: "C major", tags: ["Christmas"], recordings: [], addedAt: daysAgo(14) },
  { id: "s11", title: "Down to the River to Pray", composer: "American traditional", voicing: "SATB", key: "F major", tags: ["Praise"], recordings: [], addedAt: daysAgo(9) },
  { id: "s12", title: "Total Praise", composer: "Richard Smallwood", voicing: "SATB", key: "C major", tags: ["Praise", "Worship"], recordings: [], addedAt: daysAgo(4) },
];

type SeedRehearsal = {
  id: string;
  kind?: EventKind;
  title: string;
  dayOffset: number;
  startHour: number;
  hours: number;
  songIds: string[];
  notes?: string;
  venue?: string;
};

export const seedRehearsalPlan: SeedRehearsal[] = [
  { id: "r1", title: "Weekly rehearsal", dayOffset: -35, startHour: 18, hours: 2, songIds: ["s1", "s3"] },
  { id: "r2", title: "Weekly rehearsal", dayOffset: -28, startHour: 18, hours: 2, songIds: ["s1", "s2", "s4"] },
  { id: "r3", title: "Sectionals: altos & basses", dayOffset: -24, startHour: 10, hours: 2, songIds: ["s3", "s5"] },
  { id: "r4", title: "Weekly rehearsal", dayOffset: -21, startHour: 18, hours: 2, songIds: ["s5", "s6"] },
  { id: "r5", title: "Weekly rehearsal", dayOffset: -14, startHour: 18, hours: 2, songIds: ["s6", "s7", "s8"] },
  { id: "r6", title: "Weekly rehearsal", dayOffset: -7, startHour: 18, hours: 2, songIds: ["s7", "s9", "s10"] },
  { id: "r7", title: "Weekly rehearsal", dayOffset: 2, startHour: 18, hours: 2, songIds: ["s10", "s11", "s12"], notes: "Bring your folders. We'll run O Holy Night with the pianist for the first time." },
  { id: "r8", title: "Saturday sectionals", dayOffset: 6, startHour: 10, hours: 2.5, songIds: ["s9", "s12"], notes: "Sopranos & tenors 10:00, altos & basses 11:15." },
  { id: "r10", kind: "service", title: "Sunday service", dayOffset: 7, startHour: 8, hours: 2.5, songIds: ["s1", "s12"], notes: "We lead praise and worship." },
  { id: "r9", title: "Dress rehearsal — Winter concert", dayOffset: 13, startHour: 17, hours: 3, songIds: ["s1", "s5", "s6", "s10", "s12"], venue: "Grand Hall, City Arts Centre", notes: "Concert black. Arrive 16:45 for warm-up on stage." },
];

/** Deterministic attendance for past rehearsals: most present, a few late or absent. */
export function seedAttendance(rehearsalIndex: number, members: Member[]): AttendanceRecord[] {
  const pattern: AttendanceStatus[] = ["present", "present", "present", "late", "present", "absent", "present", "excused", "present", "present", "present"];
  return members.map((m, i) => ({ memberId: m.id, status: pattern[(i * 3 + rehearsalIndex * 5) % pattern.length] }));
}

export const seedAnnouncements: Omit<Announcement, "authorName">[] = [
  { id: "a1", title: "Winter concert: tickets are out", body: "Each member gets four complimentary tickets. Collect them from Marta at Tuesday's rehearsal. The concert is in two weeks at the City Arts Centre.", authorId: "m1", createdAt: daysAgo(1), pinned: true },
  { id: "a2", title: "New piece: Total Praise", body: "Sheet music is in the library. Please listen through before Tuesday so we can start on the second page.", authorId: "m1", createdAt: daysAgo(4), pinned: false },
  { id: "a3", title: "Parking at St. Luke's", body: "The front car park is closed for resurfacing this month. Use the side entrance on Mill Lane.", authorId: "m12", createdAt: daysAgo(8), pinned: false },
  { id: "a4", title: "Welcome to our new members", body: "Please welcome Hana (soprano) and Elias (tenor). Say hello at the break!", authorId: "m1", createdAt: daysAgo(15), pinned: false },
];
