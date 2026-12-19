import React, {useMemo, useState} from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Play,
} from 'lucide-react';
import {ALL_MATH10_LESSONS, MATH10_CHAPTERS, TOTAL_MATH10_LESSONS} from '../data/math10Data';
import {MathChapter, MathLesson, UserStudyState} from '../types/study';

interface Math10OverviewProps {
  studyState: UserStudyState;
  onBack: () => void;
  onSelectLesson: (lesson: MathLesson) => void;
  onStartChapterQuiz: (chapter: MathChapter) => void;
  onStartMathMockExam: () => void;
}

export const Math10Overview: React.FC<Math10OverviewProps> = ({
  studyState,
  onBack,
  onSelectLesson,
  onStartChapterQuiz,
  onStartMathMockExam,
}) => {
  const [selectedVolume, setSelectedVolume] = useState<1 | 2>(1);
  const [expandedChapterId, setExpandedChapterId] = useState<string>('ch-1');

  const getLessonProgress = (lesson: MathLesson) => {
    const total = lesson.sections.length + lesson.exercises.length;
    const doneSections = lesson.sections.filter((s) =>
      studyState.completedMathSectionIds.includes(s.id),
    ).length;
    const doneExercises = lesson.exercises.filter((ex) =>
      studyState.completedMathExerciseIds.includes(ex.id),
    ).length;
    const done = doneSections + doneExercises;
    const isCompleted = done > 0 && done >= total;
    return {done, total, isCompleted};
  };

  const completedLessonsCount = useMemo(() => {
    return ALL_MATH10_LESSONS.filter((lesson) => getLessonProgress(lesson).isCompleted).length;
  }, [studyState.completedMathSectionIds, studyState.completedMathExerciseIds]);

  const orderedChapters = useMemo(() => {
    if (selectedVolume === 1) return MATH10_CHAPTERS;
    const vol2 = MATH10_CHAPTERS.filter((c) => c.volume === 2);
    const vol1 = MATH10_CHAPTERS.filter((c) => c.volume === 1);
    return [...vol2, ...vol1];
  }, [selectedVolume]);

  const handleSelectVolume = (vol: 1 | 2) => {
    setSelectedVolume(vol);
    setExpandedChapterId(vol === 1 ? 'ch-1' : 'ch-6');
  };

  const progressPct = Math.round((completedLessonsCount / TOTAL_MATH10_LESSONS) * 100);

  return (
    <div className="space-y-4 pb-6">
      {/* Toán 10 Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-[#EFE0B4] hero-sunburst pt-3 pb-4 px-3 sm:px-6 comic-card-shadow">
        <div className="relative z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại Trang chủ"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFDF7] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors shadow-xs"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="text-center px-2">
            <div className="inline-flex items-start gap-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 24"
                className="w-7 h-5 -mt-1 -rotate-12 text-[#2C1A11] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M3 19L6 6l7 7 5-9 5 9 6-7 0 13H3z" fill="#FFFDF7" />
              </svg>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2C1A11] leading-none drop-shadow-[0_2px_0_#fff]">
                Toán 10
              </h1>
            </div>
            <div className="mt-1">
              <span className="inline-block bg-[#FCD559] border border-[#3A2318]/20 px-3.5 py-0.5 rounded-xl font-display font-bold text-xs sm:text-sm text-[#2C1A11]">
                Kết nối tri thức với cuộc sống
              </span>
            </div>
          </div>

          <div className="w-11 shrink-0" aria-hidden="true" />
        </div>

        {/* Meme cats + Progress Box */}
        <div className="relative max-w-3xl mx-auto mt-2">
          <div className="flex items-end justify-between gap-2">
            <img
              src="/assets/memes/math_shocked_cat.png"
              alt="Mèo ngạc nhiên Toán 10"
              referrerPolicy="no-referrer"
              className="w-24 sm:w-32 h-auto object-contain select-none -ml-2"
            />

            {/* Progress Card */}
            <div className="flex-1 max-w-sm mx-auto bg-[#FFFDF7]/95 border border-[#E5D8B8] rounded-2xl px-3.5 py-2.5 shadow-xs mb-1">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] shrink-0">
                  <BookOpen className="w-4 h-4" />
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#2C1A11] tabular-nums">
                  {completedLessonsCount} / {TOTAL_MATH10_LESSONS} bài học
                </p>
              </div>
              <div className="mt-2 h-2.5 w-full rounded-full bg-[#EFE7D2] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                  style={{width: `${Math.max(progressPct, completedLessonsCount > 0 ? 6 : 0)}%`}}
                />
              </div>
            </div>

            <div className="relative flex flex-col items-end shrink-0 -mr-1">
              <div className="hidden sm:block -rotate-3 bg-white/95 border border-[#3A2318]/20 rounded-xl px-2 py-1 text-[11px] font-bold text-[#2C1A11] mb-1">
                Học đúng bài, khỏi học lộn :)))
              </div>
              <img
                src="/assets/memes/math_cool_cat.png"
                alt="Mèo đeo kính râm cổ vũ"
                referrerPolicy="no-referrer"
                className="w-24 sm:w-32 h-auto object-contain select-none"
              />
            </div>
          </div>

          {/* Mobile mini caption + cheering cat */}
          <div className="flex items-center justify-between mt-1 sm:hidden px-1">
            <span className="text-[11px] font-bold text-[#4D3423]">
              Học đúng bài, khỏi học lộn :)))
            </span>
            <div className="inline-flex items-center gap-1">
              <span className="text-[11px] font-bold text-[#2C1A11] bg-white/85 px-2 py-0.5 rounded-lg border border-[#E8DEC3]">
                Cố lên bạn ơi!
              </span>
              <img
                src="/assets/memes/math_cheer_cat.png"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-10 h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Volume Tabs: TẬP 1 / TẬP 2 */}
      <section className="max-w-3xl mx-auto grid grid-cols-2 gap-3 px-1">
        <button
          type="button"
          onClick={() => handleSelectVolume(1)}
          className={`h-12 rounded-full border-2 font-display font-extrabold text-base sm:text-lg transition-all ${
            selectedVolume === 1
              ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11] comic-ribbon-shadow'
              : 'bg-[#FFFDF8] border-[#E4D7B7] text-[#5B483C] hover:bg-[#FAF1D6]'
          }`}
        >
          TẬP 1
        </button>
        <button
          type="button"
          onClick={() => handleSelectVolume(2)}
          className={`h-12 rounded-full border-2 font-display font-extrabold text-base sm:text-lg transition-all ${
            selectedVolume === 2
              ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11] comic-ribbon-shadow'
              : 'bg-[#FFFDF8] border-[#E4D7B7] text-[#5B483C] hover:bg-[#FAF1D6]'
          }`}
        >
          TẬP 2
        </button>
      </section>

      {/* Chapters Accordion */}
      <section className="space-y-3">
        {orderedChapters.map((chapter) => {
          const isExpanded = expandedChapterId === chapter.id;
          const isQuizDone = studyState.completedMathChapterQuizIds.includes(chapter.id);

          return (
            <article
              key={chapter.id}
              className={`rounded-3xl border transition-colors overflow-hidden comic-card-shadow ${
                isExpanded
                  ? 'bg-[#FFFDF8] border-[#C9D8F6]'
                  : 'bg-[#FFFDF8] border-[#E8DEC3]'
              }`}
            >
              {/* Chapter Header */}
              <button
                type="button"
                onClick={() => setExpandedChapterId(isExpanded ? '' : chapter.id)}
                className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                  isExpanded
                    ? 'bg-gradient-to-r from-[#EEF4FF] to-[#F7F9FF] border-b border-[#E3ECFD]'
                    : 'hover:bg-[#FAF4E1]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Blue Roman Notebook Icon */}
                  <span className="flex items-center justify-center w-10 h-11 rounded-xl bg-[#93C5FD] border-2 border-[#2C1A11] font-display font-extrabold text-sm text-[#2C1A11] shrink-0 shadow-[2px_2px_0_#2C1A11]">
                    {chapter.roman}
                  </span>
                  <h2 className="font-display font-extrabold text-sm sm:text-base text-[#2C1A11] leading-snug">
                    {chapter.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isExpanded && (
                    <img
                      src="/assets/memes/math_ch1_cat.png"
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="hidden sm:block h-11 w-auto object-contain -my-2"
                    />
                  )}
                  {!isExpanded && (
                    <span className="text-xs font-bold text-[#6C5749] bg-[#FAF1D6] px-2.5 py-1 rounded-full border border-[#E5D8B8]">
                      Tập {chapter.volume}
                    </span>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-[#2C1A11]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#6C5749]" />
                  )}
                </div>
              </button>

              {/* Expanded Lessons Timeline */}
              {isExpanded && (
                <div className="p-3 sm:p-4 space-y-2.5">
                  {chapter.lessons.map((lesson) => {
                    const prog = getLessonProgress(lesson);
                    const statusLabel = prog.isCompleted
                      ? 'Đã học'
                      : prog.done > 0
                        ? `${prog.done}/${prog.total} mục`
                        : 'Chưa học';

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson)}
                        className="w-full flex items-center gap-3 group text-left"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                            prog.isCompleted
                              ? 'bg-[#22C55E] border-[#15803D]'
                              : prog.done > 0
                                ? 'bg-[#FCD559] border-[#B45309]'
                                : 'bg-white border-[#D6C8A9]'
                          }`}
                        />
                        <div className="flex-1 flex items-center justify-between gap-2 rounded-2xl bg-[#EFF5FF] group-hover:bg-[#E2EDFF] border border-[#DCE8FC] px-3 py-2.5 transition-colors">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 text-white ${
                                prog.isCompleted ? 'bg-[#16A34A]' : 'bg-[#60A5FA]'
                              }`}
                            >
                              {prog.isCompleted ? (
                                <Check className="w-4 h-4 stroke-[3]" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              )}
                            </span>
                            <span className="font-semibold text-sm sm:text-[15px] text-[#2C1A11] leading-snug">
                              {lesson.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                prog.isCompleted
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : prog.done > 0
                                    ? 'bg-[#FEF3C7] text-[#B45309]'
                                    : 'bg-[#E5EAF4] text-[#5C667A]'
                              }`}
                            >
                              {statusLabel}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#4E3B2F]" />
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {/* Chapter-end Exercise Row */}
                  <button
                    type="button"
                    onClick={() => onStartChapterQuiz(chapter)}
                    className="w-full flex items-center gap-3 group text-left"
                  >
                    <span
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                        isQuizDone
                          ? 'bg-[#22C55E] border-[#15803D]'
                          : 'bg-[#FEF3C7] border-[#D97706]'
                      }`}
                    />
                    <div className="flex-1 flex items-center justify-between gap-2 rounded-2xl bg-[#FAF4E4] group-hover:bg-[#F5EBD0] border border-[#EAE0C5] px-3 py-2.5 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6D28D9] shrink-0">
                          <ClipboardCheck className="w-4 h-4" />
                        </span>
                        <span className="font-bold text-sm sm:text-[15px] text-[#2C1A11]">
                          {chapter.chapterQuizTitle}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isQuizDone
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FDE68A] text-[#92400E]'
                          }`}
                        >
                          {isQuizDone ? 'Đã làm' : 'Chưa làm'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#4E3B2F]" />
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Toán 10 3-Part Real Mock Exam CTA */}
      <section className="rounded-3xl border-2 border-[#3A2318] bg-gradient-to-r from-[#EBF4FF] via-[#FFFDF7] to-[#FEF3C7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 comic-card-shadow">
        <div>
          <p className="text-xs font-extrabold text-[#1D4ED8]">
            Phòng thi thử Toán 10 · Giao diện như thi thật
          </p>
          <h2 className="font-display font-extrabold text-lg text-[#2C1A11]">
            Đề thi thử Toán 10 (3 phần: ABCD · Đúng/Sai · Trả lời ngắn)
          </h2>
          <p className="text-xs text-[#5B483C]">
            Tự động đổi mã đề &amp; sinh câu hỏi mới mỗi lần bấm nhận đề.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartMathMockExam}
          className="h-11 px-5 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] font-display font-extrabold text-xs sm:text-sm text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap shrink-0"
        >
          Vào thi thử Toán 10
        </button>
      </section>

      {/* Bottom Motivational Meme Banner */}
      <section className="rounded-3xl border border-[#EFE0B4] bg-gradient-to-r from-[#FDF4D7] via-[#FFF9E8] to-[#FDF4D7] px-3 py-2 flex items-center justify-between gap-2 comic-card-shadow overflow-hidden">
        <img
          src="/assets/memes/math_bottom_shiba.png"
          alt="Shiba băng đỏ giơ ngón cái"
          referrerPolicy="no-referrer"
          className="h-16 sm:h-20 w-auto object-contain shrink-0 select-none"
        />
        <div className="bg-[#FFFDF7] border-2 border-[#3A2318] rounded-2xl px-4 py-1.5 comic-ribbon-shadow text-center">
          <p className="font-display font-extrabold text-base sm:text-xl text-[#2C1A11] bg-[#FCD559]/70 px-2 rounded-lg">
            Học Toán đi nè!
          </p>
        </div>
        <img
          src="/assets/memes/math_bottom_cat.png"
          alt="Mèo cổ vũ học Toán"
          referrerPolicy="no-referrer"
          className="h-16 sm:h-20 w-auto object-contain shrink-0 select-none"
        />
      </section>
    </div>
  );
};
