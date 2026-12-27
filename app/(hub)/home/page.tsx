"use client";

import Link from "next/link";
import { RehearsalRow, RsvpControl, RsvpCounts, SongCover } from "@/components/hub/bits";
import { Empty, ErrorNote, PageHead, Skeleton } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { firstName, fmtDate, fmtLongDay, fmtRange, KIND_LABEL, percent, relativeDay } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Song } from "@/lib/types";
import { useResource } from "@/lib/useResource";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function HomePage() {
  const { member, isLeader } = useSession();
  const upcoming = useResource(() => api.rehearsals("upcoming"));
  const songs = useResource(() => api.songs());
  const notices = useResource(() => api.announcements());
  const mine = useResource(() => api.myAttendance());

  const next = upcoming.data?.find((r) => r.status === "scheduled") ?? null;
  const nextLabel = next ? `Next ${KIND_LABEL[next.kind].toLowerCase()}` : "Next rehearsal";
  const later = upcoming.data?.filter((r) => r !== next).slice(0, 3) ?? [];
  const byId = new Map((songs.data ?? []).map((s) => [s.id, s]));
  const toPrepare = next ? (next.songIds.map((id) => byId.get(id)).filter(Boolean) as Song[]) : [];

  return (
    <div className="page">
      <PageHead kicker={fmtLongDay(new Date().toISOString())} title={`${greeting()}, ${firstName(member!.name)}.`}>
        {next ? (
          <>
            {nextLabel}: <strong>{relativeDay(next.startsAt).toLowerCase()}</strong> at {fmtRange(next.startsAt, next.endsAt).split("–")[0]}.
          </>
        ) : (
          "Nothing is scheduled yet."
        )}
      </PageHead>

      <div className="dash">
        <section className="panel panel--feature dash__next" aria-labelledby="next-title">
          <p className="panel__label">{nextLabel}</p>
          {upcoming.loading && !upcoming.data ? (
            <Skeleton lines={4} />
          ) : upcoming.error ? (
            <ErrorNote message={upcoming.error} onRetry={upcoming.reload} />
          ) : !next ? (
            <Empty title="Nothing scheduled">
              {isLeader ? "Schedule the next rehearsal so everyone can plan for it." : "Your leaders haven't scheduled the next rehearsal yet."}
            </Empty>
          ) : (
            <>
              <h2 id="next-title" className="next__title">
                <Link href={`/rehearsals/${next.id}`}>{next.title}</Link>
              </h2>
              <p className="next__when">
                {fmtLongDay(next.startsAt)} · {fmtRange(next.startsAt, next.endsAt)}
              </p>
              <p className="next__venue">{next.venue}</p>
              {next.notes && <p className="next__notes">{next.notes}</p>}
              <div className="next__rsvp">
                <p className="panel__label">Are you coming?</p>
                <RsvpControl rehearsal={next} onChange={(r) => upcoming.setData((list) => list?.map((x) => (x.id === r.id ? r : x)) ?? null)} />
              </div>
              {isLeader && <RsvpCounts rehearsal={next} />}
            </>
          )}
        </section>

        <section className="panel dash__prep" aria-labelledby="prep-title">
          <div className="panel__head">
            <h2 id="prep-title">Songs to prepare</h2>
            <Link href="/songs" className="panel__more">
              All songs
            </Link>
          </div>
          {songs.loading && !songs.data ? (
            <Skeleton lines={3} />
          ) : toPrepare.length === 0 ? (
            <Empty title="Nothing set yet">Songs added to the next rehearsal show up here.</Empty>
          ) : (
            <ul className="prep">
              {toPrepare.map((song) => (
                <li key={song.id}>
                  <Link href={`/songs/${song.id}`} className="prep__item">
                    <SongCover song={song} />
                    <span>
                      <strong>{song.title}</strong>
                      <small>
                        {song.composer} · {song.voicing}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel dash__me" aria-labelledby="me-title">
          <h2 id="me-title" className="panel__label">
            Your attendance
          </h2>
          {mine.loading && !mine.data ? (
            <Skeleton lines={2} />
          ) : mine.data && mine.data.summary.total > 0 ? (
            <>
              <p className="stat">
                <strong>{percent(mine.data.summary.rate)}</strong>
                <span>of the last {mine.data.summary.total} rehearsals</span>
              </p>
              <div className="meter" aria-hidden="true">
                <i style={{ width: percent(mine.data.summary.rate) }} />
              </div>
              <Link href="/attendance" className="panel__more">
                See your history
              </Link>
            </>
          ) : (
            <Empty title="No record yet">Your attendance appears here once a leader takes the register.</Empty>
          )}
        </section>

        <section className="panel dash__notices" aria-labelledby="notices-title">
          <div className="panel__head">
            <h2 id="notices-title">Notices</h2>
            <Link href="/announcements" className="panel__more">
              All notices
            </Link>
          </div>
          {notices.loading && !notices.data ? (
            <Skeleton lines={3} />
          ) : !notices.data?.length ? (
            <Empty title="No notices">Leaders' announcements will appear here.</Empty>
          ) : (
            <ul className="notes">
              {notices.data.slice(0, 3).map((n) => (
                <li key={n.id} className="notice">
                  <p className="notice__meta">
                    {n.pinned && <span className="tag">Pinned</span>}
                    {n.authorName} · {fmtDate(n.createdAt)}
                  </p>
                  <h3>{n.title}</h3>
                  <p className="notice__body">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {later.length > 0 && (
          <section className="panel dash__later" aria-labelledby="later-title">
            <div className="panel__head">
              <h2 id="later-title">Coming up</h2>
              <Link href="/rehearsals" className="panel__more">
                Full schedule
              </Link>
            </div>
            <div className="rlist">
              {later.map((r) => (
                <RehearsalRow key={r.id} rehearsal={r}>
                  <RsvpControl rehearsal={r} size="sm" onChange={(u) => upcoming.setData((list) => list?.map((x) => (x.id === u.id ? u : x)) ?? null)} />
                </RehearsalRow>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
