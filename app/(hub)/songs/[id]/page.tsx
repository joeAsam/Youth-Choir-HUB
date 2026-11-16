"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { RehearsalRow, SongCover } from "@/components/hub/bits";
import { partLabel, SongForm } from "@/components/hub/SongForm";
import { Button, Dialog, Empty, ErrorNote, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { errorMessage, useResource } from "@/lib/useResource";

export default function SongPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { member, isLeader } = useSession();
  const song = useResource(() => api.song(id), [id]);
  const upcoming = useResource(() => api.rehearsals("upcoming"));
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (song.loading && !song.data) return <div className="page"><Skeleton lines={6} /></div>;
  if (song.error || !song.data)
    return (
      <div className="page">
        <ErrorNote message={song.error ?? "Song not found."} onRetry={song.reload} />
        <Link href="/songs" className="back">
          Back to songs
        </Link>
      </div>
    );

  const s = song.data;
  const mine = member?.voicePart;
  const tracks = [...s.recordings].sort((a, b) => Number(b.part === mine) - Number(a.part === mine));
  const usedIn = (upcoming.data ?? []).filter((r) => r.songIds.includes(s.id));

  return (
    <div className="page">
      <Link href="/songs" className="back">
        ← Songs
      </Link>

      <header className="songhead">
        <div className="songhead__cover" data-live-zone data-inview="true">
          <SongCover song={s} live />
        </div>
        <div className="songhead__text">
          <p className="phead__kicker">{s.voicing}{s.key ? ` · ${s.key}` : ""}</p>
          <h1 className="phead__title">{s.title}</h1>
          <p className="phead__lede">
            {s.composer}
            {s.arranger ? ` · ${s.arranger}` : ""}
          </p>
          <p className="songhead__tags">
            {s.tags.map((t) => (
              <span key={t} className="tag tag--quiet">
                {t}
              </span>
            ))}
          </p>
          {isLeader && (
            <div className="row">
              <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                Edit song
              </Button>
              <Button size="sm" variant="quiet" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            </div>
          )}
        </div>
      </header>

      <div className="songbody">
        <div className="songbody__main">
          {s.notes && (
            <section className="panel panel--feature">
              <h2 className="panel__label">From your leaders</h2>
              <p className="prose">{s.notes}</p>
            </section>
          )}
          <section className="panel">
            <h2 className="panel__label">Lyrics</h2>
            {s.lyrics ? <pre className="lyrics">{s.lyrics}</pre> : <Empty title="No lyrics yet">{isLeader ? "Edit the song to add them." : "A leader hasn't added them yet."}</Empty>}
          </section>
        </div>

        <aside className="songbody__side">
          <section className="panel">
            <h2 className="panel__label">Practice tracks</h2>
            {tracks.length === 0 ? (
              <Empty title="No recordings yet">{isLeader ? "Add links to part recordings so everyone can practise." : "Your leaders will add part recordings here."}</Empty>
            ) : (
              <ul className="tracklist">
                {tracks.map((t) => (
                  <li key={t.part} data-mine={t.part === mine || undefined}>
                    <p>
                      {partLabel(t.part)}
                      {t.part === mine && <span className="tag">Your part</span>}
                    </p>
                    <audio controls preload="none" src={t.url}>
                      <a href={t.url}>Download the {partLabel(t.part)} track</a>
                    </audio>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <h2 className="panel__label">Sheet music</h2>
            {s.sheetMusicUrl ? (
              <a className="hb hb--ghost hb--sm" href={s.sheetMusicUrl} target="_blank" rel="noreferrer">
                Open the score (PDF)
              </a>
            ) : (
              <Empty title="No score uploaded">{isLeader ? "Add a link to the PDF in Edit song." : "Ask a leader for a copy."}</Empty>
            )}
          </section>

          <section className="panel">
            <h2 className="panel__label">Coming up in</h2>
            {usedIn.length === 0 ? (
              <p className="muted">Not on an upcoming rehearsal.</p>
            ) : (
              <div className="rlist rlist--tight">
                {usedIn.map((r) => (
                  <RehearsalRow key={r.id} rehearsal={r} />
                ))}
              </div>
            )}
            <p className="muted small">Added {fmtDate(s.addedAt)}</p>
          </section>
        </aside>
      </div>

      {editing && (
        <SongForm
          open
          song={s}
          onClose={() => setEditing(false)}
          onSave={async (input) => {
            song.setData(await api.updateSong(s.id, input));
            setEditing(false);
            toast("Song saved.");
          }}
        />
      )}

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Delete "${s.title}"?`}
        footer={
          <>
            <Button variant="quiet" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              busy={deleting}
              onClick={async () => {
                setDeleting(true);
                try {
                  await api.deleteSong(s.id);
                  toast(`Deleted "${s.title}".`);
                  router.replace("/songs");
                } catch (e) {
                  toast(errorMessage(e), "error");
                  setDeleting(false);
                }
              }}
            >
              Delete song
            </Button>
          </>
        }
      >
        <p className="prose">It will also be removed from any rehearsal it&rsquo;s on. This can&rsquo;t be undone.</p>
      </Dialog>
    </div>
  );
}
