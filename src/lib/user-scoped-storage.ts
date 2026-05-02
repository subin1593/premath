/** 브라우저에 저장되는 학습/설정 값을 계정별로 분리 (유저 수 제한 없음, 서버는 RLS로 동일) */
const PREFIX = "premath:v1:uid:";

/** 풀이 진행 로컬 초기화 후 같은 탭의 홈·퀴즈 UI 동기화용 */
export const PREMATH_QUIZ_RESET_EVENT = "premath:quiz-reset";

export function userStorageKey(userId: string, key: string): string {
  return `${PREFIX}${userId}:${key}`;
}

const LEGACY_UNSCOPED_KEYS = [
  "onboardingComplete",
  "dailyGoal",
  "grade",
  "difficulty",
  "chapter",
  "userName",
  "streakGoal",
  "correctCount",
  "currentProblemIndex",
  "lastWrongProblem",
  "streak",
  "notif_daily",
  "notif_streak",
  "notif_marketing",
  "notif_time",
] as const;

/** 계정 전환·로그아웃 시 공용(접두사 없음) 키를 지워 다른 유저에게 섞이지 않게 함 */
export function clearLegacyUnscopedKeys(): void {
  for (const k of LEGACY_UNSCOPED_KEYS) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
}

/** 예전(접두사 없음) 키를 현재 로그인 uid 아래로 옮긴 뒤, 공용 키는 제거해 다음 계정이 동일 데이터를 물려받지 않게 함 */
export function migrateLegacyLocalStorageToUser(userId: string): void {
  for (const k of LEGACY_UNSCOPED_KEYS) {
    const legacy = localStorage.getItem(k);
    if (legacy == null) continue;
    const scoped = userStorageKey(userId, k);
    if (localStorage.getItem(scoped) == null) {
      localStorage.setItem(scoped, legacy);
    }
    localStorage.removeItem(k);
  }
}

export function userStorageGet(userId: string, key: string): string | null {
  return localStorage.getItem(userStorageKey(userId, key));
}

export function userStorageSet(userId: string, key: string, value: string): void {
  localStorage.setItem(userStorageKey(userId, key), value);
}

export function userStorageRemove(userId: string, key: string): void {
  localStorage.removeItem(userStorageKey(userId, key));
}

/** 오늘 풀이 진행·로컬 스트릭 표시만 초기화 (설정·온보딩은 유지) */
export function resetLocalQuizProgressForUser(userId: string): void {
  userStorageSet(userId, "correctCount", "0");
  userStorageSet(userId, "currentProblemIndex", "0");
  userStorageRemove(userId, "lastWrongProblem");
  userStorageSet(userId, "streak", "0");
}
