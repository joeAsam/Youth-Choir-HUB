"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { DueForm } from "@/components/hub/DueForm";
import { Avatar, Button, Dialog, Empty, ErrorNote, Field, PageHead, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { fmtDate, fmtMoney, partName } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Payment } from "@/lib/types";
import { errorMessage, useResource } from "@/lib/useResource";

const FILTERS = { all: "Everyone", unpaid: "Unpaid", paid: "Paid" } as const;

function MarkPaid({ payment, amount, onClose, onSave }: { payment: Payment; amount: number; onClose: () => void; onSave: (amountPaid: number, note?: string) => Promise<void> }) {
  const [paid, setPaid] = useState(String(amount));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog
      open
      onClose={onClose}
      title={`${payment.name} has paid`}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button
            busy={busy}
            onClick={async () => {
              if (!(Number(paid) > 0)) return setError("Enter an amount above zero.");
              setBusy(true);
              try {
                await onSave(Number(paid), note.trim() || undefined);
              } catch (e) {
                setError(errorMessage(e));
                setBusy(false);
              }
            }}
          >
            Mark as paid
          </Button>
        </>
      }
    >
      <div className="form">
        <Field label="Amount received (₦)" type="number" inputMode="decimal" min="0" step="0.01" value={paid} onChange={(e) => setPaid(e.target.value)} />
        <Field label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} hint="e.g. cash, or bank transfer" />
        {error && <ErrorNote message={error} />}
      </div>
    </Dialog>
  );
}

export default function DuePage() {
  const { id } = useParams<{ id: string }>();
  const { isLeader } = useSession();
  const router = useRouter();
  const toast = useToast();
  const dues = useResource(() => api.dues());
  const payments = useResource(() => (isLeader ? api.payments(id) : Promise.resolve([] as Payment[])), [id, isLeader]);
  const [filter, setFilter] = useState<keyof typeof FILTERS>("all");
  const [marking, setMarking] = useState<Payment | null>(null);
  const [undoing, setUndoing] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [busy, setBusy] = useState(false);

  const back = (
    <Link href="/dues" className="back">
      ← Dues
    </Link>
  );

  if (!isLeader) return <div className="page">{back}<Empty title="For leaders only">Your own dues are on the Dues page.</Empty></div>;
  if ((dues.loading && !dues.data) || (payments.loading && !payments.data)) return <div className="page"><Skeleton lines={6} /></div>;
  const due = dues.data?.find((d) => d.id === id);
  if (dues.error || payments.error || !due)
    return (
      <div className="page">
        {back}
        <ErrorNote message={dues.error ?? payments.error ?? "That due doesn't exist any more."} onRetry={() => (dues.reload(), payments.reload())} />
      </div>
    );

  const rows = payments.data ?? [];
  const paid = rows.filter((p) => p.paid);
  const shown = rows.filter((p) => filter === "all" || p.paid === (filter === "paid"));
  const replace = (p: Payment) => payments.setData((l) => (l ?? []).map((x) => (x.memberId === p.memberId ? p : x)));

  return (
    <div className="page">
      {back}
      <PageHead
        kicker={due.dueDate ? `Pay by ${fmtDate(due.dueDate)}` : "No deadline"}
        title={due.title}
        actions={
          <>
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button size="sm" variant="quiet" onClick={() => setRemoving(true)}>
              Delete
            </Button>
          </>
        }
      >
        {fmtMoney(due.amount)} each{due.description ? `. ${due.description}` : ""}
      </PageHead>

      <section className="panel panel--feature">
        <p className="stat">
          <strong>{fmtMoney(paid.reduce((sum, p) => sum + p.amountPaid, 0))}</strong>
          <span>
            from {paid.length} of {rows.length} members
          </span>
        </p>
      </section>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter payments">
          {(Object.keys(FILTERS) as Array<keyof typeof FILTERS>).map((f) => (
            <button key={f} type="button" className="fchip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {FILTERS[f]}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <Empty title={filter === "unpaid" && rows.length ? "Everyone has paid" : "No one here"} />
      ) : (
        <section className="panel">
          <ul className="duelist">
            {shown.map((p) => (
              <li key={p.memberId} className="due">
                <Avatar name={p.name} part={p.voicePart} size={32} />
                <span className="due__text">
                  <strong>{p.name}</strong>
                  <small>
                    {p.paid ? `${fmtMoney(p.amountPaid)}${p.paidAt ? ` on ${fmtDate(p.paidAt)}` : ""}${p.note ? ` · ${p.note}` : ""}` : partName(p.voicePart)}
                  </small>
                </span>
                {p.paid ? (
                  <Button
                    size="sm"
                    variant="quiet"
                    busy={undoing === p.memberId}
                    aria-label={`Mark ${p.name} as unpaid`}
                    onClick={async () => {
                      setUndoing(p.memberId);
                      try {
                        replace(await api.setPayment(id, p.memberId, { paid: false }));
                        toast(`${p.name} is marked unpaid.`);
                      } catch (e) {
                        toast(errorMessage(e), "error");
                      } finally {
                        setUndoing(null);
                      }
                    }}
                  >
                    Undo
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" aria-label={`Mark ${p.name} as paid`} onClick={() => setMarking(p)}>
                    Mark paid
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {marking && (
        <MarkPaid
          payment={marking}
          amount={due.amount}
          onClose={() => setMarking(null)}
          onSave={async (amountPaid, note) => {
            replace(await api.setPayment(id, marking.memberId, { paid: true, amountPaid, note }));
            toast(`${marking.name} is marked paid.`);
            setMarking(null);
          }}
        />
      )}
      {editing && (
        <DueForm
          due={due}
          onClose={() => setEditing(false)}
          onSave={async (input) => {
            const updated = await api.updateDue(id, input);
            dues.setData((l) => (l ?? []).map((d) => (d.id === id ? { ...d, ...updated } : d)));
            setEditing(false);
            toast("Changes saved.");
          }}
        />
      )}
      <Dialog
        open={removing}
        onClose={() => setRemoving(false)}
        title={`Delete ${due.title}?`}
        footer={
          <>
            <Button variant="quiet" onClick={() => setRemoving(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              busy={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await api.deleteDue(id);
                  toast(`Deleted ${due.title}.`);
                  router.replace("/dues");
                } catch (e) {
                  toast(errorMessage(e), "error");
                  setBusy(false);
                }
              }}
            >
              Delete due
            </Button>
          </>
        }
      >
        <p className="prose">The record of who paid goes with it. This can&rsquo;t be undone.</p>
      </Dialog>
    </div>
  );
}
