"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, Button, Choice, ErrorNote, Field, PageHead, useToast } from "@/components/hub/ui";
import { api } from "@/lib/api";
import { fmtDate, isPhone, PART_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";
import { VOICE_PARTS, type VoicePart } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";

export default function ProfilePage() {
  const { member, setMember, logout } = useSession();
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(member!.name);
  const [phone, setPhone] = useState(member!.phone ?? "");
  const [part, setPart] = useState<VoicePart | null>(member!.voicePart);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = name !== member!.name || phone !== (member!.phone ?? "") || part !== member!.voicePart;

  return (
    <div className="page page--narrow">
      <PageHead kicker="Your account" title="Profile" />

      <section className="panel profile">
        <div className="profile__id">
          <Avatar name={member!.name} part={member!.voicePart} size={64} />
          <div>
            <p className="profile__name">{member!.name}</p>
            <p className="muted">
              {member!.email} · {member!.role === "leader" ? "Leader" : "Chorister"}
              {member!.joinedAt && ` · joined ${fmtDate(member!.joinedAt)}`}
            </p>
          </div>
        </div>

        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return setError("Your name can't be empty.");
            if (phone.trim() && !isPhone(phone)) return setError("Enter a Nigerian number, like 0803 123 4567.");
            setBusy(true);
            setError(null);
            try {
              setMember(await api.updateMe({ name: name.trim(), phone: phone.trim() || undefined, voicePart: part ?? undefined }));
              toast("Profile saved.");
            } catch (err) {
              setError(errorMessage(err));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="Phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} hint="Only leaders can see it." />
          <div className="field">
            <p className="field__label">Voice part</p>
            <Choice label="Voice part" options={VOICE_PARTS.map((p) => ({ value: p, label: PART_LABEL[p], tone: p }))} value={part} onChange={setPart} />
          </div>
          {error && <ErrorNote message={error} />}
          <div className="row">
            <Button type="submit" busy={busy} disabled={!dirty}>
              Save changes
            </Button>
          </div>
        </form>
      </section>

      <section className="panel profile__more">
        <Link href="/attendance" className="profile__link">
          Your attendance history
        </Link>
        <Link href="/dues" className="profile__link">
          Dues
        </Link>
        <Link href="/members" className="profile__link">
          Choir members
        </Link>
        <Button
          variant="ghost"
          onClick={async () => {
            await logout();
            router.replace("/login");
          }}
        >
          Sign out
        </Button>
      </section>
    </div>
  );
}
