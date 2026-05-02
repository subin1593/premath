import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { FileSignature, Sparkles } from "lucide-react";
import { fetchChapterTitles } from "../../lib/premath-data";
import { useAuth } from "../../contexts/AuthContext";
import { getSupabase } from "../../lib/supabase";
import { resolveAuthUserId } from "../../lib/profile";
import { userStorageSet } from "../../lib/user-scoped-storage";

export default function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("중3");
  const [dailyGoal, setDailyGoal] = useState(5);
  const [difficulty, setDifficulty] = useState("중");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [currentChapters, setCurrentChapters] = useState<string[]>([]);
  const [chaptersLoading, setChaptersLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setChaptersLoading(true);
    fetchChapterTitles(grade).then((titles) => {
      if (!cancelled) {
        setCurrentChapters(titles);
        setSelectedChapter("");
        setChaptersLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [grade]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const uid = user.id;
    userStorageSet(uid, "userName", name.trim());
    userStorageSet(uid, "grade", grade);
    userStorageSet(uid, "dailyGoal", dailyGoal.toString());
    userStorageSet(uid, "difficulty", difficulty);
    userStorageSet(uid, "chapter", selectedChapter);
    userStorageSet(uid, "onboardingComplete", "true");
    userStorageSet(uid, "correctCount", "0");
    userStorageSet(uid, "currentProblemIndex", "0");

    const sb = getSupabase();
    if (sb) {
      const jwtUid = await resolveAuthUserId(sb);
      if (jwtUid === uid) {
        const display = name.trim() || "학습자";
        await sb.from("profiles").upsert({ id: jwtUid, display_name: display }, { onConflict: "id" });
      }
    }

    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-block mb-4"
          >
            <FileSignature size={64} className="text-white" />
          </motion.div>
          <h1
            className="text-3xl font-bold text-white mb-2"
            style={{
              textShadow: "0 0 10px rgba(255, 255, 255, 0.5)"
            }}
          >
            Premath 학습 계약서
          </h1>
          <p className="text-gray-400">나와의 약속을 설정해주세요</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bg-[#1A1A1A] rounded-2xl border-2 border-white p-8 shadow-2xl">
            <div className="flex items-center gap-2 mb-6 text-white">
              <Sparkles size={20} />
              <span className="text-sm font-bold">계약 조건</span>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-white mb-2 text-sm">
                  제1조: 학습자 성명
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="이름을 입력하세요"
                  className="w-full bg-[#2C2C2C] border-2 border-[#2C2C2C] rounded-lg px-4 py-3 text-white focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white mb-3 text-sm">
                  제2조: 학년 선택
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["중1", "중2", "중3"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrade(g)}
                      className={`py-3 rounded-lg font-bold transition-all ${
                        grade === g
                          ? "bg-white text-black border-2 border-white"
                          : "bg-[#2C2C2C] text-gray-400 hover:bg-[#3C3C3C] border-2 border-transparent"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-white mb-3 text-sm">
                  제3조: 일일 학습 목표 (맞춰야 할 문제 수)
                </label>
                <div className="flex items-center gap-4 mb-2">
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Number(e.target.value))}
                    className="flex-1"
                    style={{
                      accentColor: "#FF0000"
                    }}
                  />
                  <div className="bg-[#FF0000] text-white px-4 py-2 rounded-lg font-bold min-w-[80px] text-center">
                    {dailyGoal}문제
                  </div>
                </div>
                <p className="text-gray-400 text-xs">
                  하루에 {dailyGoal}문제를 맞추면 유튜브를 볼 수 있습니다
                </p>
              </div>

              <div>
                <label className="block text-white mb-3 text-sm">
                  제4조: 학습할 단원
                </label>
                <div className="bg-[#2C2C2C] rounded-lg p-4 max-h-48 overflow-y-auto">
                  <div className="space-y-2">
                    {chaptersLoading && (
                      <p className="text-gray-400 text-sm px-4 py-3">단원 불러오는 중…</p>
                    )}
                    {!chaptersLoading && currentChapters.length === 0 && (
                      <p className="text-gray-400 text-sm px-4 py-3">단원이 없습니다. Supabase 환경 변수를 확인해 주세요.</p>
                    )}
                    {currentChapters.map((chapter) => (
                      <button
                        key={chapter}
                        type="button"
                        onClick={() => setSelectedChapter(chapter)}
                        className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all ${
                          selectedChapter === chapter
                            ? "bg-white text-black"
                            : "bg-transparent text-gray-400 hover:bg-[#3C3C3C]"
                        }`}
                      >
                        {chapter}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-gray-400 text-xs mt-2">
                  {selectedChapter ? `선택한 단원: ${selectedChapter}` : "단원을 선택해주세요"}
                </p>
              </div>

              <div>
                <label className="block text-white mb-3 text-sm">
                  제5조: 난이도 설정
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["하", "중", "상"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`py-3 rounded-lg font-bold transition-all ${
                        difficulty === d
                          ? "bg-white text-black"
                          : "bg-[#2C2C2C] text-gray-400 hover:bg-[#3C3C3C]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <p className="text-gray-400 text-xs mt-2">
                  {difficulty === "하" && "기본 개념 위주의 쉬운 문제"}
                  {difficulty === "중" && "표준 난이도의 문제"}
                  {difficulty === "상" && "심화 응용 문제"}
                </p>
              </div>
            </div>

            <div className="mt-8 p-4 bg-[#2C2C2C] rounded-lg border border-[#2C2C2C]">
              <p className="text-white text-sm leading-relaxed">
                본인 <span className="font-bold">{name || "___________"}</span>은(는)
                <span className="font-bold"> {selectedChapter}</span> 단원을 중심으로
                위 조건에 따라 매일 <span className="font-bold">{dailyGoal}문제</span>를
                맞추어 학습 목표를 달성할 것을 약속합니다.
              </p>
            </div>

            <motion.button
              type="submit"
              disabled={!name.trim() || !selectedChapter}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-6 bg-white hover:bg-gray-200 text-black py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              계약 완료하고 시작하기
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
