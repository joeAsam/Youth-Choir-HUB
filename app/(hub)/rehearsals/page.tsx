"use client";

import { useState } from "react";
import { RehearsalRow, RsvpControl, RsvpCounts } from "@/components/hub/bits";
import { RehearsalForm } from "@/components/hub/RehearsalForm";
import { Button, Empty, ErrorNote, PageHead, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useResource } from "@/lib/useResource";

export default function RehearsalsPage() {
  const { isLeader, choir } = useSession();
  const toast = useToast();
  const [when, setWhen] = useState<"upcoming" | "past">("upcoming");
  const list = useResource(() => api.rehearsals(when), [when]);
  const songs = useResource(() => api.songs());
  const [adding, setAdding] = useState(false);

  return (
    <div className="page">
      <PageHead
        kicker="What's on"
        title="Schedule"
        actions={
          isLeader && (
            <Button size="sm" onClick={() => setAdding(true)}>
              Add to schedule
            </Button>
          )
        }
      >
        Tell us if you&rsquo;re coming so leaders can plan sections.
      </PageHead>

      <div className="tabs-inline" role="tablist" aria-label="Which dates">
        {(["upcoming", "past"] as const).map((w) => (
          <button key={w} type="button" role="tab" aria-selected={when === w} className="tabs-inline__tab" onClick={() => setWhen(w)}>
            {w === "upcoming" ? "Upcoming" : "Past"}
          </button>
        ))}
      </div>

      {list.loading && !list.data ? (
        <Skeleton lines={5} />
      ) : list.error ? (
        <ErrorNote message={list.error} onRetry={list.reload} />
      ) : !list.data?.length ? (
        <Empty title={when === "upcoming" ? "Nothing scheduled" : "Nothing in the past yet"}>
          {when === "upcoming" ? (isLeader ? "Schedule the next rehearsal so everyone can plan for it." : "Your leaders haven't scheduled the next rehearsal yet.") : "Rehearsals and services move here once they're over."}
        </Empty>
      ) : (
        <div className="rlist">
          {list.data.map((r) => (
            <RehearsalRow key={r.id} rehearsal={r}>
              {when === "upcoming" ? (
                <>
                  <RsvpControl rehearsal={r} size="sm" onChange={(u) => list.setData((l) => l?.map((x) => (x.id === u.id ? u : x)) ?? null)} />
                  {isLeader && <RsvpCounts rehearsal={r} />}
                </>
              ) : (
                <span className={`tag ${r.attendanceTaken ? "" : "tag--quiet"}`}>{r.attendanceTaken ? "Register taken" : "No register"}</span>
              )}
            </RehearsalRow>
          ))}
        </div>
      )}

      {adding && (
        <RehearsalForm
          open
          songs={songs.data ?? []}
          defaultVenue={choir?.defaultVenue ?? ""}
          onClose={() => setAdding(false)}
          onSave={async (input) => {
            await api.createRehearsal(input);
            setAdding(false);
            toast("Added to the schedule.");
            if (when === "upcoming") list.reload();
            else setWhen("upcoming");
          }}
        />
      )}
    </div>
  );
}
