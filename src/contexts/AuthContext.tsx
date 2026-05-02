import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase } from "../lib/supabase";
import { ensureUserProfile } from "../lib/profile";
import { clearLegacyUnscopedKeys, userStorageRemove } from "../lib/user-scoped-storage";

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: { message: string } | null }>;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ error: { message: string } | null; session: Session | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const lastUserId = useRef<string | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }

    sb.auth
      .getSession()
      .then(({ data: { session: s } }) => {
        const u = s?.user ?? null;
        lastUserId.current = u?.id ?? null;
        setSession(s);
        setUser(u);
        // 프로필 보장은 UI를 막지 않음 (Supabase 지연·hang 시 무한 "불러오는 중" 방지)
        if (u) void ensureUserProfile(u);
      })
      .finally(() => setLoading(false));

    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((event, s) => {
      const next = s?.user ?? null;
      const prevId = lastUserId.current;
      const nextId = next?.id ?? null;

      if (prevId && (event === "SIGNED_OUT" || (nextId && prevId !== nextId))) {
        clearLegacyUnscopedKeys();
        ["correctCount", "currentProblemIndex", "lastWrongProblem"].forEach((k) =>
          userStorageRemove(prevId, k)
        );
      }

      lastUserId.current = nextId;
      setSession(s);
      setUser(next);
      if (next) void ensureUserProfile(next);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const sb = getSupabase();
    if (!sb) return { error: { message: "Supabase 환경 변수를 확인해 주세요." } };
    const { error } = await sb.auth.signInWithPassword({ email, password });
    return { error: error ? { message: error.message } : null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    const sb = getSupabase();
    if (!sb) return { error: { message: "Supabase 환경 변수를 확인해 주세요." }, session: null };
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: origin ? `${origin}/login` : undefined,
      },
    });
    return {
      error: error ? { message: error.message } : null,
      session: data.session ?? null,
    };
  }, []);

  const signOut = useCallback(async () => {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({ user, session, loading, signIn, signUp, signOut }),
    [user, session, loading, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
