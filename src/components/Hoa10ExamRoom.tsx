import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import {
  ExamAttempt,
  HoaEssayQuestion,
  HoaExamPaper,
  HoaShortAnswerQuestion,
  HoaTrueFalseQuestion,
} from '../types/study';
import {HoaVisualDiagram} from './HoaVisualDiagram';

interface Hoa10ExamRoomProps {
  paper: HoaExamPaper;
  candidateName: string;
  showMemeReactions: boolean;
  onRequestNewPaper: () => void;
  onExit: () => void;
  onComplete: (attempt: ExamAttempt) => void;
}

type ExamPartFilter = 'all' | 'part1' | 'part2' | 'part3' | 'part4';
type ReviewFilter = 'all' | 'wrong' | 'part1' | 'part2' | 'part3' | 'part4';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const TF_RUBRIC_SCORE: Record<number, number> = {
  0: 0,
  1: 0.1,
  2: 0.25,
  3: 0.5,
  4: 1.0,
};

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatScoreVi(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function normalizeShortAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .replace(/(cặp|liênkết|nguyêntử|ion|phântử|electron|hóa|hóatrị|ô|đơnvị|kj\/mol|kj|%|e)$/i, '');
}

function isShortAnswerCorrect(userRaw: string, question: HoaShortAnswerQuestion): boolean {
  const norm = normalizeShortAnswer(userRaw);
  if (!norm) return false;
  return question.acceptedAnswers.some((ans) => {
    const target = normalizeShortAnswer(ans);
    if (norm === target) return true;
    const uNum = Number(norm);
    const tNum = Number(target);
    if (!Number.isNaN(uNum) && !Number.isNaN(tNum)) {
      return Math.abs(uNum - tNum) < 0.001;
    }
    return false;
  });
}

function normalizeEssayText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function autoEvaluateEssayRubric(
  answer: string,
  question: HoaEssayQuestion,
): Record<string, boolean> {
  const norm = normalizeEssayText(answer);
  const result: Record<string, boolean> = {};
  for (const item of question.rubric) {
    if (!norm) {
      result[item.id] = false;
      continue;
    }
    const matched = item.keywords.some((kw) => norm.includes(kw.toLowerCase()));
    result[item.id] = matched;
  }
  return result;
}

function tfKey(qId: string, stmtKey: 'a' | 'b' | 'c' | 'd'): string {
  return `${qId}__${stmtKey}`;
}

function countTfCorrect(
  q: HoaTrueFalseQuestion,
  tfAnswers: Record<string, boolean>,
): number {
  return q.statements.reduce((acc, s) => {
    const chosen = tfAnswers[tfKey(q.id, s.key)];
    return acc + (chosen === s.isTrue ? 1 : 0);
  }, 0);
}

function isTfFullyAnswered(
  q: HoaTrueFalseQuestion,
  tfAnswers: Record<string, boolean>,
): boolean {
  return q.statements.every((s) => tfAnswers[tfKey(q.id, s.key)] !== undefined);
}

