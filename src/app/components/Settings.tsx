import { useState, useEffect } from "react";
import { ChevronRight, User, ChevronDown, Edit2, Check, X, LogOut } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import { fetchChapterTitles } from "../../lib/premath-data";
import { useAuth } from "../../contexts/AuthContext";
import { fetchProfile, updateProfileDisplayName } from "../../lib/profile";
import { userStorageGet, userStorageSet } from "../../lib/user-scoped-storage";

const GRADES = ["중1", "중2", "중3"] as const;

function normalizeGrade(raw: string | null): (typeof GRADES)[number] {
  const v = (raw ?? "").trim().replace(/\s/g, "");
  return (GRADES as readonly string[]).includes(v) ? (v as (typeof GRADES)[number]) : "중3";
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [dailyGoal, setDailyGoal] = useState(5);
  const [grade, setGrade] = useState("중3");
  const [difficulty, setDifficulty] = useState("중");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [showChapterDropdown, setShowChapterDropdown] = useState(false);
  const [userName, setUserName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [streakGoal, setStreakGoal] = useState(10);

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    const savedGoal = userStorageGet(uid, "dailyGoal") || "5";
    const savedGrade = userStorageGet(uid, "grade") || "중3";
    const savedDifficulty = userStorageGet(uid, "difficulty") || "중";
    const savedChapter = userStorageGet(uid, "chapter") || "";
    const savedStreakGoal = userStorageGet(uid, "streakGoal") || "10";

    setDailyGoal(Number(savedGoal));
    setGrade(normalizeGrade(savedGrade));
    setDifficulty(savedDifficulty);
    setSelectedChapter(savedChapter);
    setStreakGoal(Number(savedStreakGoal));

    let cancelled = false;
    void fetchProfile().then((p) => {
      if (cancelled) return;
      const fromServer = p?.display_name?.trim();
      if (fromServer) {
        setUserName(fromServer);
        userStorageSet(uid, "userName", fromServer);
      } else {
        setUserName(userStorageGet(uid, "userName") || "학습자");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const [currentChapters, setCurrentChapters] = useState<string[]>([]);
  const [chaptersLoading, setChaptersLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setChaptersLoading(true);
    fetchChapterTitles(grade).then((titles) => {
      if (!cancelled) {
        setCurrentChapters(titles);
        setChaptersLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [grade]);

  const saveSettings = async () => {
    if (!user) return;
    const uid = user.id;
    userStorageSet(uid, "dailyGoal", dailyGoal.toString());
    userStorageSet(uid, "grade", grade);
    userStorageSet(uid, "difficulty", difficulty);
    userStorageSet(uid, "chapter", selectedChapter);
    userStorageSet(uid, "userName", userName);
    userStorageSet(uid, "streakGoal", streakGoal.toString());
    const ok = await updateProfileDisplayName(userName.trim());
    if (ok) toast.success("설정이 저장되었습니다!");
    else toast.error("설정은 저장됐지만 프로필 이름 동기화에 실패했습니다.");
  };

  const handleEditName = () => {
    setTempName(userName);
    setIsEditingName(true);
  };

  const handleSaveName = async () => {
    if (tempName.trim() && user) {
      const name = tempName.trim();
      const uid = user.id;
      setUserName(name);
      userStorageSet(uid, "userName", name);
      const ok = await updateProfileDisplayName(name);
      setIsEditingName(false);
      if (ok) toast.success("이름이 변경되었습니다!");
      else toast.error("프로필 이름 저장에 실패했습니다.");
    }
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setTempName("");
  };

  return (
    <div className="min-h-full bg-[#121212] p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">설정</h1>

        <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C] mb-4">
          <div className="p-6 border-b border-[#2C2C2C]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                <User size={32} className="text-black" />
              </div>
              <div className="flex-1">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="bg-[#2C2C2C] text-white px-3 py-1 rounded border border-white focus:outline-none"
                      autoFocus
                    />
                    <button type="button" onClick={() => void handleSaveName()} className="text-white">
                      <Check size={20} />
                    </button>
                    <button onClick={handleCancelEdit} className="text-gray-400">
                      <X size={20} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-white text-xl font-bold">{userName}</h2>
                    <button onClick={handleEditName} className="text-white hover:text-gray-300">
                      <Edit2 size={16} />
                    </button>
                  </div>
                )}
                <p className="text-gray-400 text-sm">Premath와 함께 성장중</p>
              </div>
            </div>
          </div>

          <div className="p-6 border-b border-[#2C2C2C]">
            <label className="block text-white mb-3 font-semibold">일일 학습 목표</label>
            <div className="flex items-center gap-4">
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
            <p className="text-gray-400 text-sm mt-2">
              하루에 {dailyGoal}문제를 맞추면 유튜브를 볼 수 있어요
            </p>
          </div>

          <div className="p-6 border-b border-[#2C2C2C]">
            <label className="block text-white mb-3 font-semibold">연속 학습 목표</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={streakGoal}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                if (value === '' || Number(value) > 0) {
                  setStreakGoal(value === '' ? 0 : Number(value));
                }
              }}
              placeholder="목표 일수를 입력하세요"
              className="w-full bg-[#2C2C2C] border-2 border-[#2C2C2C] rounded-lg px-4 py-3 text-[#FF0000] font-bold text-lg focus:border-white focus:outline-none placeholder-gray-500"
            />
            <p className="text-gray-400 text-sm mt-2">
              {streakGoal > 0 ? `${streakGoal}일 연속 학습을 목표로 설정했습니다` : '연속 학습 목표 일수를 입력해주세요'}
            </p>
          </div>

          <div className="relative z-20 p-6 border-b border-[#2C2C2C]">
            <span className="block text-white mb-3 font-semibold" id="settings-grade-label">
              학년 선택
            </span>
            <div
              className="grid w-full grid-cols-3 gap-2"
              role="radiogroup"
              aria-labelledby="settings-grade-label"
            >
              {GRADES.map((g) => (
                <label
                  key={g}
                  className={`flex cursor-pointer items-center justify-center rounded-lg py-3 font-bold transition-all select-none ${
                    grade === g
                      ? "bg-white text-black ring-2 ring-white ring-offset-2 ring-offset-[#1A1A1A]"
                      : "bg-[#2C2C2C] text-gray-400 hover:bg-[#3C3C3C] active:bg-[#454545]"
                  }`}
                >
                  <input
                    type="radio"
                    name="premath-grade"
                    value={g}
                    checked={grade === g}
                    className="sr-only"
                    onChange={() => {
                      if (g !== grade) {
                        setSelectedChapter("");
                        setShowChapterDropdown(false);
                      }
                      setGrade(g);
                    }}
                  />
                  {g}
                </label>
              ))}
            </div>
          </div>

          <div className="p-6 border-b border-[#2C2C2C]">
            <label className="block text-white mb-3 font-semibold">학습할 단원</label>
            <div className="relative">
              <button
                onClick={() => setShowChapterDropdown(!showChapterDropdown)}
                className="w-full bg-[#2C2C2C] text-white py-3 px-4 rounded-lg flex items-center justify-between hover:bg-[#3C3C3C] transition-colors"
              >
                <span className={selectedChapter ? "text-white" : "text-gray-500"}>
                  {selectedChapter || "단원을 선택해주세요"}
                </span>
                <ChevronDown size={20} className={`transition-transform ${showChapterDropdown ? "rotate-180" : ""}`} />
              </button>

              {showChapterDropdown && (
                <div className="absolute z-10 w-full mt-2 bg-[#1A1A1A] border border-[#2C2C2C] rounded-lg max-h-60 overflow-y-auto">
                  {chaptersLoading && (
                    <p className="text-gray-400 text-sm px-4 py-3">불러오는 중…</p>
                  )}
                  {!chaptersLoading && currentChapters.length === 0 && (
                    <p className="text-gray-400 text-sm px-4 py-3">단원이 없습니다.</p>
                  )}
                  {currentChapters.map((chapter) => (
                    <button
                      key={chapter}
                      onClick={() => {
                        setSelectedChapter(chapter);
                        setShowChapterDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-[#2C2C2C] transition-colors ${
                        selectedChapter === chapter ? "bg-[#2C2C2C] text-white" : "text-gray-400"
                      }`}
                    >
                      {chapter}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-6">
            <label className="block text-white mb-3 font-semibold">난이도 설정</label>
            <div className="grid grid-cols-3 gap-2">
              {["하", "중", "상"].map((d) => (
                <button
                  key={d}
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
            <p className="text-gray-400 text-sm mt-2">
              {difficulty === "하" && "기본 개념 위주의 쉬운 문제"}
              {difficulty === "중" && "표준 난이도의 문제"}
              {difficulty === "상" && "심화 응용 문제"}
            </p>
          </div>
        </div>

        <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C]">
          <button
            onClick={() => navigate("/settings/notifications")}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-[#2C2C2C] rounded-t-2xl transition-colors"
          >
            <span className="text-white">알림 설정</span>
            <ChevronRight className="text-gray-400" size={20} />
          </button>
          <div className="border-t border-[#2C2C2C]"></div>
          <button
            onClick={() => navigate("/settings/app-info")}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-[#2C2C2C] rounded-b-2xl transition-colors"
          >
            <span className="text-white">앱 정보</span>
            <ChevronRight className="text-gray-400" size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void saveSettings()}
          className="w-full mt-6 bg-white hover:bg-gray-200 text-black py-4 rounded-xl font-bold transition-all"
        >
          설정 저장
        </button>

        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate("/login", { replace: true });
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#2C2C2C] py-3 text-sm font-semibold text-gray-400 transition-colors hover:bg-[#1A1A1A] hover:text-white"
        >
          <LogOut size={18} />
          로그아웃
        </button>
      </div>
    </div>
  );
}
