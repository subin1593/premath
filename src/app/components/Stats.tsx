import { useCallback, useEffect, useState } from "react";
import { Flame, Trophy, Target, TrendingUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  fetchProfile,
  fetchStudyDatesInMonth,
  profileAccuracyPercent,
  subscribeProfileRealtime,
  subscribeStudyDaysRealtime,
  type Profile,
} from "../../lib/profile";

type DayCell = {
  date: number | null;
  completed: boolean;
  isPast: boolean;
  isToday: boolean;
};

export default function Stats() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [studyDates, setStudyDates] = useState<Set<string>>(new Set());
  const [loadError, setLoadError] = useState<string | null>(null);

  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth();

  const refreshStudyDates = useCallback(async () => {
    const dates = await fetchStudyDatesInMonth(year, monthIndex);
    setStudyDates(new Set(dates));
  }, [year, monthIndex]);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    (async () => {
      const p = await fetchProfile();
      if (cancelled) return;
      if (!p) {
        setLoadError("프로필을 불러올 수 없습니다.");
        return;
      }
      setProfile(p);
      setLoadError(null);
    })();

    const unsubProfile = subscribeProfileRealtime(user.id, (row) => {
      if (!cancelled) setProfile(row);
    });
    const unsubDays = subscribeStudyDaysRealtime(user.id, () => {
      void refreshStudyDates();
    });

    void refreshStudyDates();

    return () => {
      cancelled = true;
      unsubProfile();
      unsubDays();
    };
  }, [user, refreshStudyDates]);

  const getDaysInMonth = (): DayCell[] => {
    const days: DayCell[] = [];
    const today = now.getDate();
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const startPadding = firstDay.getDay();

    for (let i = 0; i < startPadding; i++) {
      days.push({ date: null, completed: false, isPast: false, isToday: false });
    }

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const completed = studyDates.has(dateStr);
      const isToday = d === today;
      const isPast = d < today;
      days.push({ date: d, completed, isPast, isToday });
    }

    return days;
  };

  const days = getDaysInMonth();
  const accuracy = profile ? profileAccuracyPercent(profile) : 0;
  const monthLabel = `${year}년 ${monthIndex + 1}월`;

  if (!user) {
    return (
      <div className="min-h-full bg-[#121212] p-6">
        <p className="text-center text-gray-400">로그인이 필요합니다.</p>
      </div>
    );
  }

  if (loadError && !profile) {
    return (
      <div className="min-h-full bg-[#121212] p-6">
        <p className="text-center text-red-400">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="min-h-full overflow-auto bg-[#121212] p-6">
      <div className="mx-auto max-w-md">
        <h1 className="mb-6 text-3xl font-bold text-white">학습 통계</h1>

        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white p-6 text-center">
            <Flame className="mx-auto mb-2 text-[#FF0000]" size={32} />
            <div className="mb-1 text-3xl font-bold text-black">{profile?.current_streak_days ?? 0}일</div>
            <div className="text-sm text-gray-600">현재 연속</div>
          </div>

          <div className="rounded-2xl bg-[#FF0000] p-6 text-center">
            <Trophy className="mx-auto mb-2 text-white" size={32} />
            <div className="mb-1 text-3xl font-bold text-white">{profile?.longest_streak_days ?? 0}일</div>
            <div className="text-sm text-gray-200">최장 기록</div>
          </div>

          <div className="rounded-2xl border-2 border-[#2C2C2C] bg-[#1A1A1A] p-6 text-center">
            <Target className="mx-auto mb-2 text-white" size={28} />
            <div className="mb-1 text-2xl font-bold text-white">{profile?.total_attempts ?? 0}</div>
            <div className="text-sm text-gray-400">총 푼 문제</div>
          </div>

          <div className="rounded-2xl border-2 border-[#2C2C2C] bg-[#1A1A1A] p-6 text-center">
            <TrendingUp className="mx-auto mb-2 text-white" size={28} />
            <div className="mb-1 text-2xl font-bold text-white">{accuracy}%</div>
            <div className="text-sm text-gray-400">정답률</div>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border-2 border-[#2C2C2C] bg-[#1A1A1A] p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Flame className="text-white" size={24} />
            {monthLabel} 학습 캘린더
          </h2>

          <div className="mb-3 grid grid-cols-7 gap-2">
            {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
              <div key={day} className="text-center text-sm font-semibold text-gray-400">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day, index) => (
              <div key={index} className="aspect-square">
                {day.date != null ? (
                  <div
                    className={`flex h-full w-full items-center justify-center rounded-lg text-sm font-bold transition-all ${
                      day.completed
                        ? "bg-white text-black"
                        : day.isToday
                          ? "border-2 border-[#FF0000] bg-[#2C2C2C] text-white"
                          : day.isPast
                            ? "bg-[#1A1A1A] text-gray-600"
                            : "bg-[#2C2C2C] text-gray-400"
                    }`}
                  >
                    {day.date}
                  </div>
                ) : (
                  <div />
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded bg-white" />
              <span className="text-gray-400">학습함</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-2 border-[#FF0000] bg-[#2C2C2C]" />
              <span className="text-gray-400">오늘</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 text-center">
          <h3 className="mb-2 text-xl font-bold text-black">🎉 계속 이어가요!</h3>
          <p className="text-sm text-black">
            연속 <span className="font-bold">{profile?.current_streak_days ?? 0}일</span> · 최고{" "}
            <span className="font-bold">{profile?.longest_streak_days ?? 0}일</span>
          </p>
          <p className="mt-2 text-xs text-gray-600">문제를 풀 때마다 이 페이지와 설정에 바로 반영됩니다.</p>
        </div>
      </div>
    </div>
  );
}
