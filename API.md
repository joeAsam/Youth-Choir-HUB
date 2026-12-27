# Choir Hub: how the frontend talks to the backend

- **Signing in** goes straight to Supabase (`lib/supabase.ts`): email and password, Google, and password resets.
- **Everything else** goes to the FastAPI backend with `Authorization: Bearer <Supabase access token>`.
- **Pages** only call `api.*`, listed in `lib/api/contract.ts`. They never see the backend's names.
- **`lib/api/http.ts`** is the only file that knows those names. If a backend field changes, change it there.
- **`lib/api/mock.ts`** is the sample data, used when `NEXT_PUBLIC_API_URL` is unset. It follows the same rules, so the design can be worked on without a backend.

With the backend running, every endpoint and field is at http://localhost:8000/docs.

## What gets translated

| In the pages | In the backend |
|---|---|
| `leader`, `chorister` | `admin`, `member` |
| `name`, `voicePart`, `joinedAt` | `full_name`, `voice_part`, `joined_at` |
| Rehearsal (`kind`, `venue`, `notes`) | Event (`type`, `location`, `description`) |
| Song `key`, `addedAt` | `song_key`, `created_at` |
| Plain lists | `{ data, count }`, 100 at a time |
| `ApiError.message` | `detail` |

## Member status

A new sign-up is `pending`. `components/hub/Gate.tsx` replaces the app until the person has a voice part and a leader has approved them. Until then the backend answers `403` to everything except `/me` and `/choir`.

## Who can do what

| Action | Chorister | Leader |
|---|---|---|
| See songs, schedule, notices, members | ✓ | ✓ |
| RSVP, see own attendance and dues, edit own profile | ✓ | ✓ |
| See phone numbers and emails | | ✓ |
| Approve members, change roles and parts | | ✓ |
| Add, edit or cancel songs, schedule, notices and dues | | ✓ |
| Take the register, record payments | | ✓ |

Leaders can't change their own role, so there is always at least one.

## Sample accounts

Password `rehearse` for all of them; they only exist in the sample data. `director@choir.test` is a leader, `ada@choir.test` a chorister, and `tolu@choir.test` is waiting for approval. "Continue with Google" signs in as a newcomer with no voice part yet.
