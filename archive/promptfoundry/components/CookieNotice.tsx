"use client";

import { useEffect, useState } from "react";

const KEY = "pf-analytics-choice";

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(KEY);
    } catch {
      stored = null;
    }
    setVisible(stored === null);

    const reopen = () => {
      if (window.location.hash === "#cookie-notice") setVisible(true);
    };
    window.addEventListener("hashchange", reopen);
    return () => window.removeEventListener("hashchange", reopen);
  }, []);

  const choose = (choice: "declined" | "accepted") => {
    try {
      window.localStorage.setItem(KEY, choice);
    } catch {
      /* storage unavailable: the choice lasts for this page view only */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside className="cookie" id="cookie-notice" aria-label="Analytics cookies">
      <p>
        We use optional analytics cookies to see which pages help people ship.
        No ads and no data sales. <a href="#top">Privacy policy</a>
      </p>
      <div>
        <button type="button" className="cookie__decline" onClick={() => choose("declined")}>
          Decline
        </button>
        <button type="button" className="cookie__accept" onClick={() => choose("accepted")}>
          Accept analytics
        </button>
      </div>
    </aside>
  );
}
