import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flag,
  RefreshCw,
  RotateCcw,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import {SUBJECT_MAP} from '../data/studyData';
import {
  ExamAttempt,
  RealExamPaper,
  ShortAnswerQuestion,
  TrueFalseQuestion,
} from '../types/study';

interface RealMockExamProps {
  paper: RealExamPaper;
  candidateName: string;
  showMemeReactions: boolean;
  onRequestNewPaper: () => void;
  onExit: () => void;
  onComplete: (attempt: ExamAttempt) => void;
}

type ExamPartFilter = 'all' | 'part1' | 'part2' | 'part3';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function normalizeShortAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
}

function isShortAnswerCorrect(q: ShortAnswerQuestion, userInput: string | undefined): boolean {
  if (!userInput || !userInput.trim()) return false;
  const cleanedUser = normalizeShortAnswer(userInput);
  const unitCleaned = q.unit ? normalizeShortAnswer(q.unit) : '';
  const strippedUser =
    unitCleaned && cleanedUser.endsWith(unitCleaned)
      ? cleanedUser.slice(0, -unitCleaned.length)
      : cleanedUser;

  return q.acceptedAnswers.some((ans) => {
    const normAns = normalizeShortAnswer(ans);
    if (cleanedUser === normAns || strippedUser === normAns) return true;
    const nUser = Number(strippedUser);
    const nAns = Number(normAns);
    if (!Number.isNaN(nUser) && !Number.isNaN(nAns) && strippedUser !== '' && normAns !== '') {
      return Math.abs(nUser - nAns) < 1e-6;
    }
    return false;
  });
}