export const Hoa10ExamRoom: React.FC<Hoa10ExamRoomProps> = ({
  paper,
  candidateName,
  showMemeReactions,
  onRequestNewPaper,
  onExit,
  onComplete,
}) => {
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [saAnswers, setSaAnswers] = useState<Record<string, string>>({});
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({});
  const [essayChecks, setEssayChecks] = useState<Record<string, boolean>>({});
  const [essaySelfAdjusted, setEssaySelfAdjusted] = useState(false);
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [partFilter, setPartFilter] = useState<ExamPartFilter>('all');
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [secondsLeft, setSecondsLeft] = useState(paper.durationSeconds);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const reportedRef = useRef(false);
  const startedAtRef = useRef(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  // Reset all state when paper changes
  useEffect(() => {
    setMcqAnswers({});
    setTfAnswers({});
    setSaAnswers({});
    setEssayAnswers({});
    setEssayChecks({});
    setEssaySelfAdjusted(false);
    setFlaggedIds(new Set());
    setPartFilter('all');
    setReviewFilter('all');
    setSecondsLeft(paper.durationSeconds);
    setIsSubmitted(false);
    setConfirmSubmitOpen(false);
    setConfirmNewOpen(false);
    reportedRef.current = false;
    startedAtRef.current = Date.now();
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [paper.examCode, paper.durationSeconds]);

  // Countdown timer
  useEffect(() => {
    if (isSubmitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isSubmitted, paper.examCode]);

  const hasPart2 = paper.part2.length > 0;
  const hasPart3 = paper.part3.length > 0;
  const hasPart4 = paper.part4.length > 0;
  const p1Unit = paper.part1PointsPerQuestion ?? 0.25;
  const p3Unit = paper.part3PointsPerQuestion ?? 0.5;
  const part1Max = Number((paper.part1.length * p1Unit).toFixed(2));
  const part2Max = Number((paper.part2.length * 1.0).toFixed(2));
  const part3Max = Number((paper.part3.length * p3Unit).toFixed(2));
  const part4Max = Number(
    paper.part4.reduce((sum, q) => sum + q.maxPoints, 0).toFixed(2),
  );
  const totalParts =
    1 + (hasPart2 ? 1 : 0) + (hasPart3 ? 1 : 0) + (hasPart4 ? 1 : 0);

  const computeScores = (checksMap: Record<string, boolean>) => {
    const part1Correct = paper.part1.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
    const part1Score =
      paper.part1.length === 15 && !hasPart2 && !hasPart3 && !hasPart4
        ? Number(((part1Correct / 15) * 10).toFixed(2))
        : Number((part1Correct * p1Unit).toFixed(2));

    let part2Score = 0;
    let part2FullCorrect = 0;
    for (const q of paper.part2) {
      const right = countTfCorrect(q, tfAnswers);
      part2Score += TF_RUBRIC_SCORE[right] ?? 0;
      if (right === 4) part2FullCorrect += 1;
    }
    part2Score = Number(part2Score.toFixed(2));

    const part3Correct = paper.part3.filter((q) =>
      isShortAnswerCorrect(saAnswers[q.id] ?? '', q),
    ).length;
    const part3Score = Number((part3Correct * p3Unit).toFixed(2));

    let part4Score = 0;
    let part4FullCorrect = 0;
    for (const q of paper.part4) {
      let qSum = 0;
      let allHit = true;
      for (const item of q.rubric) {
        if (checksMap[`${q.id}__${item.id}`]) {
          qSum += item.points;
        } else {
          allHit = false;
        }
      }
      part4Score += Math.min(q.maxPoints, qSum);
      if (allHit) part4FullCorrect += 1;
    }
    part4Score = Number(part4Score.toFixed(2));

    const totalScore = Math.min(
      10,
      Number((part1Score + part2Score + part3Score + part4Score).toFixed(2)),
    );
    return {
      part1Correct,
      part1Score,
      part2FullCorrect,
      part2Score,
      part3Correct,
      part3Score,
      part4FullCorrect,
      part4Score,
      totalScore,
    };
  };

  const finalizeSubmit = () => {
    if (reportedRef.current) return;
    reportedRef.current = true;

    const initialChecks: Record<string, boolean> = {};
    for (const q of paper.part4) {
      const evaluated = autoEvaluateEssayRubric(essayAnswers[q.id] ?? '', q);
      for (const item of q.rubric) {
        initialChecks[`${q.id}__${item.id}`] = Boolean(evaluated[item.id]);
      }
    }

    setEssayChecks(initialChecks);
    setConfirmSubmitOpen(false);
    setIsSubmitted(true);

    const scores = computeScores(initialChecks);
    const elapsedSeconds = Math.max(
      1,
      Math.min(paper.durationSeconds, Math.round((Date.now() - startedAtRef.current) / 1000)),
    );
    const totalQuestions =
      paper.part1.length + paper.part2.length + paper.part3.length + paper.part4.length;
    const fullCorrectCount =
      scores.part1Correct +
      scores.part2FullCorrect +
      scores.part3Correct +
      scores.part4FullCorrect;

    onComplete({
      id: `hoa-ck1-${paper.examCode}-${Date.now()}`,
      title: `${paper.title} (Mã đề ${paper.examCode})`,
      mode: 'mock',
      subjectId: 'hoa',
      score: Number(scores.totalScore.toFixed(1)),
      correctCount: fullCorrectCount,
      totalCount: totalQuestions,
      durationSeconds: elapsedSeconds,
      completedAt: new Date().toISOString(),
    });

    topRef.current?.scrollIntoView({behavior: 'smooth'});
  };

  // Auto submit when timer reaches 0
  useEffect(() => {
    if (secondsLeft === 0 && !isSubmitted) {
      finalizeSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, isSubmitted]);

  const progressStats = useMemo(() => {
    const p1Done = paper.part1.filter((q) => mcqAnswers[q.id] !== undefined).length;
    const p2Done = paper.part2.filter((q) => isTfFullyAnswered(q, tfAnswers)).length;
    const p3Done = paper.part3.filter((q) => (saAnswers[q.id] ?? '').trim().length > 0).length;
    const p4Done = paper.part4.filter((q) => (essayAnswers[q.id] ?? '').trim().length > 0).length;
    const totalDone = p1Done + p2Done + p3Done + p4Done;
    const totalAll =
      paper.part1.length + paper.part2.length + paper.part3.length + paper.part4.length;
    return {p1Done, p2Done, p3Done, p4Done, totalDone, totalAll};
  }, [paper, mcqAnswers, tfAnswers, saAnswers, essayAnswers]);

  const scores = useMemo(() => computeScores(essayChecks), [
    // eslint-disable-next-line react-hooks/exhaustive-deps
    essayChecks,
    mcqAnswers,
    tfAnswers,
    saAnswers,
    paper,
  ]);

  const toggleFlag = (id: string) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleEssayRubricItem = (qId: string, rubricId: string) => {
    setEssaySelfAdjusted(true);
    const key = `${qId}__${rubricId}`;
    setEssayChecks((prev) => ({...prev, [key]: !prev[key]}));
  };

  const scrollToQuestion = (targetPart: ExamPartFilter, elementId: string) => {
    if (partFilter !== 'all' && partFilter !== targetPart) {
      setPartFilter('all');
      window.setTimeout(() => {
        document.getElementById(elementId)?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }, 60);
    } else {
      document.getElementById(elementId)?.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
  };

  const handleRetrySamePaper = () => {
    setMcqAnswers({});
    setTfAnswers({});
    setSaAnswers({});
    setEssayAnswers({});
    setEssayChecks({});
    setEssaySelfAdjusted(false);
    setFlaggedIds(new Set());
    setPartFilter('all');
    setReviewFilter('all');
    setSecondsLeft(paper.durationSeconds);
    setIsSubmitted(false);
    reportedRef.current = false;
    startedAtRef.current = Date.now();
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleRequestNewClick = () => {
    if (!isSubmitted && progressStats.totalDone > 0) {
      setConfirmNewOpen(true);
    } else {
      onRequestNewPaper();
    }
  };

  const isUrgent = secondsLeft <= 180;

  // ===================== GRADED RESULT & REVIEW VIEW =====================
  if (isSubmitted) {
    const scoreBadge =
      scores.totalScore >= 8.5
        ? {
            label: 'Xuất sắc! Sẵn sàng đi thi CK1',
            meme: '/assets/memes/hero_cat.png',
            accent: 'text-[#15803D]',
            bg: 'bg-[#ECFDF5] border-[#86EFAC]',
          }
        : scores.totalScore >= 6.5
          ? {
              label: 'Khá ổn! Xem lại mấy chỗ hay bẫy là lên 9+',
              meme: '/assets/memes/tin_doge_ok.png',
              accent: 'text-[#1D4ED8]',
              bg: 'bg-[#EFF6FF] border-[#93C5FD]',
            }
          : {
              label: 'Cố thêm xíu! Đọc kỹ mục Mẹo học vẹt bên dưới nha',
              meme: '/assets/memes/tin_sweat_guy.png',
              accent: 'text-[#B45309]',
              bg: 'bg-[#FFFBEB] border-[#FCD34D]',
            };

    const showPart1 = reviewFilter === 'all' || reviewFilter === 'wrong' || reviewFilter === 'part1';
    const showPart2 = reviewFilter === 'all' || reviewFilter === 'wrong' || reviewFilter === 'part2';
    const showPart3 = reviewFilter === 'all' || reviewFilter === 'wrong' || reviewFilter === 'part3';
    const showPart4 = reviewFilter === 'all' || reviewFilter === 'wrong' || reviewFilter === 'part4';

    const wrongFilterActive = reviewFilter === 'wrong';

    const reviewedP1 = paper.part1
      .map((q, idx) => ({q, idx, isCorrect: mcqAnswers[q.id] === q.correctIndex}))
      .filter((item) => (!wrongFilterActive ? true : !item.isCorrect));

    const reviewedP2 = paper.part2
      .map((q, idx) => {
        const rightCount = countTfCorrect(q, tfAnswers);
        return {q, idx, rightCount, earned: TF_RUBRIC_SCORE[rightCount] ?? 0};
      })
      .filter((item) => (!wrongFilterActive ? true : item.rightCount < 4));

    const reviewedP3 = paper.part3
      .map((q, idx) => ({
        q,
        idx,
        isCorrect: isShortAnswerCorrect(saAnswers[q.id] ?? '', q),
      }))
      .filter((item) => (!wrongFilterActive ? true : !item.isCorrect));

    const reviewedP4 = paper.part4
      .map((q, idx) => {
        const earned = q.rubric.reduce(
          (sum, r) => sum + (essayChecks[`${q.id}__${r.id}`] ? r.points : 0),
          0,
        );
        return {q, idx, earned: Math.min(q.maxPoints, Number(earned.toFixed(2)))};
      })
      .filter((item) => (!wrongFilterActive ? true : item.earned < item.q.maxPoints));

    const totalWrongShown =
      reviewedP1.length + reviewedP2.length + reviewedP3.length + reviewedP4.length;

    return (
      <div ref={topRef} className="space-y-4 pb-8">
        {/* Top Score Summary Card */}
        <section className="rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-4 sm:p-6 comic-card-shadow">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {showMemeReactions ? (
                <img
                  src={scoreBadge.meme}
                  alt="Biểu cảm kết quả"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#3A2318] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#ECFDF5] border-2 border-[#15803D] flex items-center justify-center shrink-0">
                  <Trophy className="w-8 h-8 text-[#15803D]" />
                </div>
              )}
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                  Kết quả bài thi · Mã đề {paper.examCode}
                </p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-display font-extrabold text-4xl sm:text-5xl text-[#2C1A11] tabular-nums">
                    {formatScoreVi(scores.totalScore)}
                  </span>
                  <span className="text-base sm:text-lg font-bold text-[#6C5749] tabular-nums">
                    / 10,00 điểm
                  </span>
                </div>
                <p className={`text-xs sm:text-sm font-bold mt-1 ${scoreBadge.accent}`}>
                  {scoreBadge.label}
                  {essaySelfAdjusted && (
                    <span className="ml-2 text-[11px] text-[#6C5749] font-semibold">
                      (Đã cập nhật điểm tự đối chiếu Phần IV)
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRequestNewPaper}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-2xl bg-[#15803D] text-white font-display font-bold text-xs sm:text-sm hover:bg-[#166534] transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Tạo đề mới (Không trùng &amp; Đảo đáp án)</span>
              </button>
              <button
                type="button"
                onClick={handleRetrySamePaper}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] font-display font-bold text-xs sm:text-sm text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại mã đề này</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-2xl bg-white border border-[#D8CBA8] font-bold text-xs sm:text-sm text-[#4E3B2F] hover:bg-[#FAF1D6] transition-colors whitespace-nowrap"
              >
                Về khu Hóa 10
              </button>
            </div>
          </div>

          {/* Dynamic Score Breakdown */}
          <div
            className={`mt-5 grid gap-3 ${
              totalParts === 1
                ? 'grid-cols-1 max-w-sm'
                : totalParts === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-2 lg:grid-cols-4'
            }`}
          >
            <div className="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3">
              <p className="text-[11px] font-bold text-[#166534]">Phần I · Trắc nghiệm ABCD</p>
              <p className="font-display font-extrabold text-xl text-[#14532D] tabular-nums mt-0.5">
                {formatScoreVi(scores.part1Score)} / {formatScoreVi(part1Max)} đ
              </p>
              <p className="text-[11px] text-[#15803D] tabular-nums">
                Đúng {scores.part1Correct}/{paper.part1.length} câu
              </p>
            </div>
            {hasPart2 && (
              <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-3">
                <p className="text-[11px] font-bold text-[#1E40AF]">Phần II · Đúng / Sai</p>
                <p className="font-display font-extrabold text-xl text-[#1E3A8A] tabular-nums mt-0.5">
                  {formatScoreVi(scores.part2Score)} / {formatScoreVi(part2Max)} đ
                </p>
                <p className="text-[11px] text-[#1D4ED8] tabular-nums">
                  Đúng trọn {scores.part2FullCorrect}/{paper.part2.length} câu
                </p>
              </div>
            )}
            {hasPart3 && (
              <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3">
                <p className="text-[11px] font-bold text-[#92400E]">Phần III · Trả lời ngắn</p>
                <p className="font-display font-extrabold text-xl text-[#78350F] tabular-nums mt-0.5">
                  {formatScoreVi(scores.part3Score)} / {formatScoreVi(part3Max)} đ
                </p>
                <p className="text-[11px] text-[#B45309] tabular-nums">
                  Đúng {scores.part3Correct}/{paper.part3.length} câu
                </p>
              </div>
            )}
            {hasPart4 && (
              <div className="rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] p-3">
                <p className="text-[11px] font-bold text-[#5B21B6]">Phần IV · Tự luận</p>
                <p className="font-display font-extrabold text-xl text-[#4C1D95] tabular-nums mt-0.5">
                  {formatScoreVi(scores.part4Score)} / {formatScoreVi(part4Max)} đ
                </p>
                <p className="text-[11px] text-[#6D28D9]">
                  Tích chọn barem bên dưới để tự đối chiếu
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Review Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              {id: 'all', label: 'Tất cả câu'},
              {id: 'wrong', label: 'Chỉ câu sai / thiếu ý'},
              {id: 'part1', label: 'Phần I (ABCD)'},
              ...(hasPart2 ? [{id: 'part2' as const, label: 'Phần II (Đúng/Sai)'}] : []),
              ...(hasPart3 ? [{id: 'part3' as const, label: 'Phần III (TL ngắn)'}] : []),
              ...(hasPart4 ? [{id: 'part4' as const, label: 'Phần IV (Tự luận)'}] : []),
            ] as {id: ReviewFilter; label: string}[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReviewFilter(tab.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors border ${
                reviewFilter === tab.id
                  ? 'bg-[#3A2318] border-[#3A2318] text-white'
                  : 'bg-[#FFFDF7] border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#FAF1D6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {wrongFilterActive && totalWrongShown === 0 && (
          <div className="rounded-3xl bg-[#ECFDF5] border border-[#86EFAC] p-6 text-center">
            <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto mb-2" />
            <p className="font-display font-extrabold text-lg text-[#14532D]">
              Không có câu sai nào luôn! Điểm tuyệt đối 10,00!
            </p>
          </div>
        )}

        {/* REVIEW PART I */}
        {showPart1 && reviewedP1.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-extrabold text-lg text-[#14532D] flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#DCFCE7] text-[#15803D] text-xs font-extrabold">
                Phần I
              </span>
              <span>
                Trắc nghiệm ABCD ({formatScoreVi(scores.part1Score)} / {formatScoreVi(part1Max)} đ)
              </span>
            </h2>
            {reviewedP1.map(({q, idx, isCorrect}) => {
              const userChoice = mcqAnswers[q.id];
              return (
                <article
                  key={q.id}
                  className={`rounded-3xl border bg-[#FFFDF7] p-4 sm:p-5 space-y-3 ${
                    isCorrect ? 'border-[#86EFAC]' : 'border-[#FCA5A5]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-extrabold text-[#4E3B2F] tabular-nums">
                          Câu {idx + 1} · {q.sourceRef}
                        </span>
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#DCFCE7] text-[#15803D] text-[11px] font-extrabold tabular-nums">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Đúng (+{formatScoreVi(p1Unit)} đ)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-extrabold">
                            <XCircle className="w-3.5 h-3.5" />{' '}
                            {userChoice === undefined ? 'Chưa làm (0 đ)' : 'Sai (0 đ)'}
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-sm sm:text-base text-[#2C1A11] leading-snug">
                        {q.prompt}
                      </p>
                    </div>
                  </div>

                  {q.visualType && <HoaVisualDiagram type={q.visualType} />}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isRightOpt = optIdx === q.correctIndex;
                      const isUserOpt = optIdx === userChoice;
                      return (
                        <div
                          key={optIdx}
                          className={`rounded-xl border px-3 py-2 text-xs sm:text-sm flex items-start gap-2 ${
                            isRightOpt
                              ? 'bg-[#ECFDF5] border-[#22C55E] text-[#14532D] font-bold'
                              : isUserOpt
                                ? 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B] font-semibold'
                                : 'bg-white border-[#EAE0C5] text-[#5B483C]'
                          }`}
                        >
                          <span className="font-extrabold shrink-0">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isRightOpt && <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />}
                          {isUserOpt && !isRightOpt && (
                            <X className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <LearningFeedbackBlocks
                    explanation={q.explanation}
                    knowledge={q.knowledge}
                    cheatTip={q.cheatTip}
                  />
                </article>
              );
            })}
          </section>
        )}

        {/* REVIEW PART II */}
        {showPart2 && reviewedP2.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-extrabold text-lg text-[#1E3A8A] flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] text-xs font-extrabold">
                Phần II
              </span>
              <span>
                Đúng / Sai ({formatScoreVi(scores.part2Score)} / {formatScoreVi(part2Max)} đ)
              </span>
            </h2>
            {reviewedP2.map(({q, idx, rightCount, earned}) => {
              const statusTone =
                rightCount === 4
                  ? 'border-[#86EFAC]'
                  : rightCount > 0
                    ? 'border-[#FCD34D]'
                    : 'border-[#FCA5A5]';
              return (
                <article
                  key={q.id}
                  className={`rounded-3xl border bg-[#FFFDF7] p-4 sm:p-5 space-y-3 ${statusTone}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#4E3B2F]">
                      Câu {idx + 1} · {q.sourceRef}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-extrabold tabular-nums ${
                        rightCount === 4
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : rightCount > 0
                            ? 'bg-[#FEF3C7] text-[#B45309]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {rightCount === 4
                        ? 'Đúng trọn vẹn'
                        : rightCount > 0
                          ? `Đúng một phần (${rightCount}/4 ý)`
                          : 'Sai (0/4 ý)'}{' '}
                      · +{formatScoreVi(earned)} đ
                    </span>
                  </div>
                  <p className="font-bold text-sm sm:text-base text-[#2C1A11] leading-snug">
                    {q.prompt}
                  </p>
                  {q.visualType && <HoaVisualDiagram type={q.visualType} />}

                  <div className="space-y-2">
                    {q.statements.map((stmt) => {
                      const chosen = tfAnswers[tfKey(q.id, stmt.key)];
                      const ok = chosen === stmt.isTrue;
                      return (
                        <div
                          key={stmt.key}
                          className={`rounded-2xl border p-3 text-xs sm:text-sm space-y-1.5 ${
                            ok
                              ? 'bg-[#ECFDF5] border-[#86EFAC]'
                              : 'bg-[#FEF2F2] border-[#FCA5A5]'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <p className="font-semibold text-[#2C1A11]">
                              <span className="font-extrabold mr-1.5">{stmt.key})</span>
                              {stmt.text}
                            </p>
                            <div className="flex items-center gap-2 shrink-0 text-[11px] font-extrabold">
                              <span className="px-2 py-0.5 rounded-md bg-white border border-[#E5D8B8] text-[#4E3B2F]">
                                Bạn chọn:{' '}
                                {chosen === undefined ? 'Bỏ trống' : chosen ? 'Đúng' : 'Sai'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md ${
                                  ok
                                    ? 'bg-[#15803D] text-white'
                                    : 'bg-[#DC2626] text-white'
                                }`}
                              >
                                Đáp án: {stmt.isTrue ? 'Đúng' : 'Sai'}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-[#4E3B2F]">
                            <span className="font-bold text-[#1D4ED8]">Giải thích:</span>{' '}
                            {stmt.explanation}
                          </p>
                          <p className="text-xs text-[#92400E]">
                            <span className="font-bold">Mẹo nhớ nhanh:</span> {stmt.cheatTip}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <LearningFeedbackBlocks
                    explanation={`Barem chấm chuẩn Bộ GD: đúng 1 ý = 0,10đ · 2 ý = 0,25đ · 3 ý = 0,50đ · 4 ý = 1,00đ.`}
                    knowledge={q.knowledge}
                    cheatTip={q.cheatTip}
                  />
                </article>
              );
            })}
          </section>
        )}

        {/* REVIEW PART III */}
        {showPart3 && reviewedP3.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-extrabold text-lg text-[#92400E] flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF3C7] text-[#B45309] text-xs font-extrabold">
                Phần III
              </span>
              <span>
                Trả lời ngắn ({formatScoreVi(scores.part3Score)} / {formatScoreVi(part3Max)} đ)
              </span>
            </h2>
            {reviewedP3.map(({q, idx, isCorrect}) => {
              const userVal = (saAnswers[q.id] ?? '').trim();
              return (
                <article
                  key={q.id}
                  className={`rounded-3xl border bg-[#FFFDF7] p-4 sm:p-5 space-y-3 ${
                    isCorrect ? 'border-[#86EFAC]' : 'border-[#FCA5A5]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#4E3B2F]">
                      Câu {idx + 1} · {q.sourceRef}
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#DCFCE7] text-[#15803D] text-[11px] font-extrabold tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đúng (+{formatScoreVi(p3Unit)} đ)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-extrabold">
                        <XCircle className="w-3.5 h-3.5" />{' '}
                        {userVal ? 'Sai (0 đ)' : 'Chưa làm (0 đ)'}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-sm sm:text-base text-[#2C1A11] leading-snug">
                    {q.prompt}
                  </p>
                  {q.electronegativityTable && (
                    <ElectronegativityTable table={q.electronegativityTable} />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                    <div
                      className={`rounded-xl border px-3 py-2 ${
                        isCorrect
                          ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#14532D]'
                          : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
                      }`}
                    >
                      <span className="font-bold">Bài làm của bạn: </span>
                      <span className="font-extrabold">{userVal || 'Chưa điền'}</span>
                    </div>
                    <div className="rounded-xl border border-[#86EFAC] bg-[#ECFDF5] px-3 py-2 text-[#14532D]">
                      <span className="font-bold">Đáp án chuẩn: </span>
                      <span className="font-extrabold">
                        {q.displayAnswer}
                        {q.unit ? ` ${q.unit}` : ''}
                      </span>
                    </div>
                  </div>

                  <LearningFeedbackBlocks
                    explanation={q.explanation}
                    knowledge={q.knowledge}
                    cheatTip={q.cheatTip}
                  />
                </article>
              );
            })}
          </section>
        )}

        {/* REVIEW PART IV */}
        {showPart4 && reviewedP4.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-extrabold text-lg text-[#5B21B6] flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6D28D9] text-xs font-extrabold">
                Phần IV
              </span>
              <span>
                Tự luận ({formatScoreVi(scores.part4Score)} / {formatScoreVi(part4Max)} đ)
              </span>
            </h2>
            {reviewedP4.map(({q, idx, earned}) => {
              const userText = (essayAnswers[q.id] ?? '').trim();
              const statusLabel =
                earned >= q.maxPoints
                  ? {text: 'Đủ ý trọn điểm', cls: 'bg-[#DCFCE7] text-[#15803D]'}
                  : earned > 0
                    ? {text: 'Đúng một phần', cls: 'bg-[#FEF3C7] text-[#B45309]'}
                    : {text: 'Cần bổ sung ý', cls: 'bg-[#FEE2E2] text-[#B91C1C]'};
              return (
                <article
                  key={q.id}
                  className="rounded-3xl border border-[#DDD6FE] bg-[#FFFDF7] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#4E3B2F]">
                        Câu {idx + 1} · {q.sourceRef}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold tabular-nums ${statusLabel.cls}`}
                      >
                        {statusLabel.text} · {formatScoreVi(earned)} / {formatScoreVi(q.maxPoints)} đ
                      </span>
                    </div>
                  </div>
                  <p className="font-bold text-sm sm:text-base text-[#2C1A11] whitespace-pre-line leading-snug">
                    {q.prompt}
                  </p>

                  {/* Student written answer */}
                  <div className="rounded-2xl bg-[#FAF5E6] border border-[#E5D8B8] p-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#6C5749] mb-1">
                      Bài tự luận của bạn
                    </p>
                    <p className="text-xs sm:text-sm text-[#2C1A11] whitespace-pre-line">
                      {userText || '(Bạn chưa nhập bài làm cho câu này)'}
                    </p>
                  </div>

                  {/* Interactive Rubric Checklist */}
                  <div className="space-y-2">
                    <p className="text-xs font-extrabold text-[#5B21B6]">
                      Barem chấm điểm chi tiết (tích/bỏ tích để tự đối chiếu cách diễn đạt của bạn):
                    </p>
                    {q.rubric.map((r) => {
                      const checked = Boolean(essayChecks[`${q.id}__${r.id}`]);
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => toggleEssayRubricItem(q.id, r.id)}
                          className={`w-full text-left rounded-2xl border p-3 transition-colors flex items-start gap-3 ${
                            checked
                              ? 'bg-[#ECFDF5] border-[#22C55E]'
                              : 'bg-white border-[#E5D8B8] hover:bg-[#FAF6EC]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#15803D] border-[#15803D] text-white'
                                : 'bg-white border-[#A89B84]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-xs sm:text-sm text-[#2C1A11]">
                                {r.label}
                              </span>
                              <span className="text-[11px] font-extrabold text-[#15803D] tabular-nums shrink-0">
                                +{formatScoreVi(r.points)} đ
                              </span>
                            </div>
                            <p className="text-xs text-[#5B483C] mt-1">
                              <span className="font-semibold">Ý chuẩn:</span> {r.sampleAnswer}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <LearningFeedbackBlocks
                    explanation={q.fullSolution}
                    knowledge={q.knowledge}
                    cheatTip={q.cheatTip}
                    explanationTitle="Lời giải tự luận đầy đủ"
                  />
                </article>
              );
            })}
          </section>
        )}
      </div>
    );
  }

  // ===================== ACTIVE EXAM ROOM =====================
  const showP1 = partFilter === 'all' || partFilter === 'part1';
  const showP2 = hasPart2 && (partFilter === 'all' || partFilter === 'part2');
  const showP3 = hasPart3 && (partFilter === 'all' || partFilter === 'part3');
  const showP4 = hasPart4 && (partFilter === 'all' || partFilter === 'part4');

  return (
    <div ref={topRef} className="space-y-4 pb-8">
      {/* Sticky Exam Header */}
      <header className="sticky top-12 md:top-16 z-20 rounded-3xl bg-[#FFFDF7]/95 backdrop-blur-md border-2 border-[#3A2318] px-3.5 sm:px-5 py-3 comic-card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[11px] font-extrabold text-[#15803D] tabular-nums whitespace-nowrap">
                MÃ ĐỀ {paper.examCode}
              </span>
              <span className="text-xs font-semibold text-[#6C5749] truncate">
                Thí sinh: <strong className="text-[#2C1A11]">{candidateName}</strong>
              </span>
            </div>
            <h1 className="font-display font-extrabold text-sm sm:text-base text-[#2C1A11] truncate mt-0.5">
              {paper.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border font-mono font-extrabold text-sm tabular-nums ${
                isUrgent
                  ? 'bg-[#FEE2E2] border-[#DC2626] text-[#B91C1C]'
                  : 'bg-[#FAF5E6] border-[#E0D2AF] text-[#2C1A11]'
              }`}
              aria-label="Thời gian còn lại"
            >
              <Clock className="w-4 h-4" />
              <span>{formatClock(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={handleRequestNewClick}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Đề mới không trùng</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#15803D] text-white font-display font-bold text-xs sm:text-sm hover:bg-[#166534] transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Nộp bài</span>
            </button>
          </div>
        </div>

        {/* Dynamic Part Filter Tabs */}
        {totalParts > 1 && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                {id: 'all', label: `Tất cả ${totalParts} phần`},
                {id: 'part1', label: `Phần I: ABCD (${formatScoreVi(part1Max)}đ)`},
                ...(hasPart2
                  ? [{id: 'part2' as const, label: `Phần II: Đúng/Sai (${formatScoreVi(part2Max)}đ)`}]
                  : []),
                ...(hasPart3
                  ? [{id: 'part3' as const, label: `Phần III: TL ngắn (${formatScoreVi(part3Max)}đ)`}]
                  : []),
                ...(hasPart4
                  ? [{id: 'part4' as const, label: `Phần IV: Tự luận (${formatScoreVi(part4Max)}đ)`}]
                  : []),
              ] as {id: ExamPartFilter; label: string}[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPartFilter(tab.id)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  partFilter === tab.id
                    ? 'bg-[#3A2318] text-white'
                    : 'bg-[#F5EDD6] text-[#4E3B2F] hover:bg-[#EADBB5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Split Layout: Questions + Sticky Answer Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-4 items-start">
        <div className="space-y-5">
          {/* PART I: MCQ */}
          {showP1 && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#14532D]">
                    PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn ({formatScoreVi(part1Max)} điểm)
                  </h2>
                  <p className="text-xs text-[#15803D] tabular-nums">
                    {paper.part1.length} câu · Mỗi câu đúng ≈ {formatScoreVi(p1Unit)} điểm · Đã đảo đáp án &amp; không trùng đề cũ.
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#14532D] tabular-nums">
                  {progressStats.p1Done}/{paper.part1.length} đã chọn
                </span>
              </div>

              {paper.part1.map((q, idx) => {
                const isFlagged = flaggedIds.has(q.id);
                return (
                  <article
                    id={`hoa-p1-${idx}`}
                    key={q.id}
                    className="rounded-3xl bg-[#FFFDF7] border border-[#E6DAC0] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-extrabold text-[#15803D]">
                          Câu {idx + 1}{' '}
                          <span className="text-[#6C5749] font-semibold">· {q.sourceRef}</span>
                        </span>
                        <p className="font-bold text-sm sm:text-base text-[#2C1A11] leading-snug">
                          {q.prompt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-bold shrink-0 transition-colors ${
                          isFlagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                        aria-label={`Đánh dấu xem lại câu ${idx + 1} phần I`}
                      >
                        <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                        <span className="hidden sm:inline">Xem lại</span>
                      </button>
                    </div>

                    {q.visualType && <HoaVisualDiagram type={q.visualType} />}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = mcqAnswers[q.id] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setMcqAnswers((prev) => ({...prev, [q.id]: optIdx}))
                            }
                            className={`min-h-[44px] text-left rounded-2xl border px-3 py-2.5 text-xs sm:text-sm flex items-start gap-2.5 transition-colors ${
                              selected
                                ? 'bg-[#ECFDF5] border-2 border-[#15803D] text-[#14532D] font-bold'
                                : 'bg-white border-[#E5D8B8] text-[#2C1A11] hover:bg-[#FAF5E6]'
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                                selected
                                  ? 'bg-[#15803D] text-white'
                                  : 'bg-[#F5EDD6] text-[#4E3B2F]'
                              }`}
                            >
                              {OPTION_LETTERS[optIdx]}
                            </span>
                            <span className="pt-0.5 leading-snug">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {/* PART II: 2 True/False */}
          {showP2 && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#1E3A8A]">
                    PHẦN II. Câu trắc nghiệm đúng sai ({formatScoreVi(part2Max)} điểm)
                  </h2>
                  <p className="text-xs text-[#1D4ED8] tabular-nums">
                    {paper.part2.length} câu × 4 ý (a, b, c, d) · Đúng 1 ý = 0,10đ · 2 ý = 0,25đ · 3 ý = 0,50đ · 4 ý = 1,00đ.
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#1E3A8A] tabular-nums">
                  {progressStats.p2Done}/{paper.part2.length} đủ 4 ý
                </span>
              </div>

              {paper.part2.map((q, idx) => {
                const isFlagged = flaggedIds.has(q.id);
                return (
                  <article
                    id={`hoa-p2-${idx}`}
                    key={q.id}
                    className="rounded-3xl bg-[#FFFDF7] border border-[#E6DAC0] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-extrabold text-[#1D4ED8]">
                          Câu {idx + 1}{' '}
                          <span className="text-[#6C5749] font-semibold">· {q.sourceRef}</span>
                        </span>
                        <p className="font-bold text-sm sm:text-base text-[#2C1A11] leading-snug">
                          {q.prompt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-bold shrink-0 transition-colors ${
                          isFlagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                        <span className="hidden sm:inline">Xem lại</span>
                      </button>
                    </div>

                    {q.visualType && <HoaVisualDiagram type={q.visualType} />}

                    <div className="space-y-2.5">
                      {q.statements.map((stmt) => {
                        const chosen = tfAnswers[tfKey(q.id, stmt.key)];
                        return (
                          <div
                            key={stmt.key}
                            className="rounded-2xl bg-white border border-[#E5D8B8] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <p className="text-xs sm:text-sm font-medium text-[#2C1A11] leading-snug">
                              <span className="font-extrabold text-[#1D4ED8] mr-1.5">
                                {stmt.key})
                              </span>
                              {stmt.text}
                            </p>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setTfAnswers((prev) => ({
                                    ...prev,
                                    [tfKey(q.id, stmt.key)]: true,
                                  }))
                                }
                                className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-extrabold transition-colors ${
                                  chosen === true
                                    ? 'bg-[#15803D] border-[#15803D] text-white'
                                    : 'bg-[#FAF6EC] border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#DCFCE7]'
                                }`}
                              >
                                Đúng
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTfAnswers((prev) => ({
                                    ...prev,
                                    [tfKey(q.id, stmt.key)]: false,
                                  }))
                                }
                                className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-extrabold transition-colors ${
                                  chosen === false
                                    ? 'bg-[#DC2626] border-[#DC2626] text-white'
                                    : 'bg-[#FAF6EC] border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#FEE2E2]'
                                }`}
                              >
                                Sai
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {/* PART III: 4 Short Answer */}
          {showP3 && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#78350F]">
                    PHẦN III. Câu trắc nghiệm trả lời ngắn ({formatScoreVi(part3Max)} điểm)
                  </h2>
                  <p className="text-xs text-[#92400E] tabular-nums">
                    {paper.part3.length} câu · Mỗi câu trả lời đúng được {formatScoreVi(p3Unit)} điểm · Nhập số (dùng dấu phẩy hoặc chấm đều được).
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#78350F] tabular-nums">
                  {progressStats.p3Done}/{paper.part3.length} đã điền
                </span>
              </div>

              {paper.part3.map((q, idx) => {
                const isFlagged = flaggedIds.has(q.id);
                return (
                  <article
                    id={`hoa-p3-${idx}`}
                    key={q.id}
                    className="rounded-3xl bg-[#FFFDF7] border border-[#E6DAC0] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-extrabold text-[#B45309]">
                          Câu {idx + 1}{' '}
                          <span className="text-[#6C5749] font-semibold">· {q.sourceRef}</span>
                        </span>
                        <p className="font-bold text-sm sm:text-base text-[#2C1A11] leading-snug">
                          {q.prompt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-bold shrink-0 transition-colors ${
                          isFlagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                        <span className="hidden sm:inline">Xem lại</span>
                      </button>
                    </div>

                    {q.electronegativityTable && (
                      <ElectronegativityTable table={q.electronegativityTable} />
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={`sa-input-${q.id}`} className="text-xs font-bold text-[#4E3B2F]">
                        Đáp số của bạn:
                      </label>
                      <input
                        id={`sa-input-${q.id}`}
                        type="text"
                        value={saAnswers[q.id] ?? ''}
                        onChange={(e) =>
                          setSaAnswers((prev) => ({...prev, [q.id]: e.target.value}))
                        }
                        placeholder="Nhập đáp số ngắn (VD: 7, 18, 2...)"
                        className="h-11 px-3.5 rounded-xl bg-white border-2 border-[#D8CBA8] focus:border-[#B45309] focus:outline-none text-sm font-bold text-[#2C1A11] w-56 tabular-nums"
                      />
                      {q.unit && (
                        <span className="text-xs font-bold text-[#6C5749]">{q.unit}</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {/* PART IV: 3 Essay */}
          {showP4 && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-base text-[#4C1D95]">
                    PHẦN IV. Tự luận ({formatScoreVi(part4Max)} điểm)
                  </h2>
                  <p className="text-xs text-[#6D28D9] tabular-nums">
                    {paper.part4.length} câu · Mỗi câu 1,00 điểm · Khi nộp bài sẽ chấm sơ bộ theo từ khóa &amp; mở barem để bạn tự đối chiếu.
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#4C1D95] tabular-nums">
                  {progressStats.p4Done}/{paper.part4.length} đã viết
                </span>
              </div>

              {paper.part4.map((q, idx) => {
                const isFlagged = flaggedIds.has(q.id);
                return (
                  <article
                    id={`hoa-p4-${idx}`}
                    key={q.id}
                    className="rounded-3xl bg-[#FFFDF7] border border-[#E6DAC0] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-extrabold text-[#6D28D9]">
                          Câu {idx + 1} (1,00 đ){' '}
                          <span className="text-[#6C5749] font-semibold">· {q.sourceRef}</span>
                        </span>
                        <p className="font-bold text-sm sm:text-base text-[#2C1A11] whitespace-pre-line leading-snug">
                          {q.prompt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-bold shrink-0 transition-colors ${
                          isFlagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                        <span className="hidden sm:inline">Xem lại</span>
                      </button>
                    </div>

                    <div className="rounded-2xl bg-[#FAF6EC] border border-[#EAE0C5] p-3">
                      <p className="text-[11px] font-extrabold text-[#5B21B6] mb-1">
                        Gợi ý các ý cần có ({q.rubric.length} ý):
                      </p>
                      <ul className="space-y-0.5 text-xs text-[#5B483C]">
                        {q.rubric.map((r) => (
                          <li key={r.id} className="flex items-center justify-between gap-2">
                            <span>• {r.label}</span>
                            <span className="font-bold text-[#6D28D9] tabular-nums shrink-0">
                              {formatScoreVi(r.points)} đ
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <textarea
                      value={essayAnswers[q.id] ?? ''}
                      onChange={(e) =>
                        setEssayAnswers((prev) => ({...prev, [q.id]: e.target.value}))
                      }
                      rows={5}
                      placeholder="Trình bày lời giải, phương trình hóa học hoặc ý chính của bạn vào đây..."
                      className="w-full rounded-2xl bg-white border-2 border-[#D8CBA8] focus:border-[#6D28D9] focus:outline-none p-3.5 text-xs sm:text-sm text-[#2C1A11] leading-relaxed"
                    />
                  </article>
                );
              })}
            </section>
          )}
        </div>

        {/* Sticky Answer Sheet Navigator */}
        <aside className="lg:sticky lg:top-44 rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-4 space-y-4 comic-card-shadow">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-sm text-[#2C1A11]">
              Phiếu trả lời
            </h2>
            <span className="text-xs font-extrabold text-[#15803D] tabular-nums">
              {progressStats.totalDone}/{progressStats.totalAll} câu
            </span>
          </div>

          <div className="space-y-3">
            <NavigatorGroup
              label={`Phần I · ABCD (${formatScoreVi(part1Max)}đ)`}
              accentClass="text-[#15803D]"
              items={paper.part1.map((q, idx) => ({
                label: String(idx + 1),
                answered: mcqAnswers[q.id] !== undefined,
                flagged: flaggedIds.has(q.id),
                onClick: () => scrollToQuestion('part1', `hoa-p1-${idx}`),
              }))}
            />
            {hasPart2 && (
              <NavigatorGroup
                label={`Phần II · Đúng/Sai (${formatScoreVi(part2Max)}đ)`}
                accentClass="text-[#1D4ED8]"
                items={paper.part2.map((q, idx) => ({
                  label: String(idx + 1),
                  answered: isTfFullyAnswered(q, tfAnswers),
                  flagged: flaggedIds.has(q.id),
                  onClick: () => scrollToQuestion('part2', `hoa-p2-${idx}`),
                }))}
              />
            )}
            {hasPart3 && (
              <NavigatorGroup
                label={`Phần III · TL ngắn (${formatScoreVi(part3Max)}đ)`}
                accentClass="text-[#B45309]"
                items={paper.part3.map((q, idx) => ({
                  label: String(idx + 1),
                  answered: (saAnswers[q.id] ?? '').trim().length > 0,
                  flagged: flaggedIds.has(q.id),
                  onClick: () => scrollToQuestion('part3', `hoa-p3-${idx}`),
                }))}
              />
            )}
            {hasPart4 && (
              <NavigatorGroup
                label={`Phần IV · Tự luận (${formatScoreVi(part4Max)}đ)`}
                accentClass="text-[#6D28D9]"
                items={paper.part4.map((q, idx) => ({
                  label: String(idx + 1),
                  answered: (essayAnswers[q.id] ?? '').trim().length > 0,
                  flagged: flaggedIds.has(q.id),
                  onClick: () => scrollToQuestion('part4', `hoa-p4-${idx}`),
                }))}
              />
            )}
          </div>

          <div className="pt-2 border-t border-[#EAE0C5] space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#6C5749]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#15803D] inline-block" /> Đã làm
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B] inline-block" /> Xem lại
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#EFE6CE] inline-block" /> Trống
              </span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="w-full h-11 rounded-2xl bg-[#15803D] text-white font-display font-bold text-sm hover:bg-[#166534] transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Nộp bài thi</span>
            </button>
            <button
              type="button"
              onClick={handleRequestNewClick}
              className="w-full h-10 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tạo đề mới (Không trùng)</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmSubmitOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 space-y-4 comic-card-shadow">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display font-extrabold text-lg text-[#2C1A11]">
                  Xác nhận nộp bài?
                </h3>
                <p className="text-xs sm:text-sm text-[#5B483C] mt-0.5">
                  Mã đề {paper.examCode} · Còn {formatClock(secondsLeft)}. Hệ thống sẽ chấm điểm và mở giải thích chi tiết + mẹo học vẹt nhanh.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF5E6] border border-[#E5D8B8] p-3 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span>Phần I (ABCD · {formatScoreVi(part1Max)}đ):</span>
                <strong className={progressStats.p1Done < paper.part1.length ? 'text-[#B45309]' : 'text-[#15803D]'}>
                  {progressStats.p1Done}/{paper.part1.length} câu
                </strong>
              </div>
              {hasPart2 && (
                <div className="flex justify-between">
                  <span>Phần II (Đúng/Sai · {formatScoreVi(part2Max)}đ):</span>
                  <strong className={progressStats.p2Done < paper.part2.length ? 'text-[#B45309]' : 'text-[#15803D]'}>
                    {progressStats.p2Done}/{paper.part2.length} câu đủ 4 ý
                  </strong>
                </div>
              )}
              {hasPart3 && (
                <div className="flex justify-between">
                  <span>Phần III (TL ngắn · {formatScoreVi(part3Max)}đ):</span>
                  <strong className={progressStats.p3Done < paper.part3.length ? 'text-[#B45309]' : 'text-[#15803D]'}>
                    {progressStats.p3Done}/{paper.part3.length} câu
                  </strong>
                </div>
              )}
              {hasPart4 && (
                <div className="flex justify-between">
                  <span>Phần IV (Tự luận · {formatScoreVi(part4Max)}đ):</span>
                  <strong className={progressStats.p4Done < paper.part4.length ? 'text-[#B45309]' : 'text-[#15803D]'}>
                    {progressStats.p4Done}/{paper.part4.length} câu
                  </strong>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="h-10 px-4 rounded-xl bg-white border border-[#D8CBA8] text-xs font-bold text-[#4E3B2F] hover:bg-[#FAF1D6]"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={finalizeSubmit}
                className="h-10 px-5 rounded-xl bg-[#15803D] text-white text-xs font-extrabold hover:bg-[#166534]"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm New Exam Modal */}
      {confirmNewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 space-y-4 comic-card-shadow">
            <h3 className="font-display font-extrabold text-lg text-[#2C1A11]">
              Đổi sang đề thi mới?
            </h3>
            <p className="text-xs sm:text-sm text-[#5B483C]">
              Tiến độ đang làm ở mã đề {paper.examCode} sẽ được bỏ qua để rút bộ câu hỏi mới không trùng lặp và đảo lại đáp án.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmNewOpen(false)}
                className="h-10 px-4 rounded-xl bg-white border border-[#D8CBA8] text-xs font-bold text-[#4E3B2F] hover:bg-[#FAF1D6]"
              >
                Ở lại làm tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmNewOpen(false);
                  onRequestNewPaper();
                }}
                className="h-10 px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C]"
              >
                Rút đề mới
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ElectronegativityTableProps {
  table: {headers: string[]; values: string[]};
}

const ElectronegativityTable: React.FC<ElectronegativityTableProps> = ({table}) => (
  <div className="overflow-x-auto rounded-2xl border border-[#E5D8B8] bg-[#FAF6EC]">
    <table className="w-full text-xs text-center border-collapse">
      <thead>
        <tr className="bg-[#EFE6CE] text-[#2C1A11]">
          <th className="px-2.5 py-1.5 font-extrabold border-r border-[#E0D2AF] whitespace-nowrap">
            Nguyên tử
          </th>
          {table.headers.map((h) => (
            <th key={h} className="px-2.5 py-1.5 font-extrabold border-r border-[#E0D2AF] last:border-r-0">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="bg-white text-[#2C1A11]">
          <td className="px-2.5 py-1.5 font-bold border-t border-r border-[#E0D2AF] whitespace-nowrap">
            Độ âm điện
          </td>
          {table.values.map((v, i) => (
            <td
              key={`${v}-${i}`}
              className="px-2.5 py-1.5 font-mono font-bold border-t border-r border-[#E0D2AF] last:border-r-0 tabular-nums"
            >
              {v}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  </div>
);

interface NavigatorGroupProps {
  label: string;
  accentClass: string;
  items: {label: string; answered: boolean; flagged: boolean; onClick: () => void}[];
}

const NavigatorGroup: React.FC<NavigatorGroupProps> = ({label, accentClass, items}) => (
  <div>
    <p className={`text-[11px] font-extrabold mb-1.5 ${accentClass}`}>{label}</p>
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={item.onClick}
          className={`w-9 h-9 rounded-xl text-xs font-extrabold border tabular-nums transition-colors ${
            item.flagged
              ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
              : item.answered
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-[#FAF5E6] border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#FDE68A]'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  </div>
);

interface LearningFeedbackBlocksProps {
  explanation: string;
  knowledge: string;
  cheatTip: string;
  explanationTitle?: string;
}

const LearningFeedbackBlocks: React.FC<LearningFeedbackBlocksProps> = ({
  explanation,
  knowledge,
  cheatTip,
  explanationTitle = 'Giải thích chi tiết',
}) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
    <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-xs leading-relaxed text-[#1E3A8A]">
      <p className="font-extrabold flex items-center gap-1.5 mb-1">
        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
        <span>{explanationTitle}</span>
      </p>
      <p className="whitespace-pre-line">{explanation}</p>
    </div>
    <div className="rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] p-3 text-xs leading-relaxed text-[#14532D]">
      <p className="font-extrabold flex items-center gap-1.5 mb-1">
        <BookOpen className="w-3.5 h-3.5 shrink-0" />
        <span>Kiến thức cần nhớ</span>
      </p>
      <p className="whitespace-pre-line">{knowledge}</p>
    </div>
    <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3 text-xs leading-relaxed text-[#78350F]">
      <p className="font-extrabold flex items-center gap-1.5 mb-1">
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span>Mẹo học vẹt nhanh</span>
      </p>
      <p className="whitespace-pre-line">{cheatTip}</p>
    </div>
  </div>
);
