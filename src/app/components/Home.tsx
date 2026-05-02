import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Youtube, Zap } from "lucide-react";
import YoutubeCharacter from "./YoutubeCharacter";
import { useAuth } from "../../contexts/AuthContext";
import { PREMATH_QUIZ_RESET_EVENT, userStorageGet } from "../../lib/user-scoped-storage";

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dailyGoal = useMemo(
    () => Number((user && userStorageGet(user.id, "dailyGoal")) || "5"),
    [user]
  );
  const [solvedToday, setSolvedToday] = useState(0);
  const [willpower, setWillpower] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    const syncFromStorage = () => {
      const correctCount = Number(userStorageGet(uid, "correctCount") || "0");
      const savedStreak = Number(userStorageGet(uid, "streak") || "0");
      setSolvedToday(correctCount);
      setWillpower(Math.min((correctCount / Math.max(dailyGoal, 1)) * 100, 100));
      setStreak(savedStreak);
    };
    syncFromStorage();
    const onReset = () => syncFromStorage();
    window.addEventListener(PREMATH_QUIZ_RESET_EVENT, onReset);
    return () => window.removeEventListener(PREMATH_QUIZ_RESET_EVENT, onReset);
  }, [user, dailyGoal]);

  return (
    <div className="min-h-full flex flex-col items-center justify-center px-6 py-8 bg-[#121212]">
      <div className="text-center mb-6">
        <h1
          className="text-4xl font-bold mb-4"
          style={{
            color: "#FFB3B3",
            textShadow: "0 0 15px rgba(255, 0, 0, 0.6), 0 0 30px rgba(255, 0, 0, 0.4)"
          }}
        >
          Premath
        </h1>
        <div className="text-gray-300">
          {willpower === 0 ? (
            <div className="flex flex-col gap-0.5 text-lg leading-snug">
              <p>유티가 방전됐어요!</p>
              <p>유티를 충전시켜볼까요?</p>
            </div>
          ) : willpower >= 100 ? (
            <p className="text-xl font-bold text-white">유티가 깨어났어요!</p>
          ) : (
            <p className="text-lg">조금만 더 충전 시켜 보아요!</p>
          )}
        </div>
      </div>

      <div className="w-full max-w-md mb-6">
        <div className="relative" style={{ height: '340px' }}>
          {/* 집 모양 SVG 배경 */}
          <svg
            className="absolute left-1/2 -translate-x-1/2 top-8"
            width="320"
            height="280"
            viewBox="0 0 320 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* 삼각형 지붕 + 네모 본체 */}
            <path
              d="M160 20 L300 100 L300 260 L20 260 L20 100 Z"
              stroke="white"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* 유티 캐릭터 */}
          <div className="absolute left-1/2 -translate-x-1/2 top-28 z-10">
            <div className="scale-125">
              <YoutubeCharacter willpower={willpower} streak={streak} />
            </div>
          </div>
        </div>

        {/* 충전율 정보 */}
        <div className="space-y-4 px-6 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-white text-lg flex items-center gap-2">
              <Zap
                size={20}
                className="text-[#FF0000]"
                style={{
                  filter: "drop-shadow(0 0 8px rgba(255, 0, 0, 0.8)) drop-shadow(0 0 16px rgba(255, 0, 0, 0.5))"
                }}
              />
              충전율
            </span>
            <span
              className="text-[#FF0000] font-bold text-2xl"
              style={{
                textShadow: "0 0 10px rgba(255, 0, 0, 0.8), 0 0 20px rgba(255, 0, 0, 0.5)"
              }}
            >
              {Math.round(willpower)}%
            </span>
          </div>
          <div className="h-6 bg-[#2C2C2C] rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${willpower}%`,
                background: "linear-gradient(to right, #FFFFFF 0%, #FF0000 100%)"
              }}
            ></div>
          </div>
          <div className="text-center text-white text-base pt-2">
            <span className="font-bold">{solvedToday}</span> / {dailyGoal} 문제
          </div>
        </div>
      </div>

      {solvedToday >= dailyGoal ? (
        <button
          onClick={() => window.location.href = "https://www.youtube.com/"}
          className="bg-[#FF0000] hover:bg-[#CC0000] text-white px-16 py-5 rounded-2xl text-xl font-bold transition-all transform hover:scale-105 flex items-center gap-3 mx-auto"
          style={{
            boxShadow: "0 0 20px rgba(255, 0, 0, 0.6), 0 4px 20px rgba(0, 0, 0, 0.4)"
          }}
        >
          <Youtube size={24} />
          유튜브 보러가기
        </button>
      ) : (
        <button
          onClick={() => navigate("/quiz")}
          className="bg-white hover:bg-gray-200 text-black px-16 py-5 rounded-2xl text-xl font-bold transition-all transform hover:scale-105"
          style={{
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)"
          }}
        >
          시작하기
        </button>
      )}

      <p className="text-gray-400 text-sm mt-6">
        {solvedToday >= dailyGoal
          ? "목표 달성! 이제 자유시간을 즐기세요 🎉"
          : `${dailyGoal}문제를 맞추면 유튜브가 열립니다`}
      </p>
    </div>
  );
}
