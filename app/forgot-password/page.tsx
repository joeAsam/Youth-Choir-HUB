"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthFrame } from "@/components/hub/AuthFrame";
import { Button, ErrorNote, Field } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/useResource";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthFrame
      title={sent ? "Check your email" : "Reset your password"}
      lede={sent ? `If ${email.trim()} has an account, a link to choose a new password is on its way.` : "Enter your email and we'll send you a link to choose a new one."}
      footer={<Link href="/login">Back to sign in</Link>}
    >
      {sent ? (
        <p className="muted">Nothing there after a few minutes? Look in your spam folder.</p>
      ) : (
        <form
          className="form"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError(null);
            try {
              await api.sendPasswordReset(email);
              setSent(true);
            } catch (err) {
              setError(errorMessage(err));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <ErrorNote message={error} />}
          <Button type="submit" busy={busy} disabled={!/^\S+@\S+\.\S+$/.test(email.trim())}>
            Send the link
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}
