# ChoirHub

The frontend for a single choir's hub: accounts with voice parts, the song library,
a schedule with RSVPs and the register, attendance, announcements and dues. The look follows
the dark "motion atelier" concept documented in `DESIGN.md`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3210. The landing page is `/`; the app starts at `/login`.

With no `.env.local`, the app runs on **sample data saved in your browser** (a choir called
Harmony Voices). On the sign-in page, use the demo buttons to try it as a leader or a chorister.
"Reset" in the sidebar restores the sample data. This is the easiest way to work on the design.

## Use the real backend

Copy `.env.example` to `.env.local`, fill in the three values, and restart the dev server.
`API.md` explains how the two sides fit together.

## Where things are

| Path | What it is |
|---|---|
| `app/page.tsx` | Landing page (scroll choreography in `components/Motion.tsx`) |
| `app/login`, `app/signup` | Sign in and sign up |
| `app/(hub)/*` | The app: home, songs, rehearsals, attendance, announcements, members, profile |
| `components/hub/*` | App building blocks: shell, buttons, fields, dialogs, forms |
| `lib/types.ts` | The shapes the pages work with |
| `lib/api/` | `contract.ts` (method list), `http.ts` (real API), `mock.ts` + `seed.ts` (sample data) |
| `lib/session.tsx` | Signed-in member and choir |
| `app/hub.css` | App styles; `app/globals.css` + `app/landing-mocks.css` are the landing page |
| `archive/promptfoundry/` | The original concept clone, kept for reference (not built) |

## Roles

Leaders can add songs, schedule and cancel rehearsals, take the register, see everyone's
attendance, post notices and change members' parts and roles. Choristers can see all of
it, RSVP, and see their own attendance. New sign-ups are choristers,
and wait for a leader's approval.
