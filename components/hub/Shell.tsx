"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { isMock } from "@/lib/api";
import { resetMockData } from "@/lib/api/mock";
import { partName } from "@/lib/format";
import { useSession } from "@/lib/session";
import { HubBrand } from "./Brand";
import { Gate, needsGate } from "./Gate";
import { Avatar, ErrorNote, Skeleton } from "./ui";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const NAV = [
  { href: "/home", label: "Home", short: "Home", icon: icon("M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"), tab: true },
  { href: "/songs", label: "Songs", short: "Songs", icon: icon("M9 18.5a2.5 2.5 0 1 1-2.5-2.5H9V5l10-2v13.5a2.5 2.5 0 1 1-2.5-2.5H19"), tab: true },
  { href: "/rehearsals", label: "Schedule", short: "Schedule", icon: icon("M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M8 3v5M16 3v5"), tab: true },
  { href: "/attendance", label: "Attendance", short: "Attendance", icon: icon("M4 19V9M10 19V5M16 19v-7M21 19H3"), tab: false },
  { href: "/announcements", label: "Announcements", short: "Notices", icon: icon("M4 10v4h3l6 4V6L7 10zM17 9a4 4 0 0 1 0 6"), tab: true },
  { href: "/dues", label: "Dues", short: "Dues", icon: icon("M4 7h16v11H4zM4 11h16M8 15h3"), tab: false },
  { href: "/members", label: "Members", short: "Members", icon: icon("M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.2A6.5 6.5 0 0 1 21.5 20"), tab: false },
];

export function Shell({ children }: { children: ReactNode }) {
  const { member, choir, loading, error, refresh, logout } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !member && !error) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, member, error, pathname, router]);

  if (error && !member) {
    return (
      <div className="hub hub--loading">
        <ErrorNote message={error} onRetry={refresh} />
      </div>
    );
  }

  if (loading || !member) {
    return (
      <div className="hub hub--loading">
        <Skeleton lines={4} />
      </div>
    );
  }

  if (needsGate(member)) return <Gate member={member} />;

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="hub">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside className="side" aria-label="Choir hub">
        <HubBrand href="/home" className="side__brand" />
        {choir && <p className="side__choir">{choir.name}</p>}
        <nav className="side__nav" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="side__link" aria-current={active(item.href) ? "page" : undefined}>
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="side__me">
          <Link href="/profile" className="side__profile" aria-current={active("/profile") ? "page" : undefined}>
            <Avatar name={member.name} part={member.voicePart} />
            <span>
              <strong>{member.name}</strong>
              <small>
                {partName(member.voicePart)} · {member.role === "leader" ? "Leader" : "Chorister"}
              </small>
            </span>
          </Link>
          <button
            type="button"
            className="side__out"
            onClick={async () => {
              await logout();
              router.replace("/login");
            }}
          >
            Sign out
          </button>
        </div>
        {isMock && (
          <p className="side__demo">
            Demo data
            <button
              type="button"
              onClick={() => {
                resetMockData();
                window.location.reload();
              }}
            >
              Reset
            </button>
          </p>
        )}
      </aside>

      <header className="topbar">
        <HubBrand href="/home" />
        <Link href="/profile" className="topbar__me" aria-label="Your profile">
          <Avatar name={member.name} part={member.voicePart} size={34} />
        </Link>
      </header>

      <main id="main" className="hub__main">
        {children}
      </main>

      <nav className="tabs" aria-label="Main">
        {NAV.filter((n) => n.tab).map((item) => (
          <Link key={item.href} href={item.href} className="tabs__link" aria-current={active(item.href) ? "page" : undefined}>
            {item.icon}
            <span>{item.short}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
