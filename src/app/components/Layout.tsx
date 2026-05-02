import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Home, Settings, BarChart3 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { resetLearningProgress } from "../../lib/profile";
import { PREMATH_QUIZ_RESET_EVENT, resetLocalQuizProgressForUser } from "../../lib/user-scoped-storage";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [resetting, setResetting] = useState(false);

  const navItems = [
    { path: "/settings", icon: Settings, label: "설정" },
    { path: "/", icon: Home, label: "홈" },
    { path: "/stats", icon: BarChart3, label: "통계" },
  ];

  async function handleResetQuizProgress() {
    if (!user || resetting) return;
    const ok = window.confirm(
      "오늘 풀이 진행과 서버의 학습 통계(시도·정답·연속일·캘린더)를 모두 초기화할까요? 이 작업은 되돌릴 수 없습니다."
    );
    if (!ok) return;
    setResetting(true);
    resetLocalQuizProgressForUser(user.id);
    const { error } = await resetLearningProgress();
    setResetting(false);
    if (error) {
      window.alert(`초기화에 실패했습니다: ${error}`);
      return;
    }
    window.dispatchEvent(new CustomEvent(PREMATH_QUIZ_RESET_EVENT));
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#121212]">
      <div
        className="shrink-0 flex justify-end border-b border-[#1f1f1f] px-2"
        style={{ paddingTop: "max(2px, env(safe-area-inset-top, 0px))" }}
      >
        <button
          type="button"
          disabled={!user || resetting}
          onClick={() => void handleResetQuizProgress()}
          className="py-0.5 text-[10px] leading-tight text-gray-500 hover:text-gray-300 disabled:opacity-40"
        >
          {resetting ? "초기화 중…" : "reset"}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </div>

      <nav
        className="shrink-0 border-t border-[#2C2C2C] bg-[#121212] px-6 pt-3"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="flex justify-around items-center max-w-md mx-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  isActive ? "text-[#FF0000]" : "text-gray-400"
                }`}
              >
                <Icon size={24} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
