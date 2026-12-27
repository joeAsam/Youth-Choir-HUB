"use client";

import { useState } from "react";
import { KIND_LABEL, toLocalInput } from "@/lib/format";
import type { EventKind, Rehearsal, RehearsalInput, Song } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";
import { Button, Dialog, ErrorNote, Field, Select, TextArea } from "./ui";

function nextSlot() {
  const d = new Date();
  d.setDate(d.getDate() + ((2 - d.getDay() + 7) % 7 || 7));
  d.setHours(18, 0, 0, 0);
  return d.toISOString();
}

/** Add or edit something on the schedule: a rehearsal, service or program. Leaders only. */
export function RehearsalForm({
  open,
  rehearsal,
  songs,
  defaultVenue,
  onClose,
  onSave,
}: {
  open: boolean;
  rehearsal?: Rehearsal;
  songs: Song[];
  defaultVenue: string;
  onClose: () => void;
  onSave: (input: RehearsalInput) => Promise<void>;
}) {
  const startIso = rehearsal?.startsAt ?? nextSlot();
  const [kind, setKind] = useState<EventKind>(rehearsal?.kind ?? "rehearsal");
  const [title, setTitle] = useState(rehearsal?.title ?? "Weekly rehearsal");
  const [start, setStart] = useState(toLocalInput(startIso));
  const [end, setEnd] = useState(toLocalInput(rehearsal?.endsAt ?? new Date(new Date(startIso).getTime() + 2 * 3600000).toISOString()));
  const [venue, setVenue] = useState(rehearsal?.venue ?? defaultVenue);
  const [notes, setNotes] = useState(rehearsal?.notes ?? "");
  const [picked, setPicked] = useState<string[]>(rehearsal?.songIds ?? []);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const problems = {
    title: title.trim() ? undefined : "Give it a title.",
    start: start ? undefined : "Choose when it starts.",
    end: end && start && new Date(end) > new Date(start) ? undefined : "The end has to be after the start.",
    venue: venue.trim() ? undefined : "Say where it is.",
  };

  const save = async () => {
    setTouched(true);
    if (Object.values(problems).some(Boolean)) return;
    setBusy(true);
    setError(null);
    try {
      await onSave({
        kind,
        title: title.trim(),
        startsAt: new Date(start).toISOString(),
        endsAt: new Date(end).toISOString(),
        venue: venue.trim(),
        notes: notes.trim() || undefined,
        songIds: picked,
      });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  const show = (k: keyof typeof problems) => (touched ? problems[k] : undefined);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={rehearsal ? `Edit ${KIND_LABEL[rehearsal.kind].toLowerCase()}` : "Add to the schedule"}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} onClick={save}>
            {rehearsal ? "Save changes" : "Add to schedule"}
          </Button>
        </>
      }
    >
      <div className="form form--grid">
        <Select label="What is it?" value={kind} onChange={(e) => setKind(e.target.value as EventKind)}>
          {(Object.keys(KIND_LABEL) as EventKind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k]}
            </option>
          ))}
        </Select>
        <Field label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={show("title")} />
        <div className="form__pair">
          <Field
            label="Starts"
            type="datetime-local"
            value={start}
            onChange={(e) => {
              const s = e.target.value;
              const length = new Date(end).getTime() - new Date(start).getTime();
              setStart(s);
              if (s && length > 0) setEnd(toLocalInput(new Date(new Date(s).getTime() + length).toISOString()));
            }}
            error={show("start")}
          />
          <Field label="Ends" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} error={show("end")} />
        </div>
        <Field label="Venue" value={venue} onChange={(e) => setVenue(e.target.value)} error={show("venue")} />
        <TextArea label="Notes for the choir (optional)" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} hint="What to bring, warm-up time, dress code." />
        <fieldset className="picks">
          <legend className="field__label">Songs we&rsquo;ll work on</legend>
          {songs.length === 0 ? (
            <p className="field__hint">Add songs to the library first.</p>
          ) : (
            <div className="picks__list">
              {songs.map((s) => (
                <label key={s.id} className="pick">
                  <input
                    type="checkbox"
                    checked={picked.includes(s.id)}
                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, s.id] : p.filter((x) => x !== s.id)))}
                  />
                  <span>{s.title}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        {error && <ErrorNote message={error} />}
      </div>
    </Dialog>
  );
}
