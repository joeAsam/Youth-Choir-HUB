"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame } from "@/components/hub/AuthFrame";
import { Button, ErrorNote, Field, Skeleton, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { errorMessage } from "@/lib/useResource";

/** The link in the reset email signs the person in and lands here. */
export default function ResetPasswordPage() {
  const { member, loading } = useSession();
  const router = useRouter();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading)
    return (
      <AuthFrame title="Choose a new password" lede="One moment." footer={null}>
        <Skeleton lines={2} />
      </AuthFrame>
    );

  if (!member)
    return (
      <AuthFrame title="That link has expired" lede="Reset links work once and don't last long. Ask for a new one." footer={<Link href="/login">Back to sign in</Link>}>
        <Button onClick={() => router.push("/forgot-password")}>Send a new link</Button>
      </AuthFrame>
    );

  return (
    <AuthFrame title="Choose a new password" lede={`For ${member.email}.`} footer={<Link href="/home">Keep my old password</Link>}>
      <form
        className="form"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (password.length < 8) return setError("Use at least 8 characters.");
          setBusy(true);
          setError(null);
          try {
            await api.setPassword(password);
            toast("Password changed.");
            router.replace("/home");
          } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
          }
        }}
      >
        <Field label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters." />
        {error && <ErrorNote message={error} />}
        <Button type="submit" busy={busy}>
          Save password
        </Button>
      </form>
    </AuthFrame>
  );
}
