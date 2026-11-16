# Choir Hub — backend contract

This is what the frontend expects from the backend. The frontend already works against
a mock of this API (sample data saved in the browser), so you can build and test the
real one endpoint by endpoint.

- **Switching the frontend to your server:** set `NEXT_PUBLIC_API_URL` in `.env.local`
  (see `.env.example`), e.g. `NEXT_PUBLIC_API_URL=http://localhost:4000/api`, and restart
  `npm run dev`. With it unset, the mock is used.
- **Source of truth for shapes:** `lib/types.ts`. The client is `lib/api/http.ts`; the
  method list is `lib/api/contract.ts`. If you change a route or a field, change those too.
- The mock (`lib/api/mock.ts`) implements the same rules described below, so it doubles as
  a reference implementation.

## Conventions

- JSON in and out, UTF-8. Dates are ISO 8601 strings (`2026-11-17T18:00:00.000Z`).
- IDs are opaque strings.
- **Auth:** `POST /auth/signup` and `POST /auth/login` return a token. Every other request
  sends `Authorization: Bearer <token>`. The frontend stores the token in localStorage.
- **CORS:** allow the frontend origin (`http://localhost:3210` in development) with the
  `Authorization` and `Content-Type` headers.
- **Errors:** any non-2xx response with a body of `{ "message": "…" }`. The frontend shows
  `message` to the user as-is, so write it for a chorister ("Only choir leaders can do
  that."), not for a developer.
  - `401` not signed in / token expired (the frontend sends the user to sign in)
  - `403` signed in but not allowed (chorister doing a leader action)
  - `404` not found · `409` conflict (email taken) · `422` validation failed
- `DELETE` and `POST /auth/logout` may return `204 No Content`.

## Roles

There is one choir. Every member is either a `leader` or a `chorister`.

| Action | chorister | leader |
|---|---|---|
| View songs, rehearsals, announcements, member list | ✓ | ✓ |
| RSVP to a rehearsal, see own attendance, edit own profile | ✓ | ✓ |
| Add/edit/delete songs, schedule/edit/cancel rehearsals | | ✓ |
| Take attendance, see everyone's attendance | | ✓ |
| Post/pin/delete announcements, change members' roles and parts | | ✓ |

New sign-ups are always `chorister`. At least one leader must remain (block demoting the
last leader with `422`).

## Shapes

```ts
type VoicePart = "soprano" | "alto" | "tenor" | "bass";
type Role = "leader" | "chorister";

type Member = { id; name; email; phone?; voicePart: VoicePart; role: Role; joinedAt };
type Choir  = { name; tagline?; defaultVenue };

type Recording = { part: VoicePart | "full"; url; label? };
type Song = {
  id; title; composer; arranger?; voicing /* "SATB" */; key?; tags: string[];
  lyrics?; notes?; sheetMusicUrl?; recordings: Recording[]; addedAt;
};

type RsvpStatus = "going" | "maybe" | "not_going";
type Rehearsal = {
  id; title; startsAt; endsAt; venue; notes?; songIds: string[];
  status: "scheduled" | "cancelled";
  myRsvp: RsvpStatus | null;                      // for the signed-in member
  rsvpCounts: { going: number; maybe: number; not_going: number };
  attendanceTaken: boolean;                       // a leader has saved attendance
};

type AttendanceStatus = "present" | "late" | "absent" | "excused";
type AttendanceRecord  = { memberId; status: AttendanceStatus };
type AttendanceSummary = { memberId; present; late; absent; excused; total; rate /* 0–1 */ };

type Announcement = { id; title; body; authorId; authorName; createdAt; pinned: boolean };
```

`rate` is `(present + late) / total`, where `total` counts rehearsals with attendance
taken that the member has a record for. `0` when `total` is `0`.

## Endpoints

### Auth and profile

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/auth/signup` | `{ name, email, password, voicePart, phone? }` | `{ token, member }` · `409` email taken · `422` password under 8 chars |
| POST | `/auth/login` | `{ email, password }` | `{ token, member }` · `401` wrong details |
| POST | `/auth/logout` | — | `204` (invalidate the token) |
| GET | `/me` | — | `Member` · `401` if the token is missing/expired |
| PATCH | `/me` | any of `{ name, phone, voicePart }` | `Member` |
| GET | `/me/attendance` | — | `{ summary: AttendanceSummary, history: [{ rehearsalId, title, startsAt, status }] }`, newest first |

### Choir and members

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/choir` | — | `Choir` |
| GET | `/members` | — | `Member[]` sorted by name |
| PATCH | `/members/:id` | any of `{ role, voicePart }` — leader only | `Member` |

### Songs

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/songs?q=&tag=` | — | `Song[]` sorted by title. `q` matches title, composer, arranger (case-insensitive); `tag` is an exact tag |
| GET | `/songs/:id` | — | `Song` |
| POST | `/songs` | `Song` without `id`, `addedAt` — leader only | `Song` |
| PATCH | `/songs/:id` | partial — leader only | `Song` |
| DELETE | `/songs/:id` | leader only. Also remove the song from rehearsals' `songIds` | `204` |

Sheet music and recordings are plain URLs for now. If you add file uploads, return the
stored file's URL and the frontend will put it in `sheetMusicUrl` / `recordings[].url`.

### Rehearsals and attendance

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/rehearsals?when=upcoming` | — | `Rehearsal[]` with `endsAt` ≥ now, soonest first |
| GET | `/rehearsals?when=past` | — | `Rehearsal[]` with `endsAt` < now, newest first |
| GET | `/rehearsals/:id` | — | `Rehearsal` |
| POST | `/rehearsals` | `{ title, startsAt, endsAt, venue, notes?, songIds }` — leader only | `Rehearsal` · `422` if `endsAt` ≤ `startsAt` |
| PATCH | `/rehearsals/:id` | partial, plus `status: "cancelled"` to cancel — leader only | `Rehearsal` |
| PUT | `/rehearsals/:id/rsvp` | `{ status: RsvpStatus }` — the signed-in member's answer | `Rehearsal` |
| GET | `/rehearsals/:id/attendance` | — leader only | `AttendanceRecord[]` (empty if not taken yet) |
| PUT | `/rehearsals/:id/attendance` | `{ records: AttendanceRecord[] }` — replaces all records — leader only | `AttendanceRecord[]` |
| GET | `/attendance/summary` | — leader only | `AttendanceSummary[]`, one per member |

### Announcements

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/announcements` | — | `Announcement[]`, pinned first, then newest first |
| POST | `/announcements` | `{ title, body, pinned }` — leader only | `Announcement` |
| PATCH | `/announcements/:id` | partial — leader only | `Announcement` |
| DELETE | `/announcements/:id` | leader only | `204` |

## Demo accounts (mock only)

The mock seeds 20 members of a choir called Harmony Voices. Two you can sign in with
(password `rehearse` for both): a leader, `director@choir.test`, and a chorister,
`ada@choir.test`. The sign-in page also has one-click demo buttons while the mock is on.
These accounts do not exist on the real backend.
