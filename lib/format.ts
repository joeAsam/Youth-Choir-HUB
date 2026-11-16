import type { AttendanceStatus, RsvpStatus, VoicePart } from "./types";

export const PART_LABEL: Record<VoicePart, string> = {
  soprano: "Soprano",
  alto: "Alto",
  tenor: "Tenor",
  bass: "Bass",
};

export const RSVP_LABEL: Record<RsvpStatus, string> = {
  going: "Coming",
  maybe: "Maybe",
  not_going: "Can't come",
};

export const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
  excused: "Excused",
};

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const longDay = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const fmtDay = (iso: string) => day.format(new Date(iso));
export const fmtLongDay = (iso: string) => longDay.format(new Date(iso));
export const fmtTime = (iso: string) => time.format(new Date(iso));
export const fmtDate = (iso: string) => shortDate.format(new Date(iso));
export const fmtRange = (start: string, end: string) => `${fmtTime(start)}–${fmtTime(end)}`;

/** "Today", "Tomorrow", "In 5 days", "3 days ago" */
export function relativeDay(iso: string) {
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((startOf(new Date(iso)) - startOf(new Date())) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return diff > 0 ? `In ${diff} days` : `${-diff} days ago`;
}

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;

/** For <input type="datetime-local"> */
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
