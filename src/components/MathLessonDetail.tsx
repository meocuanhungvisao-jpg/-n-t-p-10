import React, {useState} from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Megaphone,
  NotebookPen,
  Play,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import {MathExercise, MathLesson, MathSection, UserStudyState} from '../types/study';

interface MathLessonDetailProps {
  lesson: MathLesson;
  chapterRoman: string;
  studyState: UserStudyState;
  onBack: () => void;
  onCompleteSection: (sectionId: string) => void;
  onCompleteExercise: (exerciseId: string) => void;
  onStartFreshMathPractice: (lesson: MathLesson) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export const MathLessonDetail: React.FC<MathLessonDetailProps> = ({
  lesson,
  chapterRoman,
  studyState,
  onBack,
  onCompleteSection,
  onCompleteExercise,
  onStartFreshMathPractice,
}) => {
  const [activeSection, setActiveSection] = useState<MathSection | null>(null);
  const [sectionAnswer, setSectionAnswer] = useState<number | null>(null);

  const [activeExercise, setActiveExercise] = useState<MathExercise | null>(null);
  const [exerciseAnswer, setExerciseAnswer] = useState<number | null>(null);
  const [showExerciseHint, setShowExerciseHint] = useState(false);

  const totalItems = lesson.sections.length + lesson.exercises.length;
  const completedSectionsCount = lesson.sections.filter((s) =>
    studyState.completedMathSectionIds.includes(s.id),
  ).length;
  const completedExercisesCount = lesson.exercises.filter((ex) =>
    studyState.completedMathExerciseIds.includes(ex.id),
  ).length;
  const completedCount = completedSectionsCount + completedExercisesCount;
  const progressPct = Math.round((completedCount / Math.max(1, totalItems)) * 100);

  const handleOpenSection = (sec: MathSection) => {
    setActiveSection(sec);
    setSectionAnswer(null);
  };

  const handleStartLearning = () => {
    const firstPending =
      lesson.sections.find((s) => !studyState.completedMathSectionIds.includes(s.id)) ??
      lesson.sections[0];
    if (firstPending) {
      handleOpenSection(firstPending);
    }
  };

  const handleAnswerSection = (idx: number) => {
    if (!activeSection) return;
    setSectionAnswer(idx);
    if (idx === activeSection.quickQuestion.correctIndex) {
      onCompleteSection(activeSection.id);
    }
  };

  const handleOpenExercise = (ex: MathExercise) => {
    setActiveExercise(ex);
    setExerciseAnswer(null);
    setShowExerciseHint(false);
  };

  const handleAnswerExercise = (idx: number) => {
    if (!activeExercise) return;
    setExerciseAnswer(idx);
    if (idx === activeExercise.correctIndex) {
      onCompleteExercise(activeExercise.id);
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Lesson Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#EFE0B4] hero-sunburst pt-3 pb-4 px-3 sm:px-6 comic-card-shadow">
        {/* Top Breadcrumb Bar */}
        <div className="relative z-20 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại danh sách Toán 10"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#FFFDF7] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors shrink-0"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#FFFDF7]/95 border border-[#E5D8B8] text-xs font-bold text-[#2C1A11] hover:bg-white transition-colors truncate"
          >
            <span>
              Toán 10 / Tập {lesson.volume} / Chương {chapterRoman}
            </span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Cat + Title Comic Ribbon */}
        <div className="relative max-w-3xl mx-auto mt-3 flex items-end justify-between gap-2 sm:gap-5">
          <div className="relative flex items-end shrink-0">
            <img
              src="/assets/memes/lesson_tip_cat.png"
              alt="Mèo đẩy kính nhắc học"
              referrerPolicy="no-referrer"
              className="w-28 sm:w-40 h-auto object-contain select-none -ml-2"
            />
            <div className="hidden sm:block absolute left-[72%] -top-2 -rotate-6 bg-white/95 border border-[#3A2318]/20 rounded-xl px-2 py-1 text-[11px] font-bold text-[#2C1A11] w-32 shadow-xs">
              Học thôi chứ lười là rớt đó =))
            </div>
          </div>

          <div className="relative flex-1 bg-[#FFFDF7] border-2 border-[#3A2318] rounded-3xl px-3.5 py-3.5 sm:px-6 sm:py-4 comic-ribbon-shadow text-center">
            <img
              src="/assets/memes/lesson_peek_cat.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none select-none absolute -top-9 right-3 w-20 sm:w-24 h-auto"
            />
            <h1 className="font-display font-extrabold text-xl sm:text-3xl text-[#2C1A11] leading-tight">
              {lesson.title}
            </h1>
            <p className="mt-1.5 inline-block bg-[#FCD559] px-3 py-0.5 rounded-xl font-display font-bold text-xs sm:text-sm text-[#2C1A11]">
              {lesson.chapterTitle}
            </p>
          </div>
        </div>

