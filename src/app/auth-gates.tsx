import { Navigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import { userStorageGet } from "../lib/user-scoped-storage";

function FullScreenLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#121212] text-white">
      <p className="text-sm text-gray-400">불러오는 중…</p>
    </div>
  );
}

/** 로그인한 사용자는 홈으로 */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoading />;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** 로그인 필요. 온보딩 미완료 시 온보딩으로 */
export function AppGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoading />;
  if (!user) return <Navigate to="/login" replace />;
  if (!userStorageGet(user.id, "onboardingComplete")) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

/** 로그인 + 온보딩 미완료만 허용 */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoading />;
  if (!user) return <Navigate to="/login" replace />;
  if (userStorageGet(user.id, "onboardingComplete")) return <Navigate to="/" replace />;
  return <>{children}</>;
}
