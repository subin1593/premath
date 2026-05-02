import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";
import { migrateLegacyLocalStorageToUser } from "./user-scoped-storage";

/** JWT 기준 로그인 uid — RLS와 동일한 주체로만 profiles·study_days 조회·수정 */
export async function resolveAuthUserId(sb: SupabaseClient): Promise<string | null> {
  const {
    data: { user },
    error,
  } = await sb.auth.getUser();
  if (error || !user?.id) return null;
  return user.id;
}

/** 트리거가 없었거나 예전 계정일 때 public.profiles 행 보장 */
export async function ensureUserProfile(user: User): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;

  const jwtUid = await resolveAuthUserId(sb);
  if (!jwtUid || jwtUid !== user.id) return;

  migrateLegacyLocalStorageToUser(user.id);

  const meta = user.user_metadata as { display_name?: string } | undefined;
  const fromMeta = typeof meta?.display_name === "string" ? meta.display_name.trim() : "";
  const fromEmail =
    user.email && user.email.includes("@") ? user.email.split("@")[0]?.trim() || "" : "";
  const displayName = fromMeta || fromEmail || "학습자";

  const { data: row } = await sb.from("profiles").select("id").eq("id", jwtUid).maybeSingle();
  if (row) return;

  const { error } = await sb.from("profiles").insert({ id: jwtUid, display_name: displayName });
  if (error) console.error("[ensureUserProfile]", error.message);
}

export type Profile = {
  id: string;
  display_name: string;
  current_streak_days: number;
  longest_streak_days: number;
  total_attempts: number;
  correct_attempts: number;
  last_study_date: string | null;
  updated_at: string;
};

export function profileAccuracyPercent(p: Pick<Profile, "total_attempts" | "correct_attempts">): number {
  if (!p.total_attempts) return 0;
  return Math.round((100 * p.correct_attempts) / p.total_attempts);
}

export async function fetchProfile(): Promise<Profile | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const uid = await resolveAuthUserId(sb);
  if (!uid) return null;
  const { data, error } = await sb.from("profiles").select("*").eq("id", uid).maybeSingle();
  if (error || !data) return null;
  return data as Profile;
}

export async function updateProfileDisplayName(displayName: string): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const uid = await resolveAuthUserId(sb);
  if (!uid) return false;
  const { error } = await sb.from("profiles").update({ display_name: displayName }).eq("id", uid);
  return !error;
}

export async function recordQuizAttempt(correct: boolean): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.rpc("record_quiz_attempt", { p_correct: correct });
  if (error) console.error("[record_quiz_attempt]", error.message);
}

/** 서버 프로필 통계·학습일 기록 초기화 (RLS 우회 RPC) */
export async function resetLearningProgress(): Promise<{ error: string | null }> {
  const sb = getSupabase();
  if (!sb) return { error: "Supabase가 설정되어 있지 않습니다." };
  const { error } = await sb.rpc("reset_learning_progress");
  if (error) return { error: error.message };
  return { error: null };
}

export async function fetchStudyDatesInMonth(year: number, monthIndex: number): Promise<string[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const uid = await resolveAuthUserId(sb);
  if (!uid) return [];
  const start = new Date(year, monthIndex, 1).toISOString().slice(0, 10);
  const end = new Date(year, monthIndex + 1, 0).toISOString().slice(0, 10);
  const { data, error } = await sb
    .from("study_days")
    .select("study_date")
    .eq("user_id", uid)
    .gte("study_date", start)
    .lte("study_date", end);
  if (error || !data) return [];
  return data.map((r) => (r as { study_date: string }).study_date);
}

export function subscribeProfileRealtime(userId: string, onProfile: (row: Profile) => void): () => void {
  const sb = getSupabase();
  if (!sb) return () => {};

  const channel = sb
    .channel(`realtime:profiles:${userId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "profiles", filter: `id=eq.${userId}` },
      (payload) => {
        const row = (payload.new as Profile) || null;
        if (row?.id) onProfile(row);
      }
    )
    .subscribe();

  return () => {
    sb.removeChannel(channel);
  };
}

export function subscribeStudyDaysRealtime(userId: string, onChange: () => void): () => void {
  const sb = getSupabase();
  if (!sb) return () => {};

  const channel = sb
    .channel(`realtime:study_days:${userId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "study_days", filter: `user_id=eq.${userId}` },
      () => onChange()
    )
    .subscribe();

  return () => {
    sb.removeChannel(channel);
  };
}
