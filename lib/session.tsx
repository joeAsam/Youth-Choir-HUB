"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Choir, Member, SignupInput } from "./types";
import { errorMessage } from "./useResource";

type SessionState = {
  member: Member | null;
  choir: Choir | null;
  loading: boolean;
  /** Set when we couldn't find out who is signed in, e.g. the server is down. Not the same as signed out. */
  error: string | null;
  isLeader: boolean;
  login: (email: string, password: string) => Promise<Member>;
  /** Null when the email has to be confirmed before signing in. */
  signup: (input: SignupInput) => Promise<Member | null>;
  logout: () => Promise<void>;
  /** Asks the server again who is signed in, e.g. to see if a leader has approved them. */
  refresh: () => Promise<void>;
  setMember: (member: Member) => void;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null);
  const [choir, setChoir] = useState<Choir | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setMember(await api.me());
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    try {
      return api.onSignedOut(() => setMember(null));
    } catch {
      /* Supabase isn't configured: refresh() has already reported it */
    }
  }, [refresh]);

  // The choir's details need a signed-in member, so load them once there is one.
  const memberId = member?.id;
  useEffect(() => {
    if (!memberId) return;
    let alive = true;
    api.choir().then(
      (c) => alive && setChoir(c),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [memberId]);

  const login = useCallback(async (email: string, password: string) => {
    const signedIn = await api.login(email, password);
    setMember(signedIn);
    setError(null);
    return signedIn;
  }, []);

  const signup = useCallback(async (input: SignupInput) => {
    const created = await api.signup(input);
    if (created) setMember(created);
    return created;
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setMember(null);
  }, []);

  const value = useMemo(
    () => ({ member, choir, loading, error, isLeader: member?.role === "leader", login, signup, logout, refresh, setMember }),
    [member, choir, loading, error, login, signup, logout, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
