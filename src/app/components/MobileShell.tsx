import { Outlet } from "react-router";

/** 앱 전체를 모바일 뷰포트 폭으로 제한 (실제 폰 + 넓은 화면 모두 동일 UX) */
export default function MobileShell() {
  return (
    <div className="flex min-h-dvh justify-center bg-[#0a0a0a]">
      <div
        className="flex min-h-dvh w-full max-w-[430px] flex-col bg-[#121212] shadow-[0_25px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/[0.06] sm:ring-white/10"
        style={{
          paddingTop: "max(0px, env(safe-area-inset-top, 0px))",
          paddingLeft: "max(0px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(0px, env(safe-area-inset-right, 0px))",
        }}
      >
        <Outlet />
      </div>
    </div>
  );
}
