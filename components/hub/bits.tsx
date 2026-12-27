"use client";

import Link from "next/link";
import { useState } from "react";
import { Poster } from "@/components/Poster";
import { api } from "@/lib/api";
import { fmtDay, fmtRange, KIND_LABEL, relativeDay, RSVP_LABEL } from "@/lib/format";
import type { Rehearsal, RsvpStatus, Song } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";
import { Choice, useToast } from "./ui";

/** Stable cover art for a song: one of the generated posters, titled with the song. */
export function SongCover({ song, live = false }: { song: Pick<Song, "id" | "title">; live?: boolean }) {
  const n = [...song.id].reduce((sum, ch) => sum + ch.charCodeAt(0) * 7, 0);
  return (
    <span className="cover">
      <Poster n={n} title={song.title} live={live} />
    </span>
  );
}

const RSVP_OPTIONS: Array<{ value: RsvpStatus; label: string; tone: string }> = [
  { value: "going", label: RSVP_LABEL.going, tone: "ok" },
  { value: "maybe", label: RSVP_LABEL.maybe, tone: "warn" },
  { value: "not_going", label: RSVP_LABEL.not_going, tone: "bad" },
];

/** "Are you coming?" for one rehearsal. Saves straight away and reports back. */
export function RsvpControl({ rehearsal, onChange, size = "md" }: { rehearsal: Rehearsal; onChange: (r: Rehearsal) => void; size?: "sm" | "md" }) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const cancelled = rehearsal.status === "cancelled";
  return (
    <Choice
      label={`Are you coming to ${rehearsal.title} on ${fmtDay(rehearsal.startsAt)}?`}
      options={RSVP_OPTIONS}
      value={rehearsal.myRsvp}
      size={size}
      disabled={saving || cancelled}
      onChange={async (status) => {
        const previous = rehearsal;
        onChange({ ...rehearsal, myRsvp: status });
        setSaving(true);
        try {
          onChange(await api.setRsvp(rehearsal.id, status));
          toast(status === "going" ? "Great, see you there." : status === "maybe" ? "Marked as maybe." : "Thanks for letting us know.");
        } catch (e) {
          onChange(previous);
          toast(errorMessage(e), "error");
        } finally {
          setSaving(false);
        }
      }}
    />
  );
}

export function RehearsalRow({ rehearsal, children }: { rehearsal: Rehearsal; children?: React.ReactNode }) {
  const start = new Date(rehearsal.startsAt);
  return (
    <article className="rrow" data-cancelled={rehearsal.status === "cancelled" || undefined}>
      <div className="rrow__date" aria-hidden="true">
        <span>{start.toLocaleDateString("en-GB", { month: "short" })}</span>
        <strong>{start.getDate()}</strong>
      </div>
      <div className="rrow__main">
        <h3>
          <Link href={`/rehearsals/${rehearsal.id}`}>{rehearsal.title}</Link>
        </h3>
        {rehearsal.kind !== "rehearsal" && <span className="tag">{KIND_LABEL[rehearsal.kind]}</span>}
        <p>
          {rehearsal.status === "cancelled" ? <span className="tag tag--bad">Cancelled</span> : relativeDay(rehearsal.startsAt)} · {fmtDay(rehearsal.startsAt)} · {fmtRange(rehearsal.startsAt, rehearsal.endsAt)}
        </p>
        <p className="rrow__venue">{rehearsal.venue}</p>
      </div>
      {children && <div className="rrow__side">{children}</div>}
    </article>
  );
}

export function RsvpCounts({ rehearsal }: { rehearsal: Rehearsal }) {
  const c = rehearsal.rsvpCounts;
  return (
    <p className="counts">
      <span data-tone="ok">{c.going} coming</span>
      <span data-tone="warn">{c.maybe} maybe</span>
      <span data-tone="bad">{c.not_going} can&rsquo;t</span>
    </p>
  );
}
