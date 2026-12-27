"use client";

import Link from "next/link";
import { useState } from "react";
import { DueForm } from "@/components/hub/DueForm";
import { Button, Empty, ErrorNote, PageHead, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { fmtDate, fmtMoney } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useResource } from "@/lib/useResource";

function Mine() {
  const mine = useResource(() => api.myDues());
  if (mine.loading && !mine.data) return <Skeleton lines={4} />;
  if (mine.error) return <ErrorNote message={mine.error} onRetry={mine.reload} />;
  if (!mine.data?.length) return <Empty title="Nothing to pay">Dues and levies appear here when a leader adds them.</Empty>;
  const owed = mine.data.filter((d) => !d.paid).reduce((sum, d) => sum + d.amount, 0);
  return (
    <div className="att">
      <section className="panel panel--feature">
        <p className="panel__label">You owe</p>
        <p className="stat">
          <strong>{fmtMoney(owed)}</strong>
          <span>{owed ? "Pay a leader, and they'll mark it here." : "All paid up. Thank you."}</span>
        </p>
      </section>
      <section className="panel">
        <h2 className="panel__label">Your dues</h2>
        <ul className="duelist">
          {mine.data.map((d) => (
            <li key={d.dueId} className="due">
              <span className="due__text">
                <strong>{d.title}</strong>
                <small>{d.paid ? `Paid ${fmtMoney(d.amountPaid)}${d.paidAt ? ` on ${fmtDate(d.paidAt)}` : ""}` : d.dueDate ? `Pay by ${fmtDate(d.dueDate)}` : "No deadline"}</small>
              </span>
              <span className="due__amount">{fmtMoney(d.amount)}</span>
              <span className={`tag ${d.paid ? "tag--quiet" : "tag--bad"}`}>{d.paid ? "Paid" : "Unpaid"}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Everyone() {
  const toast = useToast();
  const dues = useResource(() => api.dues());
  const [adding, setAdding] = useState(false);
  return (
    <>
      <div className="toolbar">
        <Button size="sm" onClick={() => setAdding(true)}>
          Add a due
        </Button>
      </div>
      {dues.loading && !dues.data ? (
        <Skeleton lines={4} />
      ) : dues.error ? (
        <ErrorNote message={dues.error} onRetry={dues.reload} />
      ) : !dues.data?.length ? (
        <Empty title="No dues yet">Add one and every current member starts as unpaid.</Empty>
      ) : (
        <section className="panel">
          <ul className="duelist">
            {dues.data.map((d) => (
              <li key={d.id} className="due">
                <span className="due__text">
                  <strong>
                    <Link href={`/dues/${d.id}`}>{d.title}</Link>
                  </strong>
                  <small>
                    {fmtMoney(d.amount)} each{d.dueDate ? ` · by ${fmtDate(d.dueDate)}` : ""}
                  </small>
                </span>
                {d.totals && (
                  <>
                    <span className="due__amount">{fmtMoney(d.totals.collected)}</span>
                    <span className="tag tag--quiet">
                      {d.totals.paid} of {d.totals.paid + d.totals.unpaid} paid
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {adding && (
        <DueForm
          onClose={() => setAdding(false)}
          onSave={async (input) => {
            await api.createDue(input);
            setAdding(false);
            toast(`Added ${input.title}.`);
            dues.reload();
          }}
        />
      )}
    </>
  );
}

export default function DuesPage() {
  const { isLeader } = useSession();
  const [view, setView] = useState<"everyone" | "mine">(isLeader ? "everyone" : "mine");
  return (
    <div className="page">
      <PageHead kicker="Money" title="Dues">
        {isLeader ? "Add dues and levies, and keep track of who has paid." : "What you've paid, and what's left."}
      </PageHead>
      {isLeader && (
        <div className="tabs-inline" role="tablist" aria-label="Whose dues">
          {(["everyone", "mine"] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} className="tabs-inline__tab" onClick={() => setView(v)}>
              {v === "everyone" ? "Everyone" : "Mine"}
            </button>
          ))}
        </div>
      )}
      {isLeader && view === "everyone" ? <Everyone /> : <Mine />}
    </div>
  );
}
