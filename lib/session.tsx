"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Choir, Member, SignupInput } from "./types";

type SessionState = {
  member: Member | null;
  choir: Choir | null;
  loading: boolean;
  isLeader: boolean;
  login: (email: string, password: string) => Promise<Member>;
  signup: (input: SignupInput) => Promise<Member>;
  logout: () => Promise<void>;
  setMember: (member: Member) => void;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null);
  const [choir, setChoir] = useState<Choir | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([api.me().catch(() => null), api.choir().catch(() => null)]).then(([me, c]) => {
      if (!alive) return;
      setMember(me);
      setChoir(c);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await api.login(email, password);
    setMember(session.member);
    return session.member;
  }, []);

  const signup = useCallback(async (input: SignupInput) => {
    const session = await api.signup(input);
    setMember(session.member);
    return session.member;
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setMember(null);
  }, []);

  const value = useMemo(
    () => ({ member, choir, loading, isLeader: member?.role === "leader", login, signup, logout, setMember }),
    [member, choir, loading, login, signup, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
