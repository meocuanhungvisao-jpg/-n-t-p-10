import React, {useEffect, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardCheck,
  Clock,
  GitCompareArrows,
  Megaphone,
  PencilLine,
  RefreshCw,
  RotateCcw,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import {generateFreshTinLessonQuestions} from '../data/questionGenerator';
import {TIN10_LESSONS, validatePythonVarName} from '../data/tin10Data';
import {ExamAttempt, Question, TinLesson, UserStudyState} from '../types/study';

interface Tin10LessonDetailProps {
  lesson: TinLesson;
  initialTab?: 'knowledge' | 'practice';
  studyState: UserStudyState;
  onBack: () => void;
  onSelectLesson: (lesson: TinLesson) => void;
  onCompleteLesson: (lessonId: string, score: number, attempt?: ExamAttempt) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export const Tin10LessonDetail: React.FC<Tin10LessonDetailProps> = ({
  lesson,
  initialTab = 'knowledge',
  studyState,
  onBack,
  onSelectLesson,
  onCompleteLesson,
}) => {
  const [subTab, setSubTab] = useState<'knowledge' | 'practice' | 'stats'>(initialTab);
  const [isTheoryExpanded, setIsTheoryExpanded] = useState(true);
  const [activeBlockOrder, setActiveBlockOrder] = useState<number | 'all'>('all');

  // Mini quick-check answers per theory section
  const [sectionCheckAnswers, setSectionCheckAnswers] = useState<Record<number, number>>({});

  // Interactive Python variable checker (Bài 17 Mục 3)
  const [varInput, setVarInput] = useState('diem_tin');

  // Quiz & Mock Test state (fresh 10-question pool)
  const [lessonQuestions, setLessonQuestions] = useState<Question[]>(() =>
    generateFreshTinLessonQuestions(lesson.number),
  );
  const [quizMode, setQuizMode] = useState<'instant' | 'mock_test'>(
    initialTab === 'practice' ? 'mock_test' : 'instant',
  );
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(900);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    setSubTab(initialTab);
    if (initialTab === 'practice') {
      setQuizMode('mock_test');
    }
  }, [initialTab, lesson.id]);

  useEffect(() => {
    setLessonQuestions(generateFreshTinLessonQuestions(lesson.number));
    setQIndex(0);
    setAnswers({});
    setSectionCheckAnswers({});
    setActiveBlockOrder('all');
    setRemainingSeconds(900);
    setQuizFinished(false);
  }, [lesson.id, lesson.number]);

  useEffect(() => {
    if (quizFinished) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizFinished]);

  const formatClock = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQuestion = lessonQuestions[qIndex] ?? lessonQuestions[0];
  const chosenOption = answers[currentQuestion.id];
  const isQuestionAnswered = chosenOption !== undefined;
  const isCurrentCorrect = chosenOption === currentQuestion.correctIndex;

  const handleChooseOption = (idx: number) => {
    if (quizFinished) return;
    if (quizMode === 'instant' && isQuestionAnswered) return;
    setAnswers((prev) => ({...prev, [currentQuestion.id]: idx}));
  };

  const submitQuiz = (modeLabel: 'instant' | 'mock_test') => {
    const correctCount = lessonQuestions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    const score = Number(((correctCount / lessonQuestions.length) * 10).toFixed(1));
    const attempt: ExamAttempt = {
      id: `att-tin-${Date.now()}`,
      title:
        modeLabel === 'mock_test'
          ? `Bài kiểm tra thử: ${lesson.title}`
          : `Luyện tập: ${lesson.title}`,
      mode: modeLabel === 'mock_test' ? 'mock' : 'topic',
      subjectId: 'tin',
      score,
      correctCount,
      totalCount: lessonQuestions.length,
      durationSeconds: 900 - remainingSeconds,
      completedAt: 'Vừa xong',
    };
    setQuizFinished(true);
    onCompleteLesson(lesson.id, score, attempt);
  };

  const handleNextOrFinish = () => {
    if (qIndex < lessonQuestions.length - 1) {
      setQIndex((prev) => prev + 1);
      return;
    }
    submitQuiz(quizMode);
  };

  const handleSwitchQuizMode = (nextMode: 'instant' | 'mock_test') => {
    setQuizMode(nextMode);
    setQIndex(0);
    setAnswers({});
    setRemainingSeconds(900);
    setQuizFinished(false);
  };

  const handleRestartQuiz = () => {
    setQIndex(0);
    setAnswers({});
    setRemainingSeconds(900);
    setQuizFinished(false);
  };

  const handleRefreshQuestions = () => {
    setLessonQuestions(generateFreshTinLessonQuestions(lesson.number));
    setQIndex(0);
    setAnswers({});
    setRemainingSeconds(900);
    setQuizFinished(false);
  };

  useEffect(() => {
    if (quizMode === 'mock_test' && remainingSeconds === 0 && !quizFinished) {
      submitQuiz('mock_test');
    }
  });

  const correctTotal = lessonQuestions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const answeredCount = Object.keys(answers).length;
  const varCheck = validatePythonVarName(varInput);

  const visibleBlocks =
    activeBlockOrder === 'all'
      ? lesson.theoryBlocks
      : lesson.theoryBlocks.filter((b) => b.order === activeBlockOrder);

  return (
    <div className="space-y-4 pb-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#EFE0B4] hero-sunburst pt-3 pb-4 px-3 sm:px-6 comic-card-shadow">
        <div className="relative z-20 flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại Chủ đề 5 Tin học 10"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFDF7] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors shrink-0"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="text-center flex-1">
            <p className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1A11] leading-none">
              TIN HỌC 10
            </p>
            <p className="mt-1 text-xs font-bold text-[#4E3B2F]">
              Kết nối tri thức · Chủ đề 5
            </p>
          </div>

          <div className="bg-white border border-[#3A2318]/25 rounded-2xl px-2.5 py-1 text-[11px] font-bold text-[#2C1A11] shrink-0">
            Học xong là giỏi 😎
          </div>
        </div>

        <div className="relative max-w-3xl mx-auto mt-2 flex items-end justify-between gap-2">
          <img
            src="/assets/memes/tin_shocked_cat.png"
            alt="Mèo há hốc ngạc nhiên"
            referrerPolicy="no-referrer"
            className="w-20 sm:w-28 h-auto object-contain select-none -ml-2 -mb-4"
          />

          <div className="flex-1 bg-gradient-to-b from-[#FFE57F] to-[#FBD14B] border-2 border-[#3A2318] rounded-full px-4 py-2.5 sm:py-3 comic-ribbon-shadow text-center">
            <h1 className="font-display font-extrabold text-lg sm:text-2xl text-[#2C1A11] leading-tight">
              Bài {lesson.number}
              <span className="block text-base sm:text-xl">{lesson.shortTitle}</span>
            </h1>
          </div>

          <img
            src="/assets/memes/tin_cool_cat.png"
            alt="Mèo đeo kính râm Python"
            referrerPolicy="no-referrer"
            className="w-24 sm:w-32 h-auto object-contain select-none -mr-2 -mb-4"
          />
        </div>
      </section>

      {/* 3-Tab Sub-Navigation */}
      <section className="rounded-full bg-[#FFFDF8] border border-[#E6DAC0] p-1 grid grid-cols-3 gap-1 comic-card-shadow">
        <button
          type="button"
          onClick={() => setSubTab('knowledge')}
          className={`min-h-[42px] rounded-full flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'knowledge'
              ? 'bg-[#FCD559] border border-[#3A2318] text-[#2C1A11]'
              : 'text-[#4E3B2F] hover:bg-[#FAF1D6]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Kiến thức</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('practice')}
          className={`min-h-[42px] rounded-full flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'practice'
              ? 'bg-[#FCD559] border border-[#3A2318] text-[#2C1A11]'
              : 'text-[#4E3B2F] hover:bg-[#FAF1D6]'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>Kiểm tra thử</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('stats')}
          className={`min-h-[42px] rounded-full flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'stats'
              ? 'bg-[#FCD559] border border-[#3A2318] text-[#2C1A11]'
              : 'text-[#4E3B2F] hover:bg-[#FAF1D6]'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Thành tích</span>
        </button>
      </section>

      {/* Tổng quan kiến thức từng mục + Khái niệm & Cách phân biệt */}
      {subTab === 'knowledge' && (
        <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-4 comic-card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FFEDD5] text-[#EA580C]">
                <Megaphone className="w-4 h-4 stroke-[2.3]" />
              </span>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11] bg-[#FFE89E] px-3 py-0.5 rounded-xl">
                Kiến thức chính &amp; Cách phân biệt
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsTheoryExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 h-9 px-3 rounded-full bg-[#FAF1D6] border border-[#E5D8B8] text-xs font-bold text-[#2C1A11]"
            >
              <span>{isTheoryExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
              {isTheoryExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {isTheoryExpanded && (
            <>
              {/* Quick Section Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveBlockOrder('all')}
                  className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    activeBlockOrder === 'all'
                      ? 'bg-[#3A2318] border-[#3A2318] text-white'
                      : 'bg-white border-[#E4D7B7] text-[#4E3B2F] hover:bg-[#FAF1D6]'
                  }`}
                >
                  Tất cả ({lesson.theoryBlocks.length} mục)
                </button>
                {lesson.theoryBlocks.map((b) => (
                  <button
                    key={b.order}
                    type="button"
                    onClick={() => setActiveBlockOrder(b.order)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      activeBlockOrder === b.order
                        ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                        : 'bg-white border-[#E4D7B7] text-[#2C1A11] hover:bg-[#FAF1D6]'
                    }`}
                  >
                    Mục {b.order}: {b.title}
                  </button>
                ))}
              </div>

              <div className="space-y-5">
                {visibleBlocks.map((block) => {
                  const chosenQuick = sectionCheckAnswers[block.order];
                  return (
                    <article
                      key={block.order}
                      className="rounded-2xl bg-[#FCF8EC] border border-[#EAE0C5] p-3.5 sm:p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-8 space-y-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#7C3AED] text-white text-xs font-extrabold shrink-0">
                              {block.order}
                            </span>
                            <h3 className="font-display font-extrabold text-base sm:text-lg text-[#2C1A11]">
                              {block.title}
                            </h3>
                          </div>

                          {/* Khái niệm chính */}
                          <div className="rounded-2xl bg-white border border-[#E5D8B8] p-3 text-xs sm:text-sm text-[#2C1A11] leading-relaxed">
                            {block.conceptSummary}
                          </div>

                          <ul className="space-y-1 text-xs sm:text-sm text-[#3F2E23] list-disc pl-6">
                            {block.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>

                          {block.highlightFormula && (
                            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                              <span className="text-[#4E3B2F] font-semibold">Cấu trúc:</span>
                              <span className="px-3 py-1 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] font-bold text-[#4C1D95] font-mono">
                                {block.highlightFormula}
                              </span>
                            </div>
                          )}

                          {block.exampleCode && (
                            <div className="rounded-2xl bg-[#EFEAFA] border border-[#DDD6FE] p-3">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#7C3AED] text-white text-[11px] font-bold mb-1.5">
                                Ví dụ minh họa:
                              </span>
                              <pre className="font-mono text-xs sm:text-[13px] text-[#1E1B4B] whitespace-pre-wrap leading-relaxed">
                                {block.exampleCode}
                              </pre>
                              {block.exampleNote && (
                                <p className="mt-1.5 text-xs font-bold text-[#B91C1C] underline decoration-[#FCA5A5] underline-offset-4">
                                  ↔ {block.exampleNote}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-4 flex justify-center">
                          <img
                            src={block.memeImage}
                            alt={block.title}
                            referrerPolicy="no-referrer"
                            className="w-32 sm:w-40 h-auto object-contain select-none"
                          />
                        </div>
                      </div>

                      {/* Cách phân biệt dễ nhầm lẫn */}
                      {block.distinctions && block.distinctions.length > 0 && (
                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8]">
                            <GitCompareArrows className="w-4 h-4" />
                            <span>Cách phân biệt dễ nhầm lẫn</span>
                          </div>

                          {block.distinctions.map((dist, dIdx) => (
                            <div
                              key={dIdx}
                              className="rounded-2xl bg-white border border-[#DCE5F2] p-3 space-y-2"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-2.5">
                                  <p className="text-xs font-extrabold text-[#065F46]">
                                    {dist.leftLabel}
                                  </p>
                                  <p className="mt-1 font-mono text-xs font-bold text-[#047857] bg-white/80 rounded-lg px-2 py-1 border border-[#A7F3D0]">
                                    {dist.leftExample}
                                  </p>
                                  <p className="mt-1 text-[11px] text-[#064E3B] leading-snug">
                                    {dist.leftMeaning}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-2.5">
                                  <p className="text-xs font-extrabold text-[#9F1239]">
                                    {dist.rightLabel}
                                  </p>
                                  <p className="mt-1 font-mono text-xs font-bold text-[#BE123C] bg-white/80 rounded-lg px-2 py-1 border border-[#FECDD3]">
                                    {dist.rightExample}
                                  </p>
                                  <p className="mt-1 text-[11px] text-[#881337] leading-snug">
                                    {dist.rightMeaning}
                                  </p>
                                </div>
                              </div>
                              <p className="text-[11px] font-bold text-[#92400E] bg-[#FEF3C7] rounded-xl px-3 py-1.5">
                                Mẹo ghi nhớ: {dist.keyTakeaway}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Interactive Python Variable Name Checker for Bài 17 Mục 3 */}
                      {lesson.number === 17 && block.order === 3 && (
                        <div className="rounded-2xl bg-white border border-[#DDD6FE] p-3.5 space-y-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#5B21B6]">
                            <Terminal className="w-4 h-4" />
                            <span>Thử đặt tên biến Python ngay tại đây</span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {['diem_tin', '10a', 'ho ten', 'if', '_tong1'].map((sample) => (
                              <button
                                key={sample}
                                type="button"
                                onClick={() => setVarInput(sample)}
                                className="px-2.5 py-1 rounded-lg bg-[#F3E8FF] text-[11px] font-mono font-bold text-[#5B21B6] hover:bg-[#E9D5FF]"
                              >
                                {sample}
                              </button>
                            ))}
                          </div>

                          <input
                            type="text"
                            value={varInput}
                            onChange={(e) => setVarInput(e.target.value)}
                            placeholder="Nhập thử tên biến (vd: ten_hoc_sinh)..."
                            className="w-full h-10 px-3 rounded-xl border border-[#D8B4FE] font-mono text-xs sm:text-sm text-[#2C1A11] focus:outline-2 focus:outline-[#6D28D9]"
                          />

                          <div
                            className={`rounded-xl px-3 py-2 text-xs font-semibold flex items-start gap-2 ${
                              varCheck.valid
                                ? 'bg-[#DCFCE7] text-[#14532D]'
                                : 'bg-[#FEE2E2] text-[#7F1D1D]'
                            }`}
                          >
                            {varCheck.valid ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                            )}
                            <span>{varCheck.reason}</span>
                          </div>
                        </div>
                      )}

                      {/* Mini Quick-Check inside each section */}
                      {block.quickCheck && (
                        <div className="rounded-2xl bg-white border border-[#E5D8B8] p-3 space-y-2">
                          <p className="text-[11px] font-extrabold text-[#B45309]">
                            Kiểm tra nhanh Mục {block.order}
                          </p>
                          <p className="text-xs sm:text-sm font-bold text-[#2C1A11]">
                            {block.quickCheck.prompt}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {block.quickCheck.options.map((opt, idx) => {
                              const picked = chosenQuick === idx;
                              const isRight = idx === block.quickCheck!.correctIndex;
                              let cls =
                                'bg-[#FAF5E9] border-[#E8DEC3] text-[#2C1A11] hover:bg-[#F3E9D2]';
                              if (chosenQuick !== undefined) {
                                if (isRight) cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                                else if (picked) cls = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                              }
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    setSectionCheckAnswers((prev) => ({...prev, [block.order]: idx}))
                                  }
                                  className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 ${cls}`}
                                >
                                  <span>
                                    <strong className="mr-1.5">{LETTERS[idx]}.</strong>
                                    {opt}
                                  </span>
                                  {chosenQuick !== undefined && isRight && (
                                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                                  )}
                                  {chosenQuick !== undefined && picked && !isRight && (
                                    <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {chosenQuick !== undefined && (
                            <p className="text-[11px] text-[#4E3B2F] bg-[#FEF9C3] rounded-xl px-2.5 py-1.5">
                              <strong>Giải thích: </strong>
                              {block.quickCheck.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* Làm bài tập & Bài kiểm tra thử */}
      {(subTab === 'knowledge' || subTab === 'practice') && (
        <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-4 comic-card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
                <PencilLine className="w-4 h-4 stroke-[2.3]" />
              </span>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11] bg-[#FFE89E] px-3 py-0.5 rounded-xl">
                {quizMode === 'mock_test'
                  ? `Bài kiểm tra thử Bài ${lesson.number}`
                  : 'Làm bài tập nhanh'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefreshQuestions}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#FCD559] border border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Làm mới câu hỏi</span>
              </button>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] text-xs font-bold text-[#4C1D95] hover:bg-[#DDD6FE] transition-colors"
              >
                <span>Làm lại</span>
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Mode Toggle: Instant Practice vs Full Timed Mock Test */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5EDD6] rounded-2xl">
            <button
              type="button"
              onClick={() => handleSwitchQuizMode('instant')}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                quizMode === 'instant'
                  ? 'bg-white text-[#2C1A11] shadow-xs'
                  : 'text-[#6C5749] hover:text-[#2C1A11]'
              }`}
            >
              Luyện từng câu (Xem đáp án ngay)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchQuizMode('mock_test')}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                quizMode === 'mock_test'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-[#6C5749] hover:text-[#2C1A11]'
              }`}
            >
              Bài kiểm tra thử ({lessonQuestions.length} câu · 15 phút)
            </button>
          </div>

          {quizFinished ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FAF4E1] border-2 border-[#3A2318] p-5 text-center space-y-3">
                <img
                  src={
                    correctTotal / lessonQuestions.length >= 0.8
                      ? '/assets/memes/hero_cat.png'
                      : correctTotal / lessonQuestions.length >= 0.5
                        ? '/assets/memes/tin_doge_ok.png'
                        : '/assets/memes/hero_doge.png'
                  }
                  alt="Phản ứng meme kết quả bài kiểm tra"
                  referrerPolicy="no-referrer"
                  className="w-28 h-auto mx-auto object-contain rounded-2xl"
                />
                <h3 className="font-display font-extrabold text-2xl text-[#2C1A11]">
                  {quizMode === 'mock_test'
                    ? `Kết quả Bài kiểm tra thử Bài ${lesson.number}`
                    : `Hoàn thành ${lesson.title}!`}
                </h3>
                <p className="text-sm text-[#4E3B2F] tabular-nums">
                  Đúng <strong>{correctTotal}/{lessonQuestions.length}</strong> câu · Điểm số:{' '}
                  <strong className="text-lg text-[#6D28D9]">
                    {((correctTotal / lessonQuestions.length) * 10).toFixed(1)}/10
                  </strong>{' '}
                  · Thời gian: <strong>{formatClock(900 - remainingSeconds)}</strong>
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleRefreshQuestions}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Làm mới câu hỏi khác</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="h-10 px-4 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11]"
                  >
                    Làm lại bài này
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="h-10 px-5 rounded-xl bg-[#3A2318] text-xs font-bold text-white"
                  >
                    Về danh sách bài học
                  </button>
                </div>
              </div>

              {/* Detailed review for mock test */}
              <div className="space-y-2.5">
                <h4 className="font-display font-bold text-base text-[#2C1A11]">
                  Chi tiết đáp án từng câu
                </h4>
                {lessonQuestions.map((q, idx) => {
                  const picked = answers[q.id];
                  const ok = picked === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl bg-white border border-[#E5D8B8] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#4C1D95]">
                          Câu {idx + 1}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            ok ? 'text-[#15803D]' : 'text-[#DC2626]'
                          }`}
                        >
                          {ok ? (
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
                      <p className="text-xs sm:text-sm font-bold text-[#2C1A11]">{q.prompt}</p>
                      <p className="text-xs text-[#4E3B2F]">
                        Bạn chọn:{' '}
                        <strong>
                          {picked !== undefined
                            ? `${LETTERS[picked]}. ${q.options[picked]}`
                            : 'Chưa chọn'}
                        </strong>{' '}
                        · Đáp án đúng:{' '}
                        <strong className="text-[#15803D]">
                          {LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                        </strong>
                      </p>
                      <p className="text-xs text-[#5B483C] bg-[#FAF4E1] rounded-xl p-2.5">
                        <strong>Giải thích: </strong>
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Mock Test Question Palette */}
              {quizMode === 'mock_test' && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {lessonQuestions.map((q, idx) => {
                    const current = idx === qIndex;
                    const done = answers[q.id] !== undefined;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQIndex(idx)}
                        className={`w-8 h-8 rounded-xl text-xs font-extrabold tabular-nums shrink-0 border transition-colors ${
                          current
                            ? 'bg-[#3A2318] border-[#3A2318] text-white'
                            : done
                              ? 'bg-[#FCD559] border-[#3A2318]/40 text-[#2C1A11]'
                              : 'bg-white border-[#E5D8B8] text-[#6C5749]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="hidden sm:flex sm:col-span-4 justify-center">
                  <img
                    src="/assets/memes/tin_quiz_cat.png"
                    alt="Mèo hỏi chấm suy nghĩ"
                    referrerPolicy="no-referrer"
                    className="w-40 h-auto object-contain select-none"
                  />
                </div>

                <div className="sm:col-span-8 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-extrabold tabular-nums">
                      Câu {qIndex + 1}/{lessonQuestions.length}
                      {quizMode === 'mock_test' && ` · Đã chọn ${answeredCount}/${lessonQuestions.length}`}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2C1A11] tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {formatClock(remainingSeconds)}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-extrabold text-[#2C1A11]">
                    {currentQuestion.prompt}
                  </p>

                  <div className="space-y-2">
                    {currentQuestion.options.map((opt, idx) => {
                      const isSelected = chosenOption === idx;
                      const isRight = idx === currentQuestion.correctIndex;
                      let cls = 'bg-[#FAF5E9] border-[#E8DEC3] text-[#2C1A11] hover:bg-[#F3E9D2]';

                      if (quizMode === 'instant' && isQuestionAnswered) {
                        if (isRight) cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                        else if (isSelected) cls = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                      } else if (quizMode === 'mock_test' && isSelected) {
                        cls = 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleChooseOption(idx)}
                          className={`w-full min-h-[46px] px-3.5 py-2 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-colors ${cls}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-[#8B5CF6] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                              {LETTERS[idx]}
                            </span>
                            <span className="font-mono text-xs sm:text-sm font-bold">
                              {opt}
                            </span>
                          </div>
                          {quizMode === 'instant' && isQuestionAnswered && isRight && (
                            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                          )}
                          {quizMode === 'instant' &&
                            isQuestionAnswered &&
                            isSelected &&
                            !isRight && <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant feedback bar */}
                  {quizMode === 'instant' && isQuestionAnswered && (
                    <div
                      className={`rounded-2xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isCurrentCorrect
                          ? 'bg-[#DCFCE7] border-[#86EFAC]'
                          : 'bg-[#FEE2E2] border-[#FCA5A5]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {isCurrentCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-display font-extrabold text-sm sm:text-base text-[#2C1A11]">
                            {isCurrentCorrect ? 'Chính xác!' : 'Chưa đúng rồi!'}
                          </p>
                          <p className="text-xs text-[#3F2E23]">{currentQuestion.explanation}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextOrFinish}
                        className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] whitespace-nowrap shrink-0"
                      >
                        <span>
                          {qIndex < lessonQuestions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Mock test navigation + submit */}
                  {quizMode === 'mock_test' && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE6CE]">
                      <button
                        type="button"
                        disabled={qIndex === 0}
                        onClick={() => setQIndex((prev) => Math.max(0, prev - 1))}
                        className="h-10 px-3.5 rounded-xl border border-[#E5D8B8] bg-white text-xs font-bold text-[#2C1A11] disabled:opacity-40"
                      >
                        Câu trước
                      </button>

                      <div className="flex items-center gap-2">
                        {qIndex < lessonQuestions.length - 1 && (
                          <button
                            type="button"
                            onClick={() => setQIndex((prev) => prev + 1)}
                            className="h-10 px-4 rounded-xl bg-[#3A2318] text-xs font-bold text-white"
                          >
                            Câu tiếp theo
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => submitQuiz('mock_test')}
                          className="h-10 px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C]"
                        >
                          Nộp bài kiểm tra
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Thành tích Tab */}
      {subTab === 'stats' && (
        <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 space-y-4 comic-card-shadow">
          <h2 className="font-display font-extrabold text-lg text-[#2C1A11]">
            Thành tích Tin học 10 (Tới Bài 17)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TIN10_LESSONS.map((l) => {
              const done = studyState.completedTinLessonIds.includes(l.id);
              const isCurrent = l.id === lesson.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLesson(l)}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#FEF3C7] border-[#3A2318]'
                      : 'bg-[#FAF4E6] border-[#EAE0C5] hover:bg-[#F5EBD2]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={l.iconImage}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-10 h-7 object-contain shrink-0"
                    />
                    <span className="font-bold text-xs sm:text-sm text-[#2C1A11] truncate">
                      {l.title}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      done ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-white text-[#6C5749]'
                    }`}
                  >
                    {done ? 'Đã xong' : 'Chưa xong'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