function calcTrueFalseFactor(correctStatementsCount: number): number {
  if (correctStatementsCount <= 0) return 0;
  if (correctStatementsCount === 1) return 0.1;
  if (correctStatementsCount === 2) return 0.25;
  if (correctStatementsCount === 3) return 0.5;
  return 1;
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const segments = line.split(/(`[^`]+`)/g);
    return (
      <React.Fragment key={lineIdx}>
        {lineIdx > 0 && <br />}
        {segments.map((seg, segIdx) => {
          if (seg.startsWith('`') && seg.endsWith('`') && seg.length >= 2) {
            return (
              <code
                key={segIdx}
                className="mx-0.5 px-1.5 py-0.5 rounded-md bg-[#F3EBD6] border border-[#E5D8B8] font-mono text-[0.9em] font-bold text-[#4C1D95]"
              >
                {seg.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
      </React.Fragment>
    );
  });
}

export const RealMockExam: React.FC<RealMockExamProps> = ({
  paper,
  candidateName,
  showMemeReactions,
  onRequestNewPaper,
  onExit,
  onComplete,
}) => {
  const [partFilter, setPartFilter] = useState<ExamPartFilter>('all');
  const [part1Answers, setPart1Answers] = useState<Record<string, number>>({});
  const [part2Answers, setPart2Answers] = useState<Record<string, Record<string, boolean>>>({});
  const [part3Answers, setPart3Answers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(paper.durationSeconds);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showNewExamModal, setShowNewExamModal] = useState(false);

  // Reset exam state cleanly whenever a new paper (examCode / questions) arrives
  useEffect(() => {
    setPartFilter('all');
    setPart1Answers({});
    setPart2Answers({});
    setPart3Answers({});
    setFlaggedIds({});
    setRemainingSeconds(paper.durationSeconds);
    setIsSubmitted(false);
    setShowSubmitModal(false);
    setShowNewExamModal(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [paper]);

  // Countdown timer
  useEffect(() => {
    if (isSubmitted) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSubmitted, paper.examCode]);

  const grading = useMemo(() => {
    // Part 1: 4.0 points
    const p1Correct = paper.part1.reduce(
      (sum, q) => sum + (part1Answers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    const p1MaxPoints = 4;
    const p1Score =
      paper.part1.length > 0 ? (p1Correct / paper.part1.length) * p1MaxPoints : 0;

    // Part 2: 3.0 points (10%, 25%, 50%, 100% per question)
    const p2PerQuestionMax = paper.part2.length > 0 ? 3 / paper.part2.length : 0;
    let p2Score = 0;
    let p2FullyCorrectCount = 0;
    let p2StatementCorrectCount = 0;
    const p2Details: Record<string, {rightStatements: number; earned: number}> = {};

    for (const q of paper.part2) {
      const userMap = part2Answers[q.id] ?? {};
      let rightSt = 0;
      for (const st of q.statements) {
        if (userMap[st.key] === st.isTrue) {
          rightSt += 1;
        }
      }
      p2StatementCorrectCount += rightSt;
      if (rightSt === q.statements.length) {
        p2FullyCorrectCount += 1;
      }
      const earned = calcTrueFalseFactor(rightSt) * p2PerQuestionMax;
      p2Score += earned;
      p2Details[q.id] = {rightStatements: rightSt, earned};
    }

    // Part 3: 3.0 points
    const p3Correct = paper.part3.reduce(
      (sum, q) => sum + (isShortAnswerCorrect(q, part3Answers[q.id]) ? 1 : 0),
      0,
    );
    const p3MaxPoints = 3;
    const p3Score =
      paper.part3.length > 0 ? (p3Correct / paper.part3.length) * p3MaxPoints : 0;

    const totalScore = Number(Math.min(10, p1Score + p2Score + p3Score).toFixed(2));
    const roundedScore = Number(totalScore.toFixed(1));

    const totalQuestions = paper.part1.length + paper.part2.length + paper.part3.length;
    const totalFullCorrect = p1Correct + p2FullyCorrectCount + p3Correct;

    return {
      p1Correct,
      p1Score: Number(p1Score.toFixed(2)),
      p2FullyCorrectCount,
      p2StatementCorrectCount,
      p2TotalStatements: paper.part2.length * 4,
      p2Score: Number(p2Score.toFixed(2)),
      p2Details,
      p3Correct,
      p3Score: Number(p3Score.toFixed(2)),
      totalScore,
      roundedScore,
      totalQuestions,
      totalFullCorrect,
    };
  }, [paper, part1Answers, part2Answers, part3Answers]);

  const handleSubmitExam = () => {
    if (isSubmitted) return;
    setShowSubmitModal(false);
    setIsSubmitted(true);
    const usedSeconds = Math.max(1, paper.durationSeconds - remainingSeconds);
    onComplete({
      id: `mock-real-${paper.examCode}-${Date.now()}`,
      title: `${paper.title} (Mã đề ${paper.examCode})`,
      mode: 'mock',
      subjectId: paper.subjectId,
      score: grading.roundedScore,
      correctCount: grading.totalFullCorrect,
      totalCount: grading.totalQuestions,
      durationSeconds: usedSeconds,
      completedAt: 'Vừa xong',
    });
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (remainingSeconds === 0 && !isSubmitted) {
      handleSubmitExam();
    }
  });

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const p1AnsweredCount = paper.part1.filter((q) => part1Answers[q.id] !== undefined).length;
  const p2AnsweredCount = paper.part2.filter((q) => {
    const map = part2Answers[q.id];
    return map && Object.keys(map).length === q.statements.length;
  }).length;
  const p2PartialCount = paper.part2.filter((q) => {
    const map = part2Answers[q.id];
    return map && Object.keys(map).length > 0 && Object.keys(map).length < q.statements.length;
  }).length;
  const p3AnsweredCount = paper.part3.filter((q) => (part3Answers[q.id] ?? '').trim() !== '').length;

  const totalQuestions = paper.part1.length + paper.part2.length + paper.part3.length;
  const totalAnswered = p1AnsweredCount + p2AnsweredCount + p3AnsweredCount;
  const hasAnyProgress =
    p1AnsweredCount > 0 ||
    p2AnsweredCount > 0 ||
    p2PartialCount > 0 ||
    p3AnsweredCount > 0;
  const flaggedCount = Object.values(flaggedIds).filter(Boolean).length;

  const toggleFlag = (id: string) => {
    setFlaggedIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  const scrollToQuestion = (domId: string, section: ExamPartFilter) => {
    if (partFilter !== 'all' && partFilter !== section) {
      setPartFilter('all');
      window.setTimeout(() => {
        document.getElementById(domId)?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }, 60);
      return;
    }
    document.getElementById(domId)?.scrollIntoView({behavior: 'smooth', block: 'center'});
  };

  const handleRetrySamePaper = () => {
    setPartFilter('all');
    setPart1Answers({});
    setPart2Answers({});
    setPart3Answers({});
    setFlaggedIds({});
    setRemainingSeconds(paper.durationSeconds);
    setIsSubmitted(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleTriggerNewPaper = () => {
    if (!isSubmitted && hasAnyProgress) {
      setShowNewExamModal(true);
      return;
    }
    onRequestNewPaper();
  };

  // ==============================================================
  // RESULT & DETAILED 3-PART ANSWER REVIEW SCREEN
  // ==============================================================
  if (isSubmitted) {
    const usedSeconds = Math.max(1, paper.durationSeconds - remainingSeconds);
    const reaction =
      grading.totalScore >= 8.5
        ? {
            image: '/assets/memes/hero_cat.png',
            heading: 'Đạt chuẩn Thủ khoa Chuyên 10!',
            sub: 'Cả 3 phần Trắc nghiệm, Đúng/Sai và Trả lời ngắn đều quá mượt luôn.',
          }
        : grading.totalScore >= 6.0
          ? {
              image: '/assets/memes/banner_panda.png',
              heading: 'Khá ổn rồi đó, cày thêm đề mới nhé!',
              sub: 'Kiểm tra lại các ý sai ở Phần II và Phần III để nâng điểm lên 9+.',
            }
          : {
              image: '/assets/memes/hero_doge.png',
              heading: 'Cần ôn thêm chút nữa nè!',
              sub: 'Xem kỹ đáp án từng phần rồi bấm "Nhận đề thi mới" để luyện lại ngay.',
            };

    return (
      <div className="max-w-4xl mx-auto space-y-5 pb-10">
        {/* Official Result Sheet Header */}
        <section className="rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 sm:p-6 comic-ribbon-shadow space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE6CE]">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-[#3A2318] text-white text-xs font-extrabold tabular-nums">
                MÃ ĐỀ {paper.examCode}
              </span>
              <span className="text-xs font-bold text-[#6C5749]">
                Thí sinh: <strong className="text-[#2C1A11]">{candidateName}</strong>
              </span>
            </div>
            <span className="text-xs font-bold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-xl">
              Đã nộp bài &amp; Chấm điểm tự động
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            {showMemeReactions && (
              <img
                src={reaction.image}
                alt="Phản ứng meme kết quả thi thử"
                referrerPolicy="no-referrer"
                className="w-28 h-28 rounded-2xl object-contain bg-[#FAF2DC] border border-[#E8DEC3] p-1 shrink-0"
              />
            )}
            <div className="flex-1 text-center sm:text-left">
              <p className="text-xs font-bold text-[#6C5749]">{paper.title}</p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1A11] mt-0.5">
                {reaction.heading}
              </h1>
              <p className="text-xs sm:text-sm text-[#5B483C] mt-1">{reaction.sub}</p>

              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <div className="px-4 py-2 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318]">
                  <span className="text-[11px] font-bold text-[#4D3423] block">Tổng điểm</span>
                  <span className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                    {grading.totalScore.toFixed(2)} / 10
                  </span>
                </div>
                <div className="px-4 py-2 rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8]">
                  <span className="text-[11px] font-bold text-[#6C5749] block">Thời gian làm</span>
                  <span className="font-display font-extrabold text-xl text-[#2C1A11] tabular-nums">
                    {formatTimer(usedSeconds)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Part Score Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#FAF5E9] border border-[#E8DEC3] p-3.5">
              <p className="text-[11px] font-extrabold text-[#1D4ED8] uppercase">
                Phần I · Trắc nghiệm ABCD
              </p>
              <p className="mt-1 font-display font-extrabold text-xl text-[#2C1A11] tabular-nums">
                {grading.p1Score.toFixed(2)} / 4.00 đ
              </p>
              <p className="text-xs text-[#5B483C] tabular-nums">
                Đúng {grading.p1Correct}/{paper.part1.length} câu
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF5E9] border border-[#E8DEC3] p-3.5">
              <p className="text-[11px] font-extrabold text-[#7C3AED] uppercase">
                Phần II · Đúng / Sai
              </p>
              <p className="mt-1 font-display font-extrabold text-xl text-[#2C1A11] tabular-nums">
                {grading.p2Score.toFixed(2)} / 3.00 đ
              </p>
              <p className="text-xs text-[#5B483C] tabular-nums">
                Đúng {grading.p2StatementCorrectCount}/{grading.p2TotalStatements} ý nhỏ
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF5E9] border border-[#E8DEC3] p-3.5">
              <p className="text-[11px] font-extrabold text-[#B45309] uppercase">
                Phần III · Trả lời ngắn
              </p>
              <p className="mt-1 font-display font-extrabold text-xl text-[#2C1A11] tabular-nums">
                {grading.p3Score.toFixed(2)} / 3.00 đ
              </p>
              <p className="text-xs text-[#5B483C] tabular-nums">
                Đúng {grading.p3Correct}/{paper.part3.length} câu
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#EFE6CE]">
            <button
              type="button"
              onClick={handleRetrySamePaper}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại mã đề {paper.examCode}</span>
            </button>
            <button
              type="button"
              onClick={onRequestNewPaper}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Nhận bài thi mới (Câu hỏi khác)</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#3A2318] text-xs font-bold text-white hover:bg-[#2C1A11]"
            >
              <span>Thoát phòng thi</span>
            </button>
          </div>
        </section>

        {/* Detailed Review Part I */}
        <section className="space-y-3">
          <h2 className="font-display font-extrabold text-lg text-[#2C1A11] px-1">
            Đáp án chi tiết — Phần I: Trắc nghiệm nhiều lựa chọn
          </h2>
          {paper.part1.map((q, idx) => {
            const chosen = part1Answers[q.id];
            const ok = chosen === q.correctIndex;
            const sub = SUBJECT_MAP[q.subjectId];
            return (
              <div
                key={q.id}
                className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 space-y-2.5 comic-card-shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{color: sub.accentText}}>
                    Câu {idx + 1} · {sub.shortName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      ok ? 'text-[#15803D]' : 'text-[#DC2626]'
                    }`}
                  >
                    {ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span>{ok ? 'Đúng' : 'Sai'}</span>
                  </span>
                </div>
                <p className="text-sm font-bold text-[#2C1A11] leading-relaxed">
                  {renderFormattedText(q.prompt)}
                </p>
                <div className="text-xs space-y-1 text-[#4E3B2F]">
                  <p>
                    Bài làm:{' '}
                    <strong>
                      {chosen !== undefined
                        ? `${OPTION_LETTERS[chosen]}. ${q.options[chosen]}`
                        : 'Chưa chọn'}
                    </strong>
                  </p>
                  <p className="text-[#15803D]">
                    Đáp án đúng:{' '}
                    <strong>
                      {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                    </strong>
                  </p>
                </div>
                <p className="rounded-2xl bg-[#FAF4E1] p-3 text-xs text-[#4E3B2F] leading-relaxed">
                  <strong>Giải thích: </strong>
                  {renderFormattedText(q.explanation)}
                </p>
              </div>
            );
          })}
        </section>

        {/* Detailed Review Part II */}
        <section className="space-y-3">
          <h2 className="font-display font-extrabold text-lg text-[#2C1A11] px-1">
            Đáp án chi tiết — Phần II: Trắc nghiệm Đúng / Sai
          </h2>
          {paper.part2.map((q: TrueFalseQuestion, idx: number) => {
            const sub = SUBJECT_MAP[q.subjectId];
            const detail = grading.p2Details[q.id];
            const userMap = part2Answers[q.id] ?? {};
            return (
              <div
                key={q.id}
                className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 space-y-3 comic-card-shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{color: sub.accentText}}>
                    Câu {idx + 1} · {sub.shortName}
                  </span>
                  <span className="text-xs font-extrabold text-[#6D28D9] tabular-nums">
                    Đúng {detail?.rightStatements ?? 0}/4 ý (+{(detail?.earned ?? 0).toFixed(2)} đ)
                  </span>
                </div>
                <p className="text-sm font-bold text-[#2C1A11] leading-relaxed">
                  {renderFormattedText(q.prompt)}
                </p>
                <div className="space-y-2">
                  {q.statements.map((st) => {
                    const userVal = userMap[st.key];
                    const isMatch = userVal === st.isTrue;
                    return (
                      <div
                        key={st.key}
                        className={`rounded-2xl border p-3 text-xs space-y-1 ${
                          isMatch
                            ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                            : 'bg-[#FFF1F2] border-[#FECDD3]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-[#2C1A11]">
                            <span className="uppercase mr-1">{st.key})</span>
                            {renderFormattedText(st.text)}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[#4E3B2F]">
                              Chọn:{' '}
                              <strong>
                                {userVal === undefined ? 'Trống' : userVal ? 'Đúng' : 'Sai'}
                              </strong>
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-lg font-extrabold ${
                                st.isTrue
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : 'bg-[#FEE2E2] text-[#B91C1C]'
                              }`}
                            >
                              Đáp án: {st.isTrue ? 'Đúng' : 'Sai'}
                            </span>
                          </div>
                        </div>
                        <p className="text-[#4E3B2F]">{renderFormattedText(st.explanation)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Detailed Review Part III */}
        <section className="space-y-3">
          <h2 className="font-display font-extrabold text-lg text-[#2C1A11] px-1">
            Đáp án chi tiết — Phần III: Trả lời ngắn
          </h2>
          {paper.part3.map((q, idx) => {
            const sub = SUBJECT_MAP[q.subjectId];
            const userVal = part3Answers[q.id] ?? '';
            const ok = isShortAnswerCorrect(q, userVal);
            return (
              <div
                key={q.id}
                className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 space-y-2.5 comic-card-shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{color: sub.accentText}}>
                    Câu {idx + 1} · {sub.shortName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      ok ? 'text-[#15803D]' : 'text-[#DC2626]'
                    }`}
                  >
                    {ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span>{ok ? 'Đúng' : 'Chưa đúng'}</span>
                  </span>
                </div>
                <p className="text-sm font-bold text-[#2C1A11] leading-relaxed">
                  {renderFormattedText(q.prompt)}
                </p>
                <div className="flex flex-wrap gap-3 text-xs">
                  <span className="px-3 py-1.5 rounded-xl bg-[#FAF4E1] text-[#2C1A11]">
                    Câu trả lời của bạn:{' '}
                    <strong className="font-mono">
                      {userVal.trim() ? userVal : 'Chưa điền'}
                    </strong>
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-[#14532D]">
                    Đáp số chuẩn:{' '}
                    <strong className="font-mono">
                      {q.displayAnswer}
                      {q.unit ? ` ${q.unit}` : ''}
                    </strong>
                  </span>
                </div>
                <p className="rounded-2xl bg-[#FAF4E1] p-3 text-xs text-[#4E3B2F] leading-relaxed">
                  <strong>Lời giải: </strong>
                  {renderFormattedText(q.explanation)}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // ==============================================================
  // ACTIVE EXAM ROOM INTERFACE (LIKE A REAL ONLINE EXAM)
  // ==============================================================
  const isUrgentTime = remainingSeconds <= 120;

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-20 lg:pb-8">
      {/* Top Official Exam Header Bar */}
      <header className="sticky top-2 z-30 rounded-3xl bg-[#FFFDF7]/95 backdrop-blur-md border-2 border-[#3A2318] px-3.5 py-3 sm:px-5 comic-ribbon-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-xl border border-[#E5D8B8] bg-white text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Thoát</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-[#3A2318] text-white text-[11px] font-extrabold tabular-nums">
                  MÃ ĐỀ {paper.examCode}
                </span>
                <span className="text-[11px] font-bold text-[#6C5749] truncate">
                  Thí sinh: <strong className="text-[#2C1A11]">{candidateName}</strong>
                </span>
              </div>
              <h1 className="font-display font-extrabold text-sm sm:text-base text-[#2C1A11] truncate mt-0.5">
                {paper.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs sm:text-sm font-extrabold tabular-nums ${
                isUrgentTime
                  ? 'bg-[#FEE2E2] border-[#DC2626] text-[#B91C1C]'
                  : 'bg-[#FAF4E1] border-[#E5D8B8] text-[#2C1A11]'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatTimer(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={handleTriggerNewPaper}
              title="Nhận một mã đề thi mới với câu hỏi khác"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nhận đề mới</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Nộp bài</span>
            </button>
          </div>
        </div>

        {/* Section Filter Tabs */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            {id: 'all' as const, label: `Tất cả 3 phần (${totalQuestions})`},
            {id: 'part1' as const, label: `Phần I: ABCD (${p1AnsweredCount}/${paper.part1.length})`},
            {id: 'part2' as const, label: `Phần II: Đúng/Sai (${p2AnsweredCount}/${paper.part2.length})`},
            {id: 'part3' as const, label: `Phần III: Trả lời ngắn (${p3AnsweredCount}/${paper.part3.length})`},
          ].map((tab) => {
            const active = partFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPartFilter(tab.id)}
                className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                  active
                    ? 'bg-[#3A2318] border-[#3A2318] text-white'
                    : 'bg-white border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#FAF1D6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main 2-Column Exam Desk Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Exam Questions Paper */}
        <div className="lg:col-span-8 space-y-6">
          {/* PART I: ABCD */}
          {(partFilter === 'all' || partFilter === 'part1') && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3">
                <h2 className="font-display font-extrabold text-base sm:text-lg text-[#1E3A8A]">
                  PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (4,0 điểm)
                </h2>
                <p className="text-xs text-[#1E40AF] mt-0.5">
                  Thí sinh trả lời từ câu 1 đến câu {paper.part1.length}. Mỗi câu hỏi thí sinh chỉ chọn một phương án đúng nhất.
                </p>
              </div>

              {paper.part1.map((q, idx) => {
                const selected = part1Answers[q.id];
                const flagged = Boolean(flaggedIds[q.id]);
                const sub = SUBJECT_MAP[q.subjectId];
                return (
                  <article
                    key={q.id}
                    id={`exam-p1-${q.id}`}
                    className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#DBEAFE] text-[#1E40AF] text-xs font-extrabold tabular-nums">
                          Câu {idx + 1}
                        </span>
                        <span className="text-xs font-bold" style={{color: sub.accentText}}>
                          {sub.shortName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-bold transition-colors ${
                          flagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{flagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
                      </button>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-[#2C1A11] leading-relaxed">
                      {renderFormattedText(q.prompt)}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = selected === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setPart1Answers((prev) => ({...prev, [q.id]: oIdx}))
                            }
                            className={`min-h-[46px] px-3.5 py-2.5 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-colors ${
                              isPicked
                                ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]'
                                : 'bg-white border-[#E5D8B8] text-[#2C1A11] hover:bg-[#FAF4E1]'
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                                isPicked
                                  ? 'bg-[#3A2318] text-white'
                                  : 'bg-[#F3ECE0] text-[#4E3B2F]'
                              }`}
                            >
                              {OPTION_LETTERS[oIdx]}
                            </span>
                            <span className="text-xs sm:text-sm font-semibold leading-snug">
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {/* PART II: TRUE / FALSE */}
          {(partFilter === 'all' || partFilter === 'part2') && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#F3E8FF] border border-[#DDD6FE] px-4 py-3">
                <h2 className="font-display font-extrabold text-base sm:text-lg text-[#4C1D95]">
                  PHẦN II. Câu trắc nghiệm Đúng / Sai (3,0 điểm)
                </h2>
                <p className="text-xs text-[#5B21B6] mt-0.5">
                  Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn Đúng hoặc Sai. (1 ý đúng: 10% điểm; 2 ý: 25%; 3 ý: 50%; 4 ý: 100%).
                </p>
              </div>

              {paper.part2.map((q, idx) => {
                const flagged = Boolean(flaggedIds[q.id]);
                const sub = SUBJECT_MAP[q.subjectId];
                const qMap = part2Answers[q.id] ?? {};

                return (
                  <article
                    key={q.id}
                    id={`exam-p2-${q.id}`}
                    className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#5B21B6] text-xs font-extrabold tabular-nums">
                          Câu {idx + 1}
                        </span>
                        <span className="text-xs font-bold" style={{color: sub.accentText}}>
                          {sub.shortName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-bold transition-colors ${
                          flagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{flagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
                      </button>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-[#2C1A11] leading-relaxed">
                      {renderFormattedText(q.prompt)}
                    </p>

                    <div className="space-y-2">
                      {q.statements.map((st) => {
                        const val = qMap[st.key];
                        return (
                          <div
                            key={st.key}
                            className="rounded-2xl bg-[#FAF6EA] border border-[#EAE0C5] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <p className="text-xs sm:text-sm font-semibold text-[#2C1A11] leading-snug flex-1">
                              <span className="inline-block w-5 font-extrabold text-[#5B21B6]">
                                {st.key})
                              </span>
                              {renderFormattedText(st.text)}
                            </p>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setPart2Answers((prev) => ({
                                    ...prev,
                                    [q.id]: {...(prev[q.id] ?? {}), [st.key]: true},
                                  }))
                                }
                                className={`min-h-[40px] min-w-[74px] px-3 rounded-xl border-2 text-xs font-extrabold transition-colors ${
                                  val === true
                                    ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                                    : 'bg-white border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#F0FDF4]'
                                }`}
                              >
                                Đúng
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPart2Answers((prev) => ({
                                    ...prev,
                                    [q.id]: {...(prev[q.id] ?? {}), [st.key]: false},
                                  }))
                                }
                                className={`min-h-[40px] min-w-[74px] px-3 rounded-xl border-2 text-xs font-extrabold transition-colors ${
                                  val === false
                                    ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                                    : 'bg-white border-[#E5D8B8] text-[#4E3B2F] hover:bg-[#FFF1F2]'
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

          {/* PART III: SHORT ANSWER */}
          {(partFilter === 'all' || partFilter === 'part3') && (
            <section className="space-y-3">
              <div className="rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3">
                <h2 className="font-display font-extrabold text-base sm:text-lg text-[#92400E]">
                  PHẦN III. Câu trắc nghiệm trả lời ngắn (3,0 điểm)
                </h2>
                <p className="text-xs text-[#78350F] mt-0.5">
                  Thí sinh nhập kết quả tính toán ngắn gọn vào ô trả lời (hỗ trợ dấu chấm hoặc dấu phẩy thập phân).
                </p>
              </div>

              {paper.part3.map((q, idx) => {
                const flagged = Boolean(flaggedIds[q.id]);
                const sub = SUBJECT_MAP[q.subjectId];
                const val = part3Answers[q.id] ?? '';

                return (
                  <article
                    key={q.id}
                    id={`exam-p3-${q.id}`}
                    className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-3 comic-card-shadow"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF3C7] text-[#92400E] text-xs font-extrabold tabular-nums">
                          Câu {idx + 1}
                        </span>
                        <span className="text-xs font-bold" style={{color: sub.accentText}}>
                          {sub.shortName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-bold transition-colors ${
                          flagged
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                            : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{flagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
                      </button>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-[#2C1A11] leading-relaxed">
                      {renderFormattedText(q.prompt)}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        htmlFor={`input-${q.id}`}
                        className="text-xs font-extrabold text-[#4E3B2F]"
                      >
                        Đáp số của bạn:
                      </label>
                      <div className="flex items-center gap-2 flex-1 min-w-[180px] max-w-xs">
                        <input
                          id={`input-${q.id}`}
                          type="text"
                          value={val}
                          onChange={(e) =>
                            setPart3Answers((prev) => ({...prev, [q.id]: e.target.value}))
                          }
                          placeholder="Nhập kết quả..."
                          className="w-full h-11 px-3.5 rounded-xl border-2 border-[#3A2318]/40 bg-white font-mono text-sm font-bold text-[#2C1A11] focus:border-[#3A2318] focus:outline-none"
                        />
                        {q.unit && (
                          <span className="text-xs font-bold text-[#6C5749] whitespace-nowrap">
                            {q.unit}
                          </span>
                        )}
                      </div>
                      {val !== '' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPart3Answers((prev) => ({...prev, [q.id]: ''}))
                          }
                          className="text-xs font-semibold text-[#6C5749] hover:text-[#2C1A11]"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </div>

        {/* Right: Sticky Phiếu Trả Lời (Answer Sheet Navigator) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 space-y-4 comic-card-shadow">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE6CE]">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#3A2318]" />
              <h2 className="font-display font-extrabold text-base text-[#2C1A11]">
                Phiếu trả lời
              </h2>
            </div>
            <span className="text-xs font-extrabold text-[#15803D] tabular-nums">
              {totalAnswered}/{totalQuestions} câu
            </span>
          </div>

          {/* Part I Grid */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-extrabold text-[#1D4ED8] uppercase">
              Phần I: Trắc nghiệm ABCD
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {paper.part1.map((q, idx) => {
                const answered = part1Answers[q.id] !== undefined;
                const flagged = Boolean(flaggedIds[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(`exam-p1-${q.id}`, 'part1')}
                    className={`relative h-9 rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                      answered
                        ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]'
                        : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                    } ${flagged ? 'ring-2 ring-[#EA580C]' : ''}`}
                  >
                    {idx + 1}
                    {answered && (
                      <span className="ml-0.5 text-[10px] font-bold">
                        {OPTION_LETTERS[part1Answers[q.id]]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Part II Grid */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-extrabold text-[#6D28D9] uppercase">
              Phần II: Đúng / Sai
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {paper.part2.map((q, idx) => {
                const map = part2Answers[q.id] ?? {};
                const count = Object.keys(map).length;
                const done = count === q.statements.length;
                const partial = count > 0 && !done;
                const flagged = Boolean(flaggedIds[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(`exam-p2-${q.id}`, 'part2')}
                    className={`h-9 rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                      done
                        ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]'
                        : partial
                          ? 'bg-[#EDE9FE] border-[#7C3AED] text-[#4C1D95]'
                          : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                    } ${flagged ? 'ring-2 ring-[#EA580C]' : ''}`}
                  >
                    {idx + 1} ({count}/4)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Part III Grid */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-extrabold text-[#B45309] uppercase">
              Phần III: Trả lời ngắn
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {paper.part3.map((q, idx) => {
                const answered = (part3Answers[q.id] ?? '').trim() !== '';
                const flagged = Boolean(flaggedIds[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(`exam-p3-${q.id}`, 'part3')}
                    className={`h-9 rounded-xl border text-xs font-extrabold tabular-nums transition-colors ${
                      answered
                        ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]'
                        : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                    } ${flagged ? 'ring-2 ring-[#EA580C]' : ''}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {flaggedCount > 0 && (
            <p className="text-[11px] font-semibold text-[#B45309] flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" />
              <span>Đang đánh dấu {flaggedCount} câu xem lại (viền cam)</span>
            </p>
          )}

          <div className="pt-2 border-t border-[#EFE6CE] space-y-2">
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="w-full h-11 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] font-display font-extrabold text-sm text-[#2C1A11] hover:bg-[#F7C63C] transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Nộp bài thi</span>
            </button>

            <button
              type="button"
              onClick={handleTriggerNewPaper}
              className="w-full h-10 rounded-xl bg-white border border-[#E5D8B8] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Nhận bài thi mới (Câu hỏi khác)</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-extrabold text-xl text-[#2C1A11]">
                Xác nhận nộp bài thi?
              </h3>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                aria-label="Đóng hộp thoại nộp bài"
                className="p-1.5 rounded-xl hover:bg-[#FAF1D6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8] p-3.5 space-y-1.5 text-xs text-[#4E3B2F] tabular-nums">
              <p>
                • Phần I (ABCD): đã chọn{' '}
                <strong>
                  {p1AnsweredCount}/{paper.part1.length}
                </strong>{' '}
                câu
              </p>
              <p>
                • Phần II (Đúng/Sai): đã làm đủ 4 ý{' '}
                <strong>
                  {p2AnsweredCount}/{paper.part2.length}
                </strong>{' '}
                câu
              </p>
              <p>
                • Phần III (Trả lời ngắn): đã điền{' '}
                <strong>
                  {p3AnsweredCount}/{paper.part3.length}
                </strong>{' '}
                câu
              </p>
            </div>

            {totalAnswered < totalQuestions && (
              <p className="flex items-start gap-2 text-xs font-semibold text-[#B45309] bg-[#FEF3C7] rounded-xl p-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Bạn vẫn còn {totalQuestions - totalAnswered} câu chưa hoàn thành hết. Bạn có chắc muốn nộp bài luôn không?
                </span>
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="h-10 px-4 rounded-xl border border-[#E5D8B8] bg-white text-xs font-bold text-[#2C1A11]"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="h-10 px-5 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11]"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Paper Confirmation Modal */}
      {showNewExamModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 shadow-2xl space-y-4">
            <h3 className="font-display font-extrabold text-xl text-[#2C1A11]">
              Nhận đề thi mới với câu hỏi khác?
            </h3>
            <p className="text-xs sm:text-sm text-[#5B483C]">
              Hệ thống sẽ tạo mã đề mới với toàn bộ câu hỏi Phần I, Phần II và Phần III được làm mới. Các đáp án đang chọn ở mã đề {paper.examCode} sẽ được đặt lại.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewExamModal(false)}
                className="h-10 px-4 rounded-xl border border-[#E5D8B8] bg-white text-xs font-bold text-[#2C1A11]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewExamModal(false);
                  onRequestNewPaper();
                }}
                className="h-10 px-5 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11]"
              >
                Nhận đề mới ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
