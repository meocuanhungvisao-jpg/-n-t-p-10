import React, {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {SUBJECT_MAP} from '../data/studyData';
import {ExamAttempt, Question, SubjectId} from '../types/study';

interface QuizSessionProps {
  title: string;
  mode: 'topic' | 'mock';
  subjectId: SubjectId | 'mixed';
  topicId?: string;
  questions: Question[];
  timeLimitSeconds?: number;
  showMemeReactions: boolean;
  onRefreshQuestions?: () => void;
  onExit: () => void;
  onComplete: (attempt: ExamAttempt, topicId?: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className="mx-0.5 px-1.5 py-0.5 rounded-md bg-[#F3EBD6] border border-[#E5D8B8] font-mono text-[0.9em] font-bold text-[#4C1D95]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const QuizSession: React.FC<QuizSessionProps> = ({
  title,
  mode,
  subjectId,
  topicId,
  questions,
  timeLimitSeconds,
  showMemeReactions,
  onRefreshQuestions,
  onExit,
  onComplete,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers({});
    setRevealedIds({});
    setShowHint(false);
    setElapsedSeconds(0);
    setIsSubmitted(false);
  }, [questions]);

  useEffect(() => {
    if (isSubmitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (timeLimitSeconds && next >= timeLimitSeconds) {
          window.clearInterval(timer);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSubmitted, timeLimitSeconds]);

  const handleFinish = () => {
    if (isSubmitted) return;
    const correctCount = questions.reduce((sum, q) => {
      return sum + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    const score = Number(((correctCount / Math.max(1, questions.length)) * 10).toFixed(1));
    setIsSubmitted(true);
    onComplete(
      {
        id: `att-${Date.now()}`,
        title,
        mode,
        subjectId,
        score,
        correctCount,
        totalCount: questions.length,
        durationSeconds: elapsedSeconds,
        completedAt: 'Vừa xong',
      },
      topicId,
    );
  };

  useEffect(() => {
    if (timeLimitSeconds && elapsedSeconds >= timeLimitSeconds && !isSubmitted) {
      handleFinish();
    }
  });

  const currentQuestion = questions[currentIndex] ?? questions[0];
  const currentSubject = SUBJECT_MAP[currentQuestion.subjectId];
  const selectedOption = answers[currentQuestion.id];
  const isRevealed = isSubmitted || (mode === 'topic' && revealedIds[currentQuestion.id]);

  const remainingSeconds = timeLimitSeconds ? Math.max(0, timeLimitSeconds - elapsedSeconds) : elapsedSeconds;
  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSelectOption = (idx: number) => {
    if (isSubmitted) return;
    if (mode === 'topic' && revealedIds[currentQuestion.id]) return;
    setAnswers((prev) => ({...prev, [currentQuestion.id]: idx}));
    if (mode === 'topic') {
      setRevealedIds((prev) => ({...prev, [currentQuestion.id]: true}));
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setRevealedIds({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setIsSubmitted(false);
    setShowHint(false);
  };

  if (isSubmitted) {
    const correctCount = questions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    const score = Number(((correctCount / Math.max(1, questions.length)) * 10).toFixed(1));

    const reaction =
      score >= 8.5
        ? {
            image: '/assets/memes/hero_cat.png',
            heading: 'Đỉnh nóc kịch trần bay phấp phới!',
            sub: 'Mèo Kính Đen chính thức phong bạn làm Thủ khoa Chuyên 10 tương lai.',
          }
        : score >= 6.0
          ? {
              image: '/assets/memes/banner_panda.png',
              heading: 'Cũng ra gì đấy, phát huy nhé!',
              sub: 'Gấu Trúc giơ ngón cái: xem lại mấy câu sai dưới đây là auto lên 9+.',
            }
          : {
              image: '/assets/memes/hero_doge.png',
              heading: 'Ủa alo? Cần ôn lại nhẹ nè!',
              sub: 'Shiba ngơ ngác không tin đâu, đọc kỹ lời giải bên dưới rồi làm lại phát nữa!',
            };

    return (
      <div className="max-w-3xl mx-auto space-y-5 pb-6">
        <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 sm:p-6 comic-ribbon-shadow">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {showMemeReactions && (
              <img
                src={reaction.image}
                alt="Phản ứng meme kết quả"
                referrerPolicy="no-referrer"
                className="w-28 h-28 rounded-2xl object-contain bg-[#FAF2DC] border border-[#E8DEC3] p-1 shrink-0"
              />
            )}
            <div className="text-center sm:text-left flex-1">
              <p className="text-xs font-bold text-[#6C5749]">{title}</p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1A11] mt-1">
                {reaction.heading}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B483C] mt-1">{reaction.sub}</p>

              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-4">
                <div className="px-4 py-2 rounded-2xl bg-[#FCD559] border border-[#3A2318]">
                  <span className="text-[11px] font-bold text-[#4D3423] block">Điểm số</span>
                  <span className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                    {score.toFixed(1)} / 10
                  </span>
                </div>
                <div className="px-4 py-2 rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8]">
                  <span className="text-[11px] font-bold text-[#6C5749] block">Số câu đúng</span>
                  <span className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                    {correctCount}/{questions.length}
                  </span>
                </div>
                <div className="px-4 py-2 rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8]">
                  <span className="text-[11px] font-bold text-[#6C5749] block">Thời gian</span>
                  <span className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                    {formatTime(elapsedSeconds)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-[#EFE6CE]">
            {onRefreshQuestions && (
              <button
                type="button"
                onClick={onRefreshQuestions}
                className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Làm mới câu hỏi khác</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại đề này</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-[#3A2318] text-xs font-bold text-white hover:bg-[#2C1A11] transition-colors"
            >
              <span>Quay lại danh sách</span>
            </button>
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-3">
          <h3 className="font-display font-bold text-lg text-[#2C1A11] px-1">
            Xem lại đáp án &amp; Giải thích chi tiết
          </h3>
          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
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
                      isCorrect ? 'text-[#15803D]' : 'text-[#DC2626]'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đúng</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Sai</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#2C1A11]">{renderInlineCode(q.prompt)}</p>
                <div className="text-xs text-[#4E3B2F] space-y-1">
                  <p>
                    Bạn chọn:{' '}
                    <span className="font-bold">
                      {chosen !== undefined
                        ? `${OPTION_LETTERS[chosen]}. ${q.options[chosen]}`
                        : 'Chưa trả lời'}
                    </span>
                  </p>
                  <p className="text-[#15803D]">
                    Đáp án đúng:{' '}
                    <span className="font-bold">
                      {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                    </span>
                  </p>
                </div>
                <p className="rounded-2xl bg-[#FAF4E1] p-3 text-xs leading-relaxed text-[#4E3B2F]">
                  <span className="font-bold text-[#2C1A11]">Giải thích: </span>
                  {renderInlineCode(q.explanation)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-6">
      {/* Top Runner Header */}
      <div className="rounded-3xl bg-[#FFFDF7] border border-[#E8DEC3] p-4 comic-card-shadow">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl hover:bg-[#FAF1D6] text-xs font-bold text-[#2C1A11]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Thoát</span>
          </button>

          <p className="font-display font-bold text-sm sm:text-base text-[#2C1A11] truncate">
            {title}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            {onRefreshQuestions && (
              <button
                type="button"
                onClick={onRefreshQuestions}
                title="Đổi sang bộ câu hỏi mới"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white border border-[#3A2318]/40 text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Làm mới câu hỏi</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF4E1] border border-[#E5D8B8] text-xs font-bold text-[#2C1A11] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{formatTime(remainingSeconds)}</span>
            </div>
          </div>
        </div>

        {/* Question Palette */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const answered = answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setShowHint(false);
                }}
                className={`w-9 h-9 rounded-xl text-xs font-bold tabular-nums transition-colors shrink-0 border ${
                  isCurrent
                    ? 'bg-[#3A2318] border-[#3A2318] text-white'
                    : answered
                      ? 'bg-[#FCD559] border-[#3A2318]/40 text-[#2C1A11]'
                      : 'bg-white border-[#E5D8B8] text-[#6C5749] hover:bg-[#FAF1D6]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 space-y-4 comic-card-shadow">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img
              src={currentSubject.image}
              alt={currentSubject.shortName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover border"
              style={{borderColor: currentSubject.cardBorder}}
            />
            <span className="text-xs font-bold" style={{color: currentSubject.accentText}}>
              Câu {currentIndex + 1}/{questions.length} · {currentSubject.fullName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF1D6] text-xs font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Gợi ý meme</span>
          </button>
        </div>

        {showHint && (
          <div className="rounded-2xl bg-[#FEF9C3] border border-[#FDE047] px-3.5 py-2.5 text-xs font-medium text-[#713F12]">
            {currentQuestion.memeHint}
          </div>
        )}

        <h2 className="text-base sm:text-lg font-bold text-[#2C1A11] leading-relaxed">
          {renderInlineCode(currentQuestion.prompt)}
        </h2>

        <div className="space-y-2.5">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isRightOption = idx === currentQuestion.correctIndex;

            let optionStyle =
              'bg-white border-[#E5D8B8] text-[#2C1A11] hover:bg-[#FAF4E1]';
            if (isRevealed) {
              if (isRightOption) {
                optionStyle = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
              } else if (isSelected && !isRightOption) {
                optionStyle = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
              } else {
                optionStyle = 'bg-white border-[#EFE6CE] text-[#6C5749] opacity-75';
              }
            } else if (isSelected) {
              optionStyle = 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`w-full min-h-[50px] px-4 py-3 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-colors ${optionStyle}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-black/5 flex items-center justify-center text-xs font-extrabold shrink-0">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm font-semibold">{opt}</span>
                </div>
                {isRevealed && isRightOption && (
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                )}
                {isRevealed && isSelected && !isRightOption && (
                  <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate explanation in Topic Practice mode */}
        {isRevealed && (
          <div className="rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8] p-3.5 text-xs sm:text-sm text-[#4E3B2F] leading-relaxed">
            <p className="font-bold text-[#2C1A11] mb-1">
              {selectedOption === currentQuestion.correctIndex
                ? 'Chuẩn không cần chỉnh!'
                : 'Chưa chuẩn rồi, xem giải thích nhé:'}
            </p>
            <p>{renderInlineCode(currentQuestion.explanation)}</p>
          </div>
        )}

        {/* Footer navigation */}
        <div className="pt-3 border-t border-[#EFE6CE] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((prev) => Math.max(0, prev - 1));
              setShowHint(false);
            }}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl border border-[#E5D8B8] bg-white text-xs font-bold text-[#2C1A11] disabled:opacity-40 hover:bg-[#FAF1D6]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
                setShowHint(false);
              }}
              className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-[#3A2318] text-xs font-bold text-white hover:bg-[#2C1A11]"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C]"
            >
              <span>Nộp bài &amp; Chấm điểm</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
