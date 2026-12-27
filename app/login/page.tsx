"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthFrame } from "@/components/hub/AuthFrame";
import { GoogleButton } from "@/components/hub/GoogleButton";
import { Button, ErrorNote, Field } from "@/components/hub/ui";
import { isMock } from "@/lib/api";
import { DEMO_PASSWORD } from "@/lib/api/seed";
import { useSession } from "@/lib/session";
import { errorMessage } from "@/lib/useResource";

function nextPath() {
  if (typeof window === "undefined") return "/home";
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/home";
}

export default function LoginPage() {
  const { login, member, loading } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && member) router.replace(nextPath());
  }, [loading, member, router]);

  const signIn = async (e: string, p: string, which: string) => {
    setBusy(which);
    setError(null);
    try {
      await login(e, p);
      router.replace(nextPath());
    } catch (err) {
      setError(errorMessage(err));
      setBusy(null);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    signIn(email, password, "form");
  };

  return (
    <AuthFrame
      title="Welcome back"
      lede="Sign in to see this week's rehearsal, your songs and the latest notices."
      footer={
        <>
          New to the choir? <Link href="/signup">Create your account</Link>
        </>
      }
    >
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <ErrorNote message={error} />}
        <Button type="submit" busy={busy === "form"} disabled={!email || !password}>
          Sign in
        </Button>
        <p className="auth__alt">
          <Link href="/forgot-password">Forgot your password?</Link>
        </p>
      </form>
      <GoogleButton next={nextPath} />

      {isMock && (
        <div className="trydemo">
          <p className="trydemo__label">Demo data is on. Try it as</p>
          <div className="trydemo__row">
            <Button variant="ghost" size="sm" busy={busy === "leader"} onClick={() => signIn("director@choir.test", DEMO_PASSWORD, "leader")}>
              A leader
            </Button>
            <Button variant="ghost" size="sm" busy={busy === "chorister"} onClick={() => signIn("ada@choir.test", DEMO_PASSWORD, "chorister")}>
              A chorister
            </Button>
          </div>
        </div>
      )}
    </AuthFrame>
  );
}
