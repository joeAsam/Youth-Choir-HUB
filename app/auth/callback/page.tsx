"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthFrame } from "@/components/hub/AuthFrame";
import { NEXT_KEY } from "@/components/hub/GoogleButton";
import { ErrorNote, Skeleton } from "@/components/hub/ui";
import { useSession } from "@/lib/session";

/**
 * Google and the confirmation email send people here with the session in the address. Supabase
 * picks it up as the page loads, so this only has to wait for it and move on.
 */
export default function CallbackPage() {
  const { member, loading, error } = useSession();
  const router = useRouter();
  const [refused, setRefused] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search);
    if (params.has("error")) setRefused("That link has expired or was already used. Try signing in again.");
  }, []);

  useEffect(() => {
    if (loading || !member) return;
    let next = "/home";
    try {
      next = sessionStorage.getItem(NEXT_KEY) ?? next;
      sessionStorage.removeItem(NEXT_KEY);
    } catch {
      /* storage unavailable */
    }
    router.replace(next);
  }, [loading, member, router]);

  const message = refused ?? error ?? (!loading && !member ? "We couldn't sign you in. Try again." : null);

  return (
    <AuthFrame title={message ? "That didn't work" : "Signing you in"} lede={message ? "You can go back and try again." : "One moment."} footer={<Link href="/login">Back to sign in</Link>}>
      {message ? <ErrorNote message={message} /> : <Skeleton lines={2} />}
    </AuthFrame>
  );
}
