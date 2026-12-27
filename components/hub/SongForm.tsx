"use client";

import { useState } from "react";
import { PART_LABEL } from "@/lib/format";
import { SONG_TAGS, VOICE_PARTS, type RecordingPart, type Song, type SongInput } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";
import { Button, Dialog, ErrorNote, Field, TextArea } from "./ui";

const PARTS: RecordingPart[] = ["full", ...VOICE_PARTS];
const partLabel = (p: RecordingPart) => (p === "full" ? "Full choir" : PART_LABEL[p]);

/** Add or edit a song. Leaders only; the page decides whether to show it. */
export function SongForm({
  open,
  song,
  onClose,
  onSave,
}: {
  open: boolean;
  song?: Song;
  onClose: () => void;
  onSave: (input: SongInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(song?.title ?? "");
  const [composer, setComposer] = useState(song?.composer ?? "");
  const [arranger, setArranger] = useState(song?.arranger ?? "");
  const [voicing, setVoicing] = useState(song?.voicing ?? "SATB");
  const [key, setKey] = useState(song?.key ?? "");
  const [tags, setTags] = useState<string[]>(song?.tags ?? []);
  const [lyrics, setLyrics] = useState(song?.lyrics ?? "");
  const [notes, setNotes] = useState(song?.notes ?? "");
  const [sheet, setSheet] = useState(song?.sheetMusicUrl ?? "");
  const [tracks, setTracks] = useState<Record<RecordingPart, string>>(() =>
    Object.fromEntries(PARTS.map((p) => [p, song?.recordings.find((r) => r.part === p)?.url ?? ""])) as Record<RecordingPart, string>,
  );
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const problems = { title: title.trim() ? undefined : "Give the song a title.", composer: composer.trim() ? undefined : "Add the composer (or 'Traditional')." };

  const save = async () => {
    setTouched(true);
    if (problems.title || problems.composer) return;
    setBusy(true);
    setError(null);
    try {
      await onSave({
        title: title.trim(),
        composer: composer.trim(),
        arranger: arranger.trim() || undefined,
        voicing: voicing.trim() || "SATB",
        key: key.trim() || undefined,
        tags,
        lyrics: lyrics.trim() || undefined,
        notes: notes.trim() || undefined,
        sheetMusicUrl: sheet.trim() || undefined,
        recordings: PARTS.filter((p) => tracks[p].trim()).map((p) => ({ part: p, url: tracks[p].trim() })),
      });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={song ? "Edit song" : "Add a song"}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} onClick={save}>
            {song ? "Save changes" : "Add song"}
          </Button>
        </>
      }
    >
      <div className="form form--grid">
        <Field label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={touched ? problems.title : undefined} />
        <Field label="Composer" value={composer} onChange={(e) => setComposer(e.target.value)} error={touched ? problems.composer : undefined} />
        <Field label="Arranger (optional)" value={arranger} onChange={(e) => setArranger(e.target.value)} />
        <div className="form__pair">
          <Field label="Voicing" value={voicing} onChange={(e) => setVoicing(e.target.value)} hint="e.g. SATB, SSA" />
          <Field label="Key (optional)" value={key} onChange={(e) => setKey(e.target.value)} />
        </div>
        <div className="field">
          <p className="field__label">Tags</p>
          <div className="chips" role="group" aria-label="Tags">
            {SONG_TAGS.map((t) => (
              <button key={t} type="button" className="fchip" aria-pressed={tags.includes(t)} onClick={() => setTags((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <Field label="Sheet music link (optional)" type="url" value={sheet} onChange={(e) => setSheet(e.target.value)} hint="A link to the PDF." />
        <fieldset className="tracks">
          <legend className="field__label">Practice tracks (links, optional)</legend>
          {PARTS.map((p) => (
            <Field key={p} label={partLabel(p)} type="url" value={tracks[p]} onChange={(e) => setTracks((t) => ({ ...t, [p]: e.target.value }))} />
          ))}
        </fieldset>
        <TextArea label="Notes for the choir (optional)" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <TextArea label="Lyrics (optional)" rows={8} value={lyrics} onChange={(e) => setLyrics(e.target.value)} />
        {error && <ErrorNote message={error} />}
      </div>
    </Dialog>
  );
}

export { partLabel };