        {/* Progress + Start Learning CTA */}
        <div className="mt-4 max-w-3xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 rounded-2xl bg-[#FFFDF7]/95 border border-[#E5D8B8] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <p className="text-xs sm:text-sm font-bold text-[#2C1A11] tabular-nums">
                {completedCount} / {totalItems} mục đã học
              </p>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-[#EFE7D2] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                style={{width: `${Math.max(progressPct, completedCount > 0 ? 8 : 0)}%`}}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartLearning}
            className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#FCD559] border-2 border-[#3A2318] font-display font-extrabold text-base text-[#2C1A11] comic-ribbon-shadow hover:bg-[#F7C63C] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <span>Bắt đầu học</span>
            <Play className="w-4 h-4 fill-current" />
          </button>
        </div>
      </section>

      {/* Section 1: Nội dung bài học */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 comic-card-shadow">
        <div className="flex items-center gap-2.5 mb-3.5">
          <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FFEDD5] text-[#EA580C]">
            <Megaphone className="w-4 h-4 stroke-[2.3]" />
          </span>
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11] underline decoration-[#FCD559] decoration-[4px] underline-offset-4">
            Nội dung bài học
          </h2>
        </div>

        <div className="space-y-2.5">
          {lesson.sections.map((sec) => {
            const done = studyState.completedMathSectionIds.includes(sec.id);
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleOpenSection(sec)}
                className="w-full flex items-center justify-between gap-2.5 rounded-2xl bg-[#FAF4E6] hover:bg-[#F4EAD2] border border-[#EAE0C5] px-3 py-2 text-left transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-extrabold shrink-0 ${
                      done
                        ? 'bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]'
                        : 'bg-[#DBEAFE] text-[#1D4ED8]'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4 stroke-[3]" /> : sec.order}
                  </span>
                  <span className="font-semibold text-sm sm:text-base text-[#2C1A11] leading-snug">
                    {sec.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <img
                    src={sec.memeImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="h-11 sm:h-12 w-auto object-contain select-none"
                  />
                  <ChevronRight className="w-4 h-4 text-[#4E3B2F] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Bài tập SGK */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 comic-card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#DBEAFE] text-[#1D4ED8]">
              <NotebookPen className="w-4 h-4 stroke-[2.3]" />
            </span>
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11] underline decoration-[#FCD559] decoration-[4px] underline-offset-4">
              Bài tập SGK
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#6C5749] tabular-nums">
              {completedExercisesCount}/{lesson.exercises.length} bài
            </span>
            <button
              type="button"
              onClick={() => onStartFreshMathPractice(lesson)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-[#FCD559] border border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Ra thêm 10 câu mới</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {lesson.exercises.map((ex) => {
            const done = studyState.completedMathExerciseIds.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleOpenExercise(ex)}
                className={`min-h-[46px] px-3 py-2 rounded-full border flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-colors ${
                  done
                    ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                    : 'bg-[#F8FAFC] border-[#DCE5F2] text-[#2C1A11] hover:bg-[#EFF6FF] hover:border-[#93C5FD]'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-6 h-6 rounded-lg shrink-0 ${
                    done ? 'bg-[#16A34A] text-white' : 'bg-[#DBEAFE] text-[#1D4ED8]'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <BookOpen className="w-3.5 h-3.5" />}
                </span>
                <span className="whitespace-nowrap">{ex.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Motivational Meme Banner */}
      <section className="rounded-3xl border border-[#EFE0B4] bg-gradient-to-r from-[#FDF1C6] via-[#FFF8E1] to-[#FDF1C6] px-3 py-2 flex items-center justify-between gap-2 comic-card-shadow overflow-hidden">
        <img
          src="/assets/memes/lesson_tired_cat.png"
          alt="Mèo vò đầu học bài"
          referrerPolicy="no-referrer"
          className="h-20 sm:h-24 w-auto object-contain shrink-0 select-none"
        />
        <div className="text-center px-1">
          <p className="font-display font-extrabold text-base sm:text-xl text-[#2C1A11] leading-tight">
            Não ơi,
            <br />
            hợp tác cái :)))
          </p>
          <div className="h-1 bg-[#DC2626] rounded-full mt-1 mx-auto w-24" />
        </div>
        <img
          src="/assets/memes/lesson_chicken_cheer.png"
          alt="Gà con cầm biển Cố lên"
          referrerPolicy="no-referrer"
          className="h-20 sm:h-24 w-auto object-contain shrink-0 select-none"
        />
      </section>

      {/* Interactive Section Reader Modal */}
      {activeSection && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={activeSection.memeImage}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain"
                />
                <div>
                  <p className="text-xs font-bold text-[#6C5749]">{lesson.title}</p>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11]">
                    {activeSection.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection(null)}
                aria-label="Đóng nội dung"
                className="p-2 rounded-xl hover:bg-[#FAF1D6] text-[#2C1A11]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8] p-4 space-y-2">
              <p className="text-xs font-extrabold text-[#2C1A11]">Kiến thức cần nhớ</p>
              <ul className="space-y-1.5 text-sm text-[#3F2E23] list-disc pl-5">
                {activeSection.theory.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4">
              <p className="text-xs font-extrabold text-[#1E3A8A]">{activeSection.exampleTitle}</p>
              <p className="mt-1 text-sm text-[#1E293B] leading-relaxed">
                {activeSection.exampleBody}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-extrabold text-[#B45309]">
                Kiểm tra hiểu bài nhanh (trả lời đúng để đánh dấu Đã học)
              </p>
              <p className="text-sm font-bold text-[#2C1A11]">{activeSection.quickQuestion.prompt}</p>
              <div className="space-y-2">
                {activeSection.quickQuestion.options.map((opt, idx) => {
                  const chosen = sectionAnswer === idx;
                  const isCorrect = idx === activeSection.quickQuestion.correctIndex;
                  let cls = 'bg-white border-[#E5D8B8] hover:bg-[#FAF4E1]';
                  if (sectionAnswer !== null) {
                    if (isCorrect) cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                    else if (chosen) cls = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswerSection(idx)}
                      className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span>
                        <strong className="mr-2">{LETTERS[idx]}.</strong>
                        {opt}
                      </span>
                      {sectionAnswer !== null && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                      )}
                      {sectionAnswer !== null && chosen && !isCorrect && (
                        <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {sectionAnswer !== null && (
                <div className="rounded-2xl bg-[#FEF9C3] border border-[#FDE047] p-3 text-xs text-[#713F12]">
                  <strong>Giải thích: </strong>
                  {activeSection.quickQuestion.explanation}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE6CE]">
              <button
                type="button"
                onClick={() => {
                  onCompleteSection(activeSection.id);
                  setActiveSection(null);
                }}
                className="h-10 px-4 rounded-xl bg-[#FCD559] border border-[#3A2318] text-xs font-extrabold text-[#2C1A11]"
              >
                Đánh dấu đã học &amp; Đóng
              </button>
              <button
                type="button"
                onClick={() => setActiveSection(null)}
                className="h-10 px-4 rounded-xl bg-[#3A2318] text-xs font-bold text-white"
              >
                Xong
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive SGK Exercise Solver Modal */}
      {activeExercise && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1D4ED8]">{lesson.title} · Bài tập SGK</p>
                <h3 className="font-display font-extrabold text-xl text-[#2C1A11]">
                  {activeExercise.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveExercise(null)}
                aria-label="Đóng bài tập"
                className="p-2 rounded-xl hover:bg-[#FAF1D6] text-[#2C1A11]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm sm:text-base font-bold text-[#2C1A11] leading-relaxed">
              {activeExercise.prompt}
            </p>

            <div>
              <button
                type="button"
                onClick={() => setShowExerciseHint((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-xs font-bold text-[#92400E]"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{showExerciseHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
              </button>
              {showExerciseHint && (
                <p className="mt-2 rounded-2xl bg-[#FAF4E1] p-3 text-xs text-[#4E3B2F]">
                  {activeExercise.hint}
                </p>
              )}
            </div>

            <div className="space-y-2">
              {activeExercise.options.map((opt, idx) => {
                const chosen = exerciseAnswer === idx;
                const isCorrect = idx === activeExercise.correctIndex;
                let cls = 'bg-white border-[#E5D8B8] hover:bg-[#FAF4E1]';
                if (exerciseAnswer !== null) {
                  if (isCorrect) cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                  else if (chosen) cls = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswerExercise(idx)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${cls}`}
                  >
                    <span>
                      <strong className="mr-2">{LETTERS[idx]}.</strong>
                      {opt}
                    </span>
                    {exerciseAnswer !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                    )}
                    {exerciseAnswer !== null && chosen && !isCorrect && (
                      <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {exerciseAnswer !== null && (
              <div className="rounded-2xl bg-[#FAF4E1] border border-[#E5D8B8] p-3.5 text-xs sm:text-sm text-[#2C1A11]">
                <p className="font-extrabold text-[#15803D] mb-1">Lời giải chi tiết:</p>
                <p className="leading-relaxed text-[#4E3B2F]">{activeExercise.solution}</p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE6CE]">
              <button
                type="button"
                onClick={() => {
                  onCompleteExercise(activeExercise.id);
                  setActiveExercise(null);
                }}
                className="h-10 px-4 rounded-xl bg-[#FCD559] border border-[#3A2318] text-xs font-extrabold text-[#2C1A11]"
              >
                Đánh dấu đã làm
              </button>
              <button
                type="button"
                onClick={() => setActiveExercise(null)}
                className="h-10 px-4 rounded-xl bg-[#3A2318] text-xs font-bold text-white"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
