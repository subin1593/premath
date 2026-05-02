import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { getSupabase } from "../../lib/supabase";
import { toast } from "sonner";

function authErrorToast(title: string, message: string) {
  if (/rate limit|over_email_send|too many requests|email rate limit/i.test(message)) {
    toast.error(title, {
      duration: 16_000,
      description:
        "Supabase 무료 플랜은 확인 메일 발송 횟수가 제한됩니다. 대시보드 → Authentication → Providers → Email에서 «Confirm email»을 끄거나, Resend 등 커스텀 SMTP를 연결한 뒤 잠시 후 다시 시도하세요.",
    });
    return;
  }
  toast.error(message);
}

export default function Signup() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("비밀번호는 6자 이상이어야 합니다.");
      return;
    }
    if (!getSupabase()) {
      toast.error("Supabase가 설정되지 않았습니다.");
      return;
    }
    setSubmitting(true);
    const { error, session } = await signUp(email.trim(), password, displayName.trim() || "학습자");
    setSubmitting(false);
    if (error) {
      authErrorToast("회원가입에 실패했습니다", error.message);
      return;
    }
    if (session) {
      toast.success("가입되었습니다. 이어서 학습 설정을 진행해 주세요.");
      navigate("/onboarding", { replace: true });
      return;
    }
    toast.success("가입되었습니다. 로그인해 주세요.");
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-[#121212] px-6 py-8">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="mb-2 text-center text-3xl font-bold text-white">회원가입</h1>
        <p className="mb-8 text-center text-sm text-gray-400">Premath 학습을 시작하세요</p>
        <p className="mb-4 rounded-lg border border-[#2C2C2C] bg-[#252525] px-3 py-2 text-center text-[11px] leading-relaxed text-gray-400">
          이메일과 비밀번호만으로 계정이 만들어집니다. 계정마다 서버에 학습 통계가 따로 저장됩니다.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#2C2C2C] bg-[#1A1A1A] p-6">
          <div>
            <label className="mb-1 block text-sm text-gray-300">표시 이름</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-[#2C2C2C] bg-[#2C2C2C] px-4 py-3 text-white placeholder-gray-500 focus:border-white focus:outline-none"
              placeholder="닉네임"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-gray-300">이메일</label>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#2C2C2C] bg-[#2C2C2C] px-4 py-3 text-white placeholder-gray-500 focus:border-white focus:outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-gray-300">비밀번호 (6자 이상)</label>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#2C2C2C] bg-[#2C2C2C] px-4 py-3 text-white focus:border-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-white py-3.5 font-bold text-black transition-opacity disabled:opacity-50"
          >
            {submitting ? "처리 중…" : "가입하기"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          이미 계정이 있으신가요?{" "}
          <Link to="/login" className="font-semibold text-white underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
