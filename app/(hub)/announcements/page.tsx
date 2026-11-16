"use client";

import { useState } from "react";
import { Button, Dialog, Empty, ErrorNote, Field, PageHead, Skeleton, TextArea, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Announcement } from "@/lib/types";
import { errorMessage, useResource } from "@/lib/useResource";

const order = (list: Announcement[]) => [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));

function Composer({ onPosted }: { onPosted: (a: Announcement) => void }) {
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="panel compose"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!title.trim() || !body.trim()) return setError("Add a title and a message.");
        setBusy(true);
        setError(null);
        try {
          onPosted(await api.createAnnouncement({ title: title.trim(), body: body.trim(), pinned }));
          setTitle("");
          setBody("");
          setPinned(false);
          toast("Notice posted.");
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="panel__label">Post a notice</h2>
      <Field label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <TextArea label="Message" rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="compose__foot">
        <label className="check">
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
          Pin to the top
        </label>
        <Button type="submit" size="sm" busy={busy}>
          Post notice
        </Button>
      </div>
      {error && <ErrorNote message={error} />}
    </form>
  );
}

export default function AnnouncementsPage() {
  const { isLeader } = useSession();
  const toast = useToast();
  const list = useResource(() => api.announcements());
  const [removing, setRemoving] = useState<Announcement | null>(null);
  const [busy, setBusy] = useState(false);

  const replace = (a: Announcement) => list.setData((l) => order((l ?? []).map((x) => (x.id === a.id ? a : x))));

  return (
    <div className="page">
      <PageHead kicker="Noticeboard" title="Announcements">
        News from your leaders: concerts, changes, reminders.
      </PageHead>

      <div className={isLeader ? "split" : ""}>
        <div className="split__main">
          {list.loading && !list.data ? (
            <Skeleton lines={6} />
          ) : list.error ? (
            <ErrorNote message={list.error} onRetry={list.reload} />
          ) : !list.data?.length ? (
            <Empty title="No notices yet">{isLeader ? "Post the first one; everyone sees it on their home page." : "Leaders' announcements will appear here."}</Empty>
          ) : (
            <ul className="notes notes--full">
              {list.data.map((n) => (
                <li key={n.id} className="panel notice" data-pinned={n.pinned || undefined}>
                  <p className="notice__meta">
                    {n.pinned && <span className="tag">Pinned</span>}
                    {n.authorName} · {fmtDate(n.createdAt)}
                  </p>
                  <h2>{n.title}</h2>
                  <p className="notice__body">{n.body}</p>
                  {isLeader && (
                    <div className="row">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          try {
                            replace(await api.updateAnnouncement(n.id, { pinned: !n.pinned }));
                          } catch (e) {
                            toast(errorMessage(e), "error");
                          }
                        }}
                      >
                        {n.pinned ? "Unpin" : "Pin"}
                      </Button>
                      <Button size="sm" variant="quiet" onClick={() => setRemoving(n)}>
                        Delete
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        {isLeader && (
          <aside className="split__side">
            <Composer onPosted={(a) => list.setData((l) => order([a, ...(l ?? [])]))} />
          </aside>
        )}
      </div>

      <Dialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        title="Delete this notice?"
        footer={
          <>
            <Button variant="quiet" onClick={() => setRemoving(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              busy={busy}
              onClick={async () => {
                if (!removing) return;
                setBusy(true);
                try {
                  await api.deleteAnnouncement(removing.id);
                  list.setData((l) => (l ?? []).filter((x) => x.id !== removing.id));
                  toast("Notice deleted.");
                  setRemoving(null);
                } catch (e) {
                  toast(errorMessage(e), "error");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Delete notice
            </Button>
          </>
        }
      >
        <p className="prose">&ldquo;{removing?.title}&rdquo; will disappear for everyone. This can&rsquo;t be undone.</p>
      </Dialog>
    </div>
  );
}
