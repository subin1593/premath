import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Lightbulb, RotateCcw, Check, X } from "lucide-react";
import SuccessScreen from "./SuccessScreen";
import { fetchQuizProblemHelp, fetchQuizProblems, type QuizProblemRow } from "../../lib/premath-data";
import { recordQuizAttempt } from "../../lib/profile";
import { useAuth } from "../../contexts/AuthContext";
import { PREMATH_QUIZ_RESET_EVENT, userStorageGet, userStorageSet } from "../../lib/user-scoped-storage";

export default function Quiz() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** 같은 문제에 대해 Supabase 통계는 한 번만 기록 */
  const statsSentForProblemId = useRef<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentProblem, setCurrentProblem] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [penColor, setPenColor] = useState("#FFFFFF");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [problems, setProblems] = useState<QuizProblemRow[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingProblems, setLoadingProblems] = useState(true);
  /** Supabase에서 힌트 버튼 클릭 시 다시 받은 힌트 문구 */
  const [hintFromServer, setHintFromServer] = useState<string | null>(null);
  const [hintLoading, setHintLoading] = useState(false);

  const dailyGoal = useMemo(
    () => Number((user && userStorageGet(user.id, "dailyGoal")) || "5"),
    [user]
  );
  const streak = useMemo(
    () => Number((user && userStorageGet(user.id, "streak")) || "7"),
    [user]
  );

  const problem = useMemo(() => {
    if (!problems.length) return null;
    return problems[currentProblem % problems.length];
  }, [problems, currentProblem]);

  /** 비동기 힌트 fetch 후에도 현재 문제 id와 맞는지 확인 */
  const quizSessionRef = useRef<{ activeProblemId: string | null; problems: QuizProblemRow[] }>({
    activeProblemId: null,
    problems: [],
  });
  quizSessionRef.current = { activeProblemId: problem?.id ?? null, problems };

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    setCorrectCount(Number(userStorageGet(uid, "correctCount") || "0"));
    const savedProblemIndex = Number(userStorageGet(uid, "currentProblemIndex") || "0");
    setCurrentProblem(savedProblemIndex);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    const syncFromReset = () => {
      statsSentForProblemId.current = null;
      setCorrectCount(Number(userStorageGet(uid, "correctCount") || "0"));
      const savedProblemIndex = Number(userStorageGet(uid, "currentProblemIndex") || "0");
      setCurrentProblem(savedProblemIndex);
      setShowSuccess(false);
      setFeedback(null);
      setSelectedOption(null);
      setShowHint(false);
      setHintFromServer(null);
      setHintLoading(false);
      setTimeLeft(60);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    window.addEventListener(PREMATH_QUIZ_RESET_EVENT, syncFromReset);
    return () => window.removeEventListener(PREMATH_QUIZ_RESET_EVENT, syncFromReset);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    const grade = userStorageGet(uid, "grade") || "중3";
    const chapter = userStorageGet(uid, "chapter") || "";
    const difficulty = userStorageGet(uid, "difficulty") || "중";

    if (!chapter.trim()) {
      setLoadingProblems(false);
      setProblems([]);
      setLoadError("설정에서 학습할 단원을 먼저 선택해 주세요.");
      return;
    }

    let cancelled = false;
    setLoadingProblems(true);
    setLoadError(null);

    fetchQuizProblems(grade, chapter, difficulty)
      .then((rows) => {
        if (cancelled) return;
        setProblems(rows);
        setLoadingProblems(false);
        if (!rows.length) {
          setLoadError(
            "이 단원·난이도에 등록된 문제가 없습니다. 설정에서 다른 단원이나 난이도를 선택해 보세요."
          );
        }
      })
      .catch(() => {
        if (cancelled) return;
        setProblems([]);
        setLoadError("문제를 불러오지 못했습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.");
        setLoadingProblems(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    userStorageSet(user.id, "currentProblemIndex", currentProblem.toString());
  }, [currentProblem, user]);

  useEffect(() => {
    if (!problem) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentProblem, problem?.id]);

  useEffect(() => {
    statsSentForProblemId.current = null;
    setShowHint(false);
    setHintFromServer(null);
    setHintLoading(false);
  }, [problem?.id]);

  const sendAttemptStat = (correct: boolean) => {
    if (!problem?.id || statsSentForProblemId.current === problem.id) return;
    statsSentForProblemId.current = problem.id;
    void recordQuizAttempt(correct);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ("touches" in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ("touches" in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.strokeStyle = penColor;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const checkAnswer = () => {
    if (selectedOption === null || !problem) return;

    const correctIdx = Number(problem.correct_index);
    const isCorrect = selectedOption === correctIdx;

    if (isCorrect) {
      setFeedback("correct");
      sendAttemptStat(true);
      const newCount = correctCount + 1;
      setCorrectCount(newCount);
      if (user) userStorageSet(user.id, "correctCount", newCount.toString());

      setTimeout(() => {
        if (newCount >= dailyGoal) {
          setShowSuccess(true);
        } else {
          moveToNextProblem();
        }
      }, 1500);
    } else {
      setFeedback("wrong");
      sendAttemptStat(false);
      if (user) userStorageSet(user.id, "lastWrongProblem", currentProblem.toString());

      setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);
      }, 1500);
    }
  };

  const moveToNextProblem = () => {
    setCurrentProblem(currentProblem + 1);
    setShowHint(false);
    setHintFromServer(null);
    setTimeLeft(60);
    setSelectedOption(null);
    setFeedback(null);
    clearCanvas();
  };

  const toggleHintFromServer = async () => {
    if (!problem) return;
    if (showHint) {
      setShowHint(false);
      setHintFromServer(null);
      return;
    }
    const problemId = problem.id;
    const hintFromListAtClick = (problem.hint ?? "").trim();
    setShowHint(true);
    setHintFromServer(null);
    setHintLoading(true);
    try {
      const help = await fetchQuizProblemHelp(problemId);
      const latestId = quizSessionRef.current.activeProblemId;
      // ref가 한 프레임 null이면 조기 return되어 힌트가 비는 경우가 있어, null일 땐 무시
      if (latestId != null && latestId !== problemId) return;

      const row = quizSessionRef.current.problems.find((p) => p.id === problemId);
      const fromList = (row?.hint ?? "").trim();
      const fromApi = (help?.hint ?? "").trim();
      setHintFromServer(
        fromApi || fromList || hintFromListAtClick || "등록된 힌트가 없습니다."
      );
    } catch {
      const latestId = quizSessionRef.current.activeProblemId;
      if (latestId != null && latestId !== problemId) return;
      const row = quizSessionRef.current.problems.find((p) => p.id === problemId);
      setHintFromServer(
        (row?.hint ?? "").trim() || hintFromListAtClick || "힌트를 불러오지 못했습니다."
      );
    } finally {
      setHintLoading(false);
    }
  };

  if (showSuccess) {
    return <SuccessScreen streak={streak} />;
  }

  if (loadingProblems) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center bg-[#121212] p-6">
        <p className="text-white text-lg">문제 불러오는 중…</p>
      </div>
    );
  }

  if (loadError || !problem) {
    return (
      <div className="min-h-full flex flex-col bg-[#121212] p-4">
        <button type="button" onClick={() => navigate("/")} className="text-gray-400 hover:text-white self-start mb-6">
          <X size={24} />
        </button>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <p className="text-white mb-6">{loadError || "문제를 불러올 수 없습니다."}</p>
          <button
            type="button"
            onClick={() => navigate("/settings")}
            className="bg-white text-black px-6 py-3 rounded-xl font-bold"
          >
            설정으로 이동
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col bg-[#121212] p-4">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => navigate("/")} className="text-gray-400 hover:text-white">
          <X size={24} />
        </button>
        <div className="flex flex-col items-center">
          <div
            className="text-[#FF0000] text-lg font-bold"
            style={{
              textShadow: "0 0 10px rgba(255, 0, 0, 0.8)",
            }}
          >
            {correctCount}/{dailyGoal}
          </div>
          <div className="text-gray-400 text-xs">맞춘 문제</div>
        </div>
        <div
          className={`text-lg font-bold ${timeLeft <= 10 ? "text-[#FF0000]" : "text-white"}`}
          style={
            timeLeft <= 10
              ? {
                  textShadow: "0 0 10px rgba(255, 0, 0, 0.8), 0 0 20px rgba(255, 0, 0, 0.5)",
                }
              : {}
          }
        >
          {timeLeft}s
        </div>
      </div>

      <div className="bg-[#1A1A1A] rounded-2xl p-6 mb-4 border-2 border-[#2C2C2C]">
        <h2 className="text-white text-lg mb-4">{problem.question}</h2>

        {showHint && (
          <div
            className="mb-3 flex items-start gap-3 rounded-xl border border-zinc-800 bg-white px-4 py-3 shadow-sm [&_*]:text-black"
            style={{ color: "#000000" }}
          >
            <span className="text-xl leading-none shrink-0 select-none text-black" aria-hidden>
              💡
            </span>
            <p
              className="min-w-0 flex-1 break-words text-left text-sm font-medium leading-relaxed text-black !text-black"
              style={{ color: "#000000", wordBreak: "break-word" }}
            >
              {hintLoading
                ? "힌트를 불러오는 중…"
                : [hintFromServer, problem.hint]
                    .map((s) => (typeof s === "string" ? s.trim() : ""))
                    .find(Boolean) || "등록된 힌트가 없습니다."}
            </p>
          </div>
        )}

      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-white text-sm">연습장</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPenColor("#FFFFFF")}
              className={`w-8 h-8 rounded-full border-2 ${penColor === "#FFFFFF" ? "border-white" : "border-gray-600"} bg-white`}
            ></button>
            <button
              onClick={() => setPenColor("#8B5CF6")}
              className={`w-8 h-8 rounded-full border-2 ${penColor === "#8B5CF6" ? "border-white" : "border-gray-600"} bg-[#8B5CF6]`}
            ></button>
            <button
              onClick={() => setPenColor("#F59E0B")}
              className={`w-8 h-8 rounded-full border-2 ${penColor === "#F59E0B" ? "border-white" : "border-gray-600"} bg-[#F59E0B]`}
            ></button>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          width={350}
          height={150}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full bg-gray-800 rounded-xl border-2 border-gray-600 cursor-crosshair"
        />
        <div className="flex gap-2 mt-2">
          <button
            type="button"
            onClick={clearCanvas}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} />
            지우기
          </button>
          <button
            type="button"
            disabled={hintLoading}
            onClick={() => void toggleHintFromServer()}
            className="flex-1 bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2"
          >
            <Lightbulb size={16} />
            {hintLoading ? "불러오는 중…" : "힌트"}
          </button>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-white text-sm mb-3">답을 선택하세요</label>
        <div className="space-y-3">
          {problem.options.map((option, index) => (
            <button
              type="button"
              key={index}
              onClick={() => !feedback && setSelectedOption(index)}
              disabled={feedback !== null}
              className={`w-full text-left px-4 py-4 rounded-xl border-2 transition-all ${
                selectedOption === index
                  ? feedback === "correct" && index === Number(problem.correct_index)
                    ? "bg-white border-white text-black"
                    : feedback === "wrong" && index === selectedOption
                      ? "bg-[#FF0000] border-[#FF0000] text-white"
                      : "bg-white border-white text-black"
                  : feedback === "correct" && index === Number(problem.correct_index)
                    ? "bg-white border-white text-black"
                    : "bg-[#2C2C2C] border-[#2C2C2C] text-white hover:border-white"
              } disabled:cursor-not-allowed`}
            >
              <span className="font-bold mr-3">{index + 1}.</span>
              {option}
            </button>
          ))}
        </div>
        {feedback === "correct" && (
          <div className="mt-4 bg-white bg-opacity-10 border border-white rounded-lg p-3 flex items-center gap-2">
            <Check className="text-white" size={20} />
            <span className="text-white font-bold">정답입니다! 🎉</span>
          </div>
        )}
        {feedback === "wrong" && (
          <div className="mt-4 bg-[#FF0000] bg-opacity-20 border border-[#FF0000] rounded-lg p-3 flex items-center gap-2">
            <X className="text-[#FF0000]" size={20} />
            <span className="text-[#FF0000] font-bold">틀렸어요. 다시 시도해보세요!</span>
          </div>
        )}
      </div>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={checkAnswer}
          disabled={selectedOption === null || feedback !== null}
          className="w-full bg-white hover:bg-gray-200 text-black py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check size={20} />
          제출하기
        </button>
      </div>
    </div>
  );
}
