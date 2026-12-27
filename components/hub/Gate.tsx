"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { isPhone, PART_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import { VOICE_PARTS, type Member, type VoicePart } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";
import { AuthFrame } from "./AuthFrame";
import { Button, Choice, ErrorNote, Field } from "./ui";

/** Signed in, but not ready for the app: no voice part yet, or not approved. */
export const needsGate = (m: Member) => m.status !== "active" || !m.voicePart;

/** Shown in place of the app until needsGate() is false. */
export function Gate({ member }: { member: Member }) {
  const { logout, refresh } = useSession();
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const footer = (
    <button
      type="button"
      className="auth__link"
      onClick={async () => {
        await logout();
        router.replace("/login");
      }}
    >
      Sign out
    </button>
  );

  if (member.status === "inactive")
    return (
      <AuthFrame title="Your account is off" lede="It isn't active at the moment. Speak to a choir leader if that's a mistake." footer={footer}>
        {null}
      </AuthFrame>
    );

  if (!member.voicePart) return <Details member={member} footer={footer} />;

  return (
    <AuthFrame title="Almost there" lede={`Thanks, ${member.name}. A leader needs to approve your account before you can see the choir's songs and schedule.`} footer={footer}>
      <Button
        busy={checking}
        onClick={async () => {
          setChecking(true);
          await refresh();
          setChecking(false);
        }}
      >
        Check again
      </Button>
    </AuthFrame>
  );
}

/** Google gives us a name and email only, so ask for the rest. */
function Details({ member, footer }: { member: Member; footer: React.ReactNode }) {
  const { setMember } = useSession();
  const [name, setName] = useState(member.name);
  const [phone, setPhone] = useState(member.phone ?? "");
  const [part, setPart] = useState<VoicePart | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthFrame title="Tell us about you" lede="A few details so your leaders know who you are." footer={footer}>
      <form
        className="form"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return setError("Enter your name.");
          if (phone.trim() && !isPhone(phone)) return setError("Enter a Nigerian number, like 0803 123 4567.");
          if (!part) return setError("Choose the part you sing.");
          setBusy(true);
          setError(null);
          try {
            setMember(await api.updateMe({ name: name.trim(), phone: phone.trim() || undefined, voicePart: part }));
          } catch (err) {
            setError(errorMessage(err));
            setBusy(false);
          }
        }}
      >
        <Field label="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        <Field label="Phone (optional)" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} hint="Leaders use it for last-minute changes." />
        <div className="field">
          <p className="field__label">Your voice part</p>
          <Choice label="Your voice part" options={VOICE_PARTS.map((p) => ({ value: p, label: PART_LABEL[p], tone: p }))} value={part} onChange={setPart} />
          <p className="field__hint">Not sure? Pick your best guess; a leader can change it.</p>
        </div>
        {error && <ErrorNote message={error} />}
        <Button type="submit" busy={busy}>
          Continue
        </Button>
      </form>
    </AuthFrame>
  );
}
