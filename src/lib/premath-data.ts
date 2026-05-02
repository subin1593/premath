import { getSupabase } from "./supabase";
import { chaptersByGrade as fallbackChaptersByGrade } from "../app/data/chapters";

export type QuizProblemRow = {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  hint: string;
};

/** PostgREST jsonb 배열이 환경에 따라 문자열 등으로 올 때 대비 */
function normalizeOptions(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => (x == null ? "" : String(x)));
  }
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw) as unknown;
      return Array.isArray(p) ? p.map((x) => (x == null ? "" : String(x))) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function coerceCorrectIndex(raw: unknown, optionCount: number): number {
  const n = typeof raw === "number" && Number.isFinite(raw) ? raw : Number(raw);
  if (!Number.isFinite(n) || optionCount <= 0) return 0;
  const i = Math.floor(n);
  return Math.min(Math.max(0, i), optionCount - 1);
}

/** 퀴즈 화면에서 힌트·정답 보기 시 최신 행을 Supabase에서 다시 읽음 */
export type QuizProblemHelp = {
  hint: string;
  correctOptionText: string;
  correctIndex: number;
};

export async function fetchQuizProblemHelp(problemId: string): Promise<QuizProblemHelp | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("quiz_problems")
    .select("hint, options, correct_index")
    .eq("id", problemId)
    .maybeSingle();

  if (error) {
    console.error("[fetchQuizProblemHelp]", problemId, error.message);
    return null;
  }
  if (!data) return null;

  const options = normalizeOptions((data as { options?: unknown }).options);
  const correctIndex = coerceCorrectIndex((data as { correct_index?: unknown }).correct_index, options.length);
  const hintRaw = (data as { hint?: unknown }).hint;
  const hint = typeof hintRaw === "string" ? hintRaw : hintRaw == null ? "" : String(hintRaw);

  return {
    hint,
    correctIndex,
    correctOptionText: options[correctIndex] ?? "",
  };
}

export async function fetchChapterTitles(grade: string): Promise<string[]> {
  const supabase = getSupabase();
  if (!supabase) {
    return fallbackChaptersByGrade[grade] ?? [];
  }
  const { data, error } = await supabase
    .from("chapters")
    .select("title")
    .eq("grade", grade)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    return fallbackChaptersByGrade[grade] ?? [];
  }
  return data.map((r) => r.title as string);
}

export async function fetchQuizProblems(
  grade: string,
  chapterTitle: string,
  difficulty: string
): Promise<QuizProblemRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data: chapterRow, error: chErr } = await supabase
    .from("chapters")
    .select("id")
    .eq("grade", grade)
    .eq("title", chapterTitle)
    .maybeSingle();

  if (chErr || !chapterRow) return [];

  const chapterId = chapterRow.id as string;

  const withDiff = await supabase
    .from("quiz_problems")
    .select("id, question, options, correct_index, hint")
    .eq("chapter_id", chapterId)
    .eq("difficulty", difficulty)
    .order("sort_order", { ascending: true });

  if (withDiff.error) {
    console.error("[fetchQuizProblems]", withDiff.error.message);
  }

  let rows = withDiff.data;
  if (!rows?.length) {
    const anyDiff = await supabase
      .from("quiz_problems")
      .select("id, question, options, correct_index, hint")
      .eq("chapter_id", chapterId)
      .order("sort_order", { ascending: true });
    if (anyDiff.error) {
      console.error("[fetchQuizProblems] fallback", anyDiff.error.message);
    }
    rows = anyDiff.data;
  }

  if (!rows?.length) return [];

  return rows.map((r) => {
    const options = normalizeOptions((r as { options?: unknown }).options);
    const correct_index = coerceCorrectIndex((r as { correct_index?: unknown }).correct_index, options.length);
    const hintRaw = (r as { hint?: unknown }).hint;
    const hint = typeof hintRaw === "string" ? hintRaw : hintRaw == null ? "" : String(hintRaw);
    return {
      id: r.id as string,
      question: String((r as { question?: unknown }).question ?? ""),
      options,
      correct_index,
      hint,
    };
  });
}
