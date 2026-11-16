"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, Empty, ErrorNote, PageHead, PartBadge, Skeleton } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { ATTENDANCE_LABEL, fmtDay, PART_LABEL, percent } from "@/lib/format";
import { useSession } from "@/lib/session";
import { VOICE_PARTS, type AttendanceSummary, type Member, type VoicePart } from "@/lib/types";
import { useResource } from "@/lib/useResource";

function Mine() {
  const mine = useResource(() => api.myAttendance());
  if (mine.loading && !mine.data) return <Skeleton lines={5} />;
  if (mine.error) return <ErrorNote message={mine.error} onRetry={mine.reload} />;
  const { summary, history } = mine.data!;
  if (summary.total === 0) return <Empty title="No record yet">Your attendance appears here once a leader takes the register.</Empty>;
  return (
    <div className="att">
      <section className="panel panel--feature att__summary">
        <p className="panel__label">Your attendance</p>
        <p className="stat">
          <strong>{percent(summary.rate)}</strong>
          <span>across {summary.total} rehearsals</span>
        </p>
        <div className="meter" aria-hidden="true">
          <i style={{ width: percent(summary.rate) }} />
        </div>
        <dl className="att__counts">
          {(["present", "late", "absent", "excused"] as const).map((k) => (
            <div key={k}>
              <dt>{ATTENDANCE_LABEL[k]}</dt>
              <dd>{summary[k]}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="panel">
        <h2 className="panel__label">History</h2>
        <ul className="hist">
          {history.map((h) => (
            <li key={h.rehearsalId}>
              <Link href={`/rehearsals/${h.rehearsalId}`}>
                <span>
                  <strong>{h.title}</strong>
                  <small>{fmtDay(h.startsAt)}</small>
                </span>
                <span className={`status status--${h.status}`}>{ATTENDANCE_LABEL[h.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Everyone() {
  const summary = useResource(() => api.attendanceSummary());
  const members = useResource(() => api.members());
  const [part, setPart] = useState<VoicePart | "all">("all");
  const [sort, setSort] = useState<"name" | "rate">("rate");

  const rows = useMemo(() => {
    const byId = new Map((summary.data ?? []).map((s) => [s.memberId, s]));
    return (members.data ?? [])
      .filter((m) => part === "all" || m.voicePart === part)
      .map((m) => ({ m, s: byId.get(m.id) }))
      .filter((r): r is { m: Member; s: AttendanceSummary } => !!r.s)
      .sort((a, b) => (sort === "name" ? a.m.name.localeCompare(b.m.name) : a.s.rate - b.s.rate || a.m.name.localeCompare(b.m.name)));
  }, [summary.data, members.data, part, sort]);

  if ((summary.loading && !summary.data) || (members.loading && !members.data)) return <Skeleton lines={6} />;
  if (summary.error || members.error) return <ErrorNote message={(summary.error ?? members.error)!} onRetry={() => (summary.reload(), members.reload())} />;

  const counted = rows.filter((r) => r.s.total > 0);
  const average = counted.length ? counted.reduce((sum, r) => sum + r.s.rate, 0) / counted.length : 0;
  const partRate = (p: VoicePart) => {
    const list = counted.filter((r) => r.m.voicePart === p);
    return list.length ? list.reduce((sum, r) => sum + r.s.rate, 0) / list.length : null;
  };

  return (
    <div className="att">
      <section className="att__parts">
        <article className="panel panel--feature">
          <p className="panel__label">{part === "all" ? "Whole choir" : PART_LABEL[part]}</p>
          <p className="stat">
            <strong>{percent(average)}</strong>
            <span>average attendance</span>
          </p>
        </article>
        {VOICE_PARTS.map((p) => {
          const rate = partRate(p);
          return (
            <article key={p} className="panel att__part" data-part={p}>
              <p className="panel__label">{PART_LABEL[p]}</p>
              <p className="stat stat--sm">
                <strong>{rate === null ? "—" : percent(rate)}</strong>
              </p>
            </article>
          );
        })}
      </section>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by part">
          {(["all", ...VOICE_PARTS] as const).map((p) => (
            <button key={p} type="button" className="fchip" aria-pressed={part === p} onClick={() => setPart(p)}>
              {p === "all" ? "Everyone" : PART_LABEL[p]}
            </button>
          ))}
        </div>
        <label className="sortby">
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as "name" | "rate")}>
            <option value="rate">Lowest attendance first</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>

      <div className="panel table-card">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col">Part</th>
              <th scope="col">Attendance</th>
              <th scope="col" className="num">Present</th>
              <th scope="col" className="num">Late</th>
              <th scope="col" className="num">Absent</th>
              <th scope="col" className="num">Excused</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ m, s }) => (
              <tr key={m.id}>
                <th scope="row">
                  <span className="who">
                    <Avatar name={m.name} part={m.voicePart} size={30} />
                    {m.name}
                  </span>
                </th>
                <td>
                  <PartBadge part={m.voicePart} />
                </td>
                <td>
                  {s.total === 0 ? (
                    <span className="muted">No record</span>
                  ) : (
                    <span className="rate" data-low={s.rate < 0.7 || undefined}>
                      <span className="meter meter--inline" aria-hidden="true">
                        <i style={{ width: percent(s.rate) }} />
                      </span>
                      {percent(s.rate)}
                    </span>
                  )}
                </td>
                <td className="num">{s.present}</td>
                <td className="num">{s.late}</td>
                <td className="num">{s.absent}</td>
                <td className="num">{s.excused}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AttendancePage() {
  const { isLeader } = useSession();
  const [view, setView] = useState<"everyone" | "mine">(isLeader ? "everyone" : "mine");
  return (
    <div className="page">
      <PageHead kicker="Register" title="Attendance">
        {isLeader ? "Who's been coming, by part. Take the register from each rehearsal's page." : "Your record across rehearsals where the register was taken."}
      </PageHead>
      {isLeader && (
        <div className="tabs-inline" role="tablist" aria-label="Whose attendance">
          <button type="button" role="tab" aria-selected={view === "everyone"} className="tabs-inline__tab" onClick={() => setView("everyone")}>
            Everyone
          </button>
          <button type="button" role="tab" aria-selected={view === "mine"} className="tabs-inline__tab" onClick={() => setView("mine")}>
            Mine
          </button>
        </div>
      )}
      {isLeader && view === "everyone" ? <Everyone /> : <Mine />}
    </div>
  );
}
