import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { getSupabase } from "../../lib/supabase";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!getSupabase()) {
      toast.error("Supabase가 설정되지 않았습니다.");
      return;
    }
    setSubmitting(true);
    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (error) {
      const msg = error.message;
      if (/invalid login credentials/i.test(msg)) {
        toast.error("로그인할 수 없습니다", {
          duration: 9000,
          description:
            "이메일과 비밀번호가 맞는지 확인해 주세요. 가입 직후라면 메일함(스팸함 포함)에서 인증 링크를 눌러야 로그인될 수 있습니다. Supabase에서 이메일 인증을 끈 경우에는 인증 없이 로그인됩니다.",
        });
      } else {
        toast.error(msg);
      }
      return;
    }
    toast.success("로그인되었습니다.");
    navigate("/", { replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-[#121212] px-6 py-8">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="mb-2 text-center text-3xl font-bold text-white">Premath</h1>
        <p className="mb-8 text-center text-sm text-gray-400">계정으로 로그인하세요</p>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#2C2C2C] bg-[#1A1A1A] p-6">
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
            <label className="mb-1 block text-sm text-gray-300">비밀번호</label>
            <input
              type="password"
              autoComplete="current-password"
              required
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
            {submitting ? "로그인 중…" : "로그인"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          계정이 없으신가요?{" "}
          <Link to="/signup" className="font-semibold text-white underline">
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}
