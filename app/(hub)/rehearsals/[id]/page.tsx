"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { RsvpControl, RsvpCounts, SongCover } from "@/components/hub/bits";
import { RehearsalForm } from "@/components/hub/RehearsalForm";
import { Avatar, Button, Choice, Dialog, Empty, ErrorNote, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { ATTENDANCE_LABEL, fmtLongDay, fmtRange, KIND_LABEL, partName, PART_LABEL, relativeDay } from "@/lib/format";
import { useSession } from "@/lib/session";
import { VOICE_PARTS, type AttendanceStatus, type Member } from "@/lib/types";
import { errorMessage, useResource } from "@/lib/useResource";

const STATUS_OPTIONS: Array<{ value: AttendanceStatus; label: string; tone: string }> = [
  { value: "present", label: "Present", tone: "ok" },
  { value: "late", label: "Late", tone: "warn" },
  { value: "absent", label: "Absent", tone: "bad" },
  { value: "excused", label: "Excused", tone: "quiet" },
];

function Register({ rehearsalId, members, onSaved }: { rehearsalId: string; members: Member[]; onSaved: () => void }) {
  const toast = useToast();
  const saved = useResource(() => api.attendance(rehearsalId), [rehearsalId]);
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (saved.data) setMarks(Object.fromEntries(saved.data.map((r) => [r.memberId, r.status])));
  }, [saved.data]);

  // Members without a part still have to be marked, so they get a group of their own.
  const groups = [...VOICE_PARTS, null].map((part) => ({ part, people: members.filter((m) => m.voicePart === part) })).filter((g) => g.people.length);
  const marked = Object.keys(marks).length;
  const present = Object.values(marks).filter((s) => s === "present" || s === "late").length;

  if (saved.loading && !saved.data) return <Skeleton lines={6} />;
  if (saved.error) return <ErrorNote message={saved.error} onRetry={saved.reload} />;

  return (
    <div className="register">
      <div className="register__bar">
        <p>
          <strong>{present}</strong> here · {marked} of {members.length} marked
        </p>
        <div className="row">
          <Button size="sm" variant="ghost" onClick={() => setMarks((m) => Object.fromEntries(members.map((x) => [x.id, m[x.id] ?? "present"])))}>
            Mark the rest present
          </Button>
          <Button
            size="sm"
            busy={busy}
            disabled={marked < members.length}
            title={marked < members.length ? "Mark everyone first" : undefined}
            onClick={async () => {
              setBusy(true);
              try {
                await api.saveAttendance(
                  rehearsalId,
                  members.map((m) => ({ memberId: m.id, status: marks[m.id] })),
                );
                toast("Register saved.");
                onSaved();
              } catch (e) {
                toast(errorMessage(e), "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            Save register
          </Button>
        </div>
      </div>
      {groups.map(({ part, people }) => (
        <section key={part ?? "none"} className="register__group" aria-label={partName(part)}>
          <h3 className="register__part" data-part={part ?? undefined}>
            {partName(part)} <span>{people.length}</span>
          </h3>
          <ul>
            {people.map((m) => (
              <li key={m.id} className="register__row">
                <span className="register__who">
                  <Avatar name={m.name} part={m.voicePart} size={32} />
                  {m.name}
                </span>
                <Choice label={`Attendance for ${m.name}`} size="sm" options={STATUS_OPTIONS} value={marks[m.id] ?? null} onChange={(s) => setMarks((x) => ({ ...x, [m.id]: s }))} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function RehearsalPage() {
  const { id } = useParams<{ id: string }>();
  const { isLeader, member, choir } = useSession();
  const toast = useToast();
  const rehearsal = useResource(() => api.rehearsal(id), [id]);
  const songs = useResource(() => api.songs());
  const members = useResource(() => (isLeader ? api.members() : Promise.resolve([] as Member[])), [isLeader]);
  const mine = useResource(() => api.myAttendance());
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);

  const byId = useMemo(() => new Map((songs.data ?? []).map((s) => [s.id, s])), [songs.data]);

  if (rehearsal.loading && !rehearsal.data) return <div className="page"><Skeleton lines={6} /></div>;
  if (rehearsal.error || !rehearsal.data)
    return (
      <div className="page">
        <ErrorNote message={rehearsal.error ?? "Rehearsal not found."} onRetry={rehearsal.reload} />
        <Link href="/rehearsals" className="back">
          Back to the schedule
        </Link>
      </div>
    );

  const r = rehearsal.data;
  const noun = KIND_LABEL[r.kind].toLowerCase();
  const past = new Date(r.endsAt).getTime() < Date.now();
  const started = new Date(r.startsAt).getTime() - 2 * 3600000 < Date.now();
  const myStatus = mine.data?.history.find((h) => h.rehearsalId === r.id)?.status;
  const setList = r.songIds.map((sid) => byId.get(sid)).filter(Boolean);

  return (
    <div className="page">
      <Link href="/rehearsals" className="back">
        ← Schedule
      </Link>

      <header className="phead">
        <div className="phead__text">
          <p className="phead__kicker">
            {r.status === "cancelled" ? "Cancelled" : past ? `Past ${noun}` : `${KIND_LABEL[r.kind]} · ${relativeDay(r.startsAt)}`}
          </p>
          <h1 className="phead__title">{r.title}</h1>
          <p className="phead__lede">
            {fmtLongDay(r.startsAt)} · {fmtRange(r.startsAt, r.endsAt)}
            {r.venue && ` · ${r.venue}`}
          </p>
        </div>
        {isLeader && !past && (
          <div className="phead__actions">
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Edit
            </Button>
            {r.status === "scheduled" ? (
              <Button size="sm" variant="quiet" onClick={() => setCancelling(true)}>
                Cancel {noun}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="quiet"
                busy={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    rehearsal.setData(await api.updateRehearsal(r.id, { status: "scheduled" }));
                    toast(`The ${noun} is back on.`);
                  } catch (e) {
                    toast(errorMessage(e), "error");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Reinstate
              </Button>
            )}
          </div>
        )}
      </header>

      <div className="songbody">
        <div className="songbody__main">
          {r.status === "cancelled" && (
            <div className="banner banner--bad">This {noun} is cancelled.</div>
          )}
          {!past && r.status === "scheduled" && (
            <section className="panel panel--feature">
              <p className="panel__label">Are you coming?</p>
              <RsvpControl rehearsal={r} onChange={rehearsal.setData} />
              {isLeader && <RsvpCounts rehearsal={r} />}
            </section>
          )}
          {r.notes && (
            <section className="panel">
              <h2 className="panel__label">Notes</h2>
              <p className="prose">{r.notes}</p>
            </section>
          )}
          {isLeader && (past || started) && r.status === "scheduled" && (
            <section className="panel" aria-labelledby="register-title">
              <div className="panel__head">
                <h2 id="register-title">Register</h2>
                {r.attendanceTaken && <span className="tag">Saved</span>}
              </div>
              {members.loading && !members.data ? (
                <Skeleton lines={4} />
              ) : members.error ? (
                <ErrorNote message={members.error} onRetry={members.reload} />
              ) : (
                <Register rehearsalId={r.id} members={members.data ?? []} onSaved={() => rehearsal.setData({ ...r, attendanceTaken: true })} />
              )}
            </section>
          )}
          {isLeader && !started && r.status === "scheduled" && (
            <p className="muted">The register opens two hours before the {noun} starts.</p>
          )}
          {!isLeader && past && (
            <section className="panel">
              <h2 className="panel__label">Your attendance</h2>
              {myStatus ? (
                <p className="stat">
                  <strong className={`status status--${myStatus}`}>{ATTENDANCE_LABEL[myStatus]}</strong>
                </p>
              ) : (
                <p className="muted">{r.attendanceTaken ? "You weren't on the register for this one." : "The register hasn't been taken yet."}</p>
              )}
            </section>
          )}
        </div>

        <aside className="songbody__side">
          <section className="panel">
            <h2 className="panel__label">Songs</h2>
            {setList.length === 0 ? (
              <Empty title="No songs set">{isLeader ? "Use Edit to add songs." : "Leaders haven't set songs for this one."}</Empty>
            ) : (
              <ul className="prep">
                {setList.map((song) => (
                  <li key={song!.id}>
                    <Link href={`/songs/${song!.id}`} className="prep__item">
                      <SongCover song={song!} />
                      <span>
                        <strong>{song!.title}</strong>
                        <small>{song!.composer}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {member?.voicePart && (
            <p className="muted small">
              You sing {PART_LABEL[member.voicePart].toLowerCase()}. Practice tracks for your part are on each song&rsquo;s page.
            </p>
          )}
        </aside>
      </div>

      {editing && (
        <RehearsalForm
          open
          rehearsal={r}
          songs={songs.data ?? []}
          defaultVenue={choir?.defaultVenue ?? ""}
          onClose={() => setEditing(false)}
          onSave={async (input) => {
            rehearsal.setData(await api.updateRehearsal(r.id, input));
            setEditing(false);
            toast("Changes saved.");
          }}
        />
      )}

      <Dialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        title={`Cancel this ${noun}?`}
        footer={
          <>
            <Button variant="quiet" onClick={() => setCancelling(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              busy={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  rehearsal.setData(await api.updateRehearsal(r.id, { status: "cancelled" }));
                  setCancelling(false);
                  toast(`The ${noun} is cancelled.`);
                } catch (e) {
                  toast(errorMessage(e), "error");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Cancel {noun}
            </Button>
          </>
        }
      >
        <p className="prose">Everyone will see it marked as cancelled. You can reinstate it later. Consider posting a notice too.</p>
      </Dialog>
    </div>
  );
}
