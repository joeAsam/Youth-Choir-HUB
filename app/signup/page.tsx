"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthFrame } from "@/components/hub/AuthFrame";
import { Button, Choice, ErrorNote, Field } from "@/components/hub/ui";
import { PART_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import { VOICE_PARTS, type VoicePart } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";

export default function SignupPage() {
  const { signup, member, loading } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [part, setPart] = useState<VoicePart | null>(null);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && member) router.replace("/home");
  }, [loading, member, router]);

  const problems = {
    name: name.trim() ? undefined : "Enter your name.",
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter an email like name@example.com.",
    password: password.length >= 8 ? undefined : "Use at least 8 characters.",
    part: part ? undefined : "Choose the part you sing.",
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (Object.values(problems).some(Boolean) || !part) return;
    setBusy(true);
    setError(null);
    try {
      await signup({ name, email, password, voicePart: part, phone });
      router.replace("/home");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const show = (key: keyof typeof problems) => (touched ? problems[key] : undefined);

  return (
    <AuthFrame
      title="Join the choir"
      lede="Create your account to get rehearsal times, sheet music and practice tracks for your part."
      footer={
        <>
          Already have an account? <Link href="/login">Sign in</Link>
        </>
      }
    >
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={show("name")} />
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={show("email")} />
        <Field label="Phone (optional)" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} hint="Leaders use it for last-minute changes." />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={show("password")}
          hint="At least 8 characters."
        />
        <div className="field">
          <p className="field__label" id="part-label">
            Your voice part
          </p>
          <Choice label="Your voice part" options={VOICE_PARTS.map((p) => ({ value: p, label: PART_LABEL[p], tone: p }))} value={part} onChange={setPart} />
          {show("part") ? <p className="field__error">{show("part")}</p> : <p className="field__hint">Not sure? Pick your best guess; a leader can change it.</p>}
        </div>
        {error && <ErrorNote message={error} />}
        <Button type="submit" busy={busy}>
          Create account
        </Button>
      </form>
    </AuthFrame>
  );
}
