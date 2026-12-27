"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SongCover } from "@/components/hub/bits";
import { SongForm } from "@/components/hub/SongForm";
import { Button, Empty, ErrorNote, PageHead, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useResource } from "@/lib/useResource";

export default function SongsPage() {
  const { isLeader } = useSession();
  const toast = useToast();
  const songs = useResource(() => api.songs());
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  // Titles and composers are matched here as you type. Lyrics aren't in the list, so the
  // server searches those once typing pauses.
  const [asked, setAsked] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAsked(q.trim()), 300);
    return () => clearTimeout(timer);
  }, [q]);
  const found = useResource(() => (asked.length > 2 ? api.songs({ q: asked }) : Promise.resolve([])), [asked]);
  const byLyrics = useMemo(() => new Set(q.trim() === asked ? (found.data ?? []).map((s) => s.id) : []), [found.data, asked, q]);

  const tags = useMemo(() => [...new Set((songs.data ?? []).flatMap((s) => s.tags))].sort(), [songs.data]);
  const shown = (songs.data ?? []).filter((s) => {
    const text = `${s.title} ${s.composer} ${s.arranger ?? ""}`.toLowerCase();
    return (!tag || s.tags.includes(tag)) && (!q.trim() || text.includes(q.trim().toLowerCase()) || byLyrics.has(s.id));
  });

  return (
    <div className="page">
      <PageHead
        kicker="Library"
        title="Songs"
        actions={
          isLeader && (
            <Button onClick={() => setAdding(true)} size="sm">
              Add a song
            </Button>
          )
        }
      >
        Lyrics, sheet music and practice tracks for everything we sing.
      </PageHead>

      <div className="toolbar">
        <label className="search">
          <span className="sr-only">Search songs</span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m14 14 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input type="search" placeholder="Search by title, composer or a line" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {tags.length > 0 && (
          <div className="chips" role="group" aria-label="Filter by tag">
            <button type="button" className="fchip" aria-pressed={!tag} onClick={() => setTag(null)}>
              All
            </button>
            {tags.map((t) => (
              <button key={t} type="button" className="fchip" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {songs.loading && !songs.data ? (
        <Skeleton lines={5} />
      ) : songs.error ? (
        <ErrorNote message={songs.error} onRetry={songs.reload} />
      ) : shown.length === 0 ? (
        <Empty title={songs.data?.length ? "No songs match" : "The library is empty"}>
          {songs.data?.length ? "Try another word, or clear the tag filter." : isLeader ? "Add the first song so the choir can start learning it." : "Leaders haven't added any songs yet."}
        </Empty>
      ) : (
        <ul className="songgrid" data-live-zone data-inview="true">
          {shown.map((song) => (
            <li key={song.id}>
              <Link href={`/songs/${song.id}`} className="songcard">
                <SongCover song={song} live />
                <span className="songcard__text">
                  <strong>{song.title}</strong>
                  <small>
                    {song.composer}
                    {song.arranger ? ` · ${song.arranger}` : ""}
                  </small>
                  <span className="songcard__meta">
                    <span className="tag">{song.voicing}</span>
                    {song.key && <span className="tag tag--quiet">{song.key}</span>}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {adding && (
        <SongForm
          open
          onClose={() => setAdding(false)}
          onSave={async (input) => {
            const song = await api.createSong(input);
            songs.setData((list) => [...(list ?? []), song].sort((a, b) => a.title.localeCompare(b.title)));
            setAdding(false);
            toast(`Added "${song.title}".`);
          }}
        />
      )}
    </div>
  );
}
