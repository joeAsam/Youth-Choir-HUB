"use client";

import { useState } from "react";
import { Avatar, Button, Dialog, Empty, ErrorNote, PageHead, Select, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { fmtDate, partName, PART_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import { VOICE_PARTS, type Member, type Role, type VoicePart } from "@/lib/types";
import { errorMessage, useResource } from "@/lib/useResource";

export default function MembersPage() {
  const { isLeader, member: me, setMember } = useSession();
  const toast = useToast();
  const members = useResource(() => api.members());
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Member | null>(null);
  const [role, setRole] = useState<Role>("chorister");
  const [part, setPart] = useState<VoicePart>("soprano");
  const [busy, setBusy] = useState(false);
  const pending = useResource(() => (isLeader ? api.pendingMembers() : Promise.resolve([] as Member[])), [isLeader]);
  const [deciding, setDeciding] = useState<string | null>(null);

  const decide = async (m: Member, status: "active" | "inactive") => {
    setDeciding(m.id);
    try {
      const updated = await api.updateMember(m.id, { status });
      pending.setData((l) => (l ?? []).filter((x) => x.id !== m.id));
      if (status === "active") members.setData((l) => [...(l ?? []), updated].sort((a, b) => a.name.localeCompare(b.name)));
      toast(status === "active" ? `${m.name} is in.` : `Turned down ${m.name}.`);
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setDeciding(null);
    }
  };

  const shown = (members.data ?? []).filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="page">
      <PageHead kicker="The choir" title="Members">
        {members.data ? `${members.data.length} singers in the choir.` : "Everyone in the choir, by part."}
      </PageHead>

      {pending.error && <ErrorNote message={pending.error} onRetry={pending.reload} />}
      {!!pending.data?.length && (
        <section className="panel panel--feature approvals" aria-labelledby="pending-title">
          <div className="panel__head">
            <h2 id="pending-title">Waiting for approval</h2>
            <span className="tag">{pending.data.length}</span>
          </div>
          <ul>
            {pending.data.map((m) => (
              <li key={m.id} className="person">
                <Avatar name={m.name} part={m.voicePart} />
                <span className="person__text">
                  <strong>{m.name}</strong>
                  <small>
                    {partName(m.voicePart)} · {m.email}
                    {m.phone ? ` · ${m.phone}` : ""}
                  </small>
                </span>
                <span className="row">
                  <Button size="sm" busy={deciding === m.id} onClick={() => decide(m, "active")}>
                    Approve
                  </Button>
                  <Button size="sm" variant="quiet" disabled={deciding === m.id} onClick={() => decide(m, "inactive")}>
                    Turn down
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="toolbar">
        <label className="search">
          <span className="sr-only">Search members</span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m14 14 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input type="search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {members.loading && !members.data ? (
        <Skeleton lines={6} />
      ) : members.error ? (
        <ErrorNote message={members.error} onRetry={members.reload} />
      ) : shown.length === 0 ? (
        <Empty title="No one by that name">Check the spelling, or clear the search.</Empty>
      ) : (
        <div className="parts">
          {[...VOICE_PARTS, null].map((p) => {
            const people = shown.filter((m) => m.voicePart === p);
            if (!people.length) return null;
            return (
              <section key={p ?? "none"} className="panel partcol" data-part={p ?? undefined} aria-labelledby={`part-${p}`}>
                <h2 id={`part-${p}`} className="partcol__head">
                  {partName(p)}
                  <span>{people.length}</span>
                </h2>
                <ul>
                  {people.map((m) => (
                    <li key={m.id} className="person">
                      <Avatar name={m.name} part={m.voicePart} />
                      <span className="person__text">
                        <strong>
                          {m.name}
                          {m.id === me?.id && <span className="muted"> (you)</span>}
                        </strong>
                        <small>
                          {m.role === "leader" ? "Leader · " : ""}
                          {isLeader && m.phone ? m.phone : m.joinedAt ? `Joined ${fmtDate(m.joinedAt)}` : "Member"}
                        </small>
                      </span>
                      {isLeader && (
                        <Button
                          size="sm"
                          variant="quiet"
                          aria-label={`Change ${m.name}'s part or role`}
                          onClick={() => {
                            setEditing(m);
                            setRole(m.role);
                            setPart(m.voicePart ?? "soprano");
                          }}
                        >
                          Edit
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.name}` : ""}
        footer={
          <>
            <Button variant="quiet" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              busy={busy}
              onClick={async () => {
                if (!editing) return;
                setBusy(true);
                try {
                  const updated = await api.updateMember(editing.id, { role, voicePart: part });
                  members.setData((l) => (l ?? []).map((x) => (x.id === updated.id ? updated : x)));
                  if (updated.id === me?.id) setMember(updated);
                  toast(`Saved ${updated.name}.`);
                  setEditing(null);
                } catch (e) {
                  toast(errorMessage(e), "error");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="form">
          <Select label="Voice part" value={part} onChange={(e) => setPart(e.target.value as VoicePart)}>
            {VOICE_PARTS.map((p) => (
              <option key={p} value={p}>
                {PART_LABEL[p]}
              </option>
            ))}
          </Select>
          <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as Role)} hint="Leaders can manage songs, rehearsals, the register and notices.">
            <option value="chorister">Chorister</option>
            <option value="leader">Leader</option>
          </Select>
        </div>
      </Dialog>
    </div>
  );
}
