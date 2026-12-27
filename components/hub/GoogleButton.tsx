"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/useResource";
import { Button, ErrorNote } from "./ui";

/** Where to go after Google sends the browser back; read by /auth/callback. */
export const NEXT_KEY = "choirhub:next";

export function GoogleButton({ next }: { next?: () => string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="auth__google">
      <p className="auth__or">or</p>
      <Button
        variant="ghost"
        busy={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            sessionStorage.setItem(NEXT_KEY, next?.() ?? "/home");
          } catch {
            /* storage unavailable: they'll land on the home page */
          }
          try {
            await api.loginWithGoogle();
          } catch (e) {
            setError(errorMessage(e));
            setBusy(false);
          }
        }}
      >
        Continue with Google
      </Button>
      {error && <ErrorNote message={error} />}
    </div>
  );
}
