/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useEffect, useState} from 'react';
import {BookOpen, Home, Moon, Star, Sun, User} from 'lucide-react';
import {AchievementsView} from './components/AchievementsView';
import {ExamsHubView} from './components/ExamsHubView';
import {useTheme} from './context/ThemeContext';
import {Hoa10ExamRoom} from './components/Hoa10ExamRoom';
import {Hoa10Overview} from './components/Hoa10Overview';
import {HomeView} from './components/HomeView';
import {Math10Overview} from './components/Math10Overview';
import {MathLessonDetail} from './components/MathLessonDetail';
import {ProfileView} from './components/ProfileView';
import {QuizSession} from './components/QuizSession';
import {RealMockExam} from './components/RealMockExam';
import {SubjectComboModal} from './components/SubjectComboModal';
import {Tin10LessonDetail} from './components/Tin10LessonDetail';
import {Tin10Overview} from './components/Tin10Overview';
import {generateHoa10ExamByMode} from './data/hoa10Generator';
import {ALL_MATH10_LESSONS, buildChapterQuizQuestions, MATH10_CHAPTERS} from './data/math10Data';
import {
  generateFreshTopicQuestions,
  generateRealMockExam,
  shuffleArray,
} from './data/questionGenerator';
import {DEFAULT_STUDY_STATE} from './data/studyData';
import {TIN10_LESSONS} from './data/tin10Data';
import {
  ExamAttempt,
  HoaChapterId,
  HoaExamMode,
  HoaExamPaper,
  MathChapter,
  MathLesson,
  NavTab,
  PracticeMode,
  Question,
  RealExamPaper,
  SubjectId,
  TinLesson,
  UserStudyState,
} from './types/study';

const STORAGE_KEY = 'chuyen10_meme_study_v1';

interface ActiveQuizConfig {
  title: string;
  mode: 'topic' | 'mock';
  subjectId: SubjectId | 'mixed';
  topicId?: string;
  mathChapterId?: string;
  isTinMock?: boolean;
  questions: Question[];
  timeLimitSeconds?: number;
  refreshGenerator?: () => Question[];
}

function loadInitialState(): UserStudyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDY_STATE;
    const parsed = JSON.parse(raw) as Partial<UserStudyState>;
    return {
      ...DEFAULT_STUDY_STATE,
      ...parsed,
      activeSubjects:
        Array.isArray(parsed.activeSubjects) && parsed.activeSubjects.length > 0
          ? parsed.activeSubjects
          : DEFAULT_STUDY_STATE.activeSubjects,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : DEFAULT_STUDY_STATE.attempts,
      masteredTopicIds: Array.isArray(parsed.masteredTopicIds)
        ? parsed.masteredTopicIds
        : DEFAULT_STUDY_STATE.masteredTopicIds,
      completedMathSectionIds: Array.isArray(parsed.completedMathSectionIds)
        ? parsed.completedMathSectionIds
        : [],
      completedMathExerciseIds: Array.isArray(parsed.completedMathExerciseIds)
        ? parsed.completedMathExerciseIds
        : [],
      completedMathChapterQuizIds: Array.isArray(parsed.completedMathChapterQuizIds)
        ? parsed.completedMathChapterQuizIds
        : [],
      completedTinLessonIds: Array.isArray(parsed.completedTinLessonIds)
        ? parsed.completedTinLessonIds
        : DEFAULT_STUDY_STATE.completedTinLessonIds,
      lastTinMockScore:
        typeof parsed.lastTinMockScore === 'number'
          ? parsed.lastTinMockScore
          : DEFAULT_STUDY_STATE.lastTinMockScore,
      lastHoaMockScore:
        typeof parsed.lastHoaMockScore === 'number' ? parsed.lastHoaMockScore : 0,
      completedHoaExamsCount:
        typeof parsed.completedHoaExamsCount === 'number' ? parsed.completedHoaExamsCount : 0,
    };
  } catch {
    return DEFAULT_STUDY_STATE;
  }
}

export default function App() {
  const {isDark, toggleTheme} = useTheme();
  const [studyState, setStudyState] = useState<UserStudyState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [examSubjectFilter, setExamSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [examModeFilter, setExamModeFilter] = useState<PracticeMode>('topic');
  const [isComboModalOpen, setIsComboModalOpen] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [activeRealExam, setActiveRealExam] = useState<RealExamPaper | null>(null);

  // Dedicated Toán 10 route state
  const [inMath10Hub, setInMath10Hub] = useState(false);
  const [activeMathLessonId, setActiveMathLessonId] = useState<string | null>(null);

  // Dedicated Tin học 10 route state (scoped up to Bài 17)
  const [inTin10Hub, setInTin10Hub] = useState(false);
  const [activeTinLessonId, setActiveTinLessonId] = useState<string | null>(null);
  const [tinInitialTab, setTinInitialTab] = useState<'knowledge' | 'practice'>('knowledge');

  // Dedicated Hóa học 10 route state (CK1 4-part / 15-MCQ / 28-question 3-part)
  const [inHoa10Hub, setInHoa10Hub] = useState(false);
  const [activeHoaExam, setActiveHoaExam] = useState<HoaExamPaper | null>(null);
  const [activeHoaScope, setActiveHoaScope] = useState<HoaChapterId | 'all'>('all');
  const [activeHoaMode, setActiveHoaMode] = useState<HoaExamMode>('ck1_4part');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(studyState));
    } catch {
      // Ignore storage quota issues
    }
  }, [studyState]);

  const handleToggleSubject = (subjectId: SubjectId) => {
    setStudyState((prev) => {
      const exists = prev.activeSubjects.includes(subjectId);
      if (exists && prev.activeSubjects.length === 1) return prev;
      const nextSubjects = exists
        ? prev.activeSubjects.filter((id) => id !== subjectId)
        : [...prev.activeSubjects, subjectId];
      return {...prev, activeSubjects: nextSubjects};
    });
  };

  const handleSelectSubjectFromHome = (subjectId: SubjectId) => {
    if (subjectId === 'toan') {
      setInMath10Hub(true);
      setActiveMathLessonId(null);
      setInTin10Hub(false);
      setActiveTinLessonId(null);
      setInHoa10Hub(false);
      setActiveHoaExam(null);
      return;
    }
    if (subjectId === 'tin') {
      setInTin10Hub(true);
      setActiveTinLessonId(null);
      setInMath10Hub(false);
      setActiveMathLessonId(null);
      setInHoa10Hub(false);
      setActiveHoaExam(null);
      return;
    }
    if (subjectId === 'hoa') {
      setInHoa10Hub(true);
      setActiveHoaExam(null);
      setInMath10Hub(false);
      setActiveMathLessonId(null);
      setInTin10Hub(false);
      setActiveTinLessonId(null);
      return;
    }
    setInMath10Hub(false);
    setActiveMathLessonId(null);
    setInTin10Hub(false);
    setActiveTinLessonId(null);
    setInHoa10Hub(false);
    setActiveHoaExam(null);
    setExamSubjectFilter(subjectId);
    setExamModeFilter('topic');
    setActiveTab('exams');
  };

  const handleStartQuickStudy = () => {
    const buildQuickSet = () => {
      const generated = generateFreshTopicQuestions('mixed', undefined, 18);
      const filtered = generated.filter((q) => studyState.activeSubjects.includes(q.subjectId));
      return (filtered.length >= 8 ? filtered : generated).slice(0, 10);
    };
    const questions = buildQuickSet();
    setActiveQuiz({
      title: 'Ôn tập nhanh Tổ hợp môn Chuyên 10',
      mode: 'topic',
      subjectId: questions.length === 1 ? questions[0].subjectId : 'mixed',
      questions,
      refreshGenerator: buildQuickSet,
    });
  };

  const handleOpenExamMode = (mode: PracticeMode, subjectId?: SubjectId | 'mixed') => {
    setInMath10Hub(false);
    setActiveMathLessonId(null);
    setInTin10Hub(false);
    setActiveTinLessonId(null);
    setInHoa10Hub(false);
    setActiveHoaExam(null);
    if (subjectId && subjectId !== 'mixed') {
      setExamSubjectFilter(subjectId);
    } else {
      setExamSubjectFilter('all');
    }
    setExamModeFilter(mode);
    setActiveTab('exams');
  };

  const handleCompleteQuiz = (attempt: ExamAttempt, topicId?: string) => {
    const mathChapterId = activeQuiz?.mathChapterId;
    const isTinMock = activeQuiz?.isTinMock;
    setStudyState((prev) => {
      const nextCount = prev.completedExamsCount + 1;
      const nextAverage = Number(
        ((prev.averageScore * prev.completedExamsCount + attempt.score) / nextCount).toFixed(1),
      );
      const nextMastered =
        topicId && attempt.score >= 7.5 && !prev.masteredTopicIds.includes(topicId)
          ? [...prev.masteredTopicIds, topicId]
          : prev.masteredTopicIds;
      const nextMathQuizzes =
        mathChapterId && !prev.completedMathChapterQuizIds.includes(mathChapterId)
          ? [...prev.completedMathChapterQuizIds, mathChapterId]
          : prev.completedMathChapterQuizIds;

      return {
        ...prev,
        completedExamsCount: nextCount,
        averageScore: nextAverage,
        masteredTopicIds: nextMastered,
        completedMathChapterQuizIds: nextMathQuizzes,
        lastTinMockScore: isTinMock ? attempt.score : prev.lastTinMockScore,
        attempts: [attempt, ...prev.attempts].slice(0, 20),
      };
    });
  };

  const handleCompleteMathSection = (sectionId: string) => {
    setStudyState((prev) => {
      if (prev.completedMathSectionIds.includes(sectionId)) return prev;
      return {
        ...prev,
        completedMathSectionIds: [...prev.completedMathSectionIds, sectionId],
      };
    });
  };

  const handleCompleteMathExercise = (exerciseId: string) => {
    setStudyState((prev) => {
      if (prev.completedMathExerciseIds.includes(exerciseId)) return prev;
      return {
        ...prev,
        completedMathExerciseIds: [...prev.completedMathExerciseIds, exerciseId],
      };
    });
  };

  const handleStartMathChapterQuiz = (chapter: MathChapter) => {
    const buildQuestions = () => {
      const chapterBase = buildChapterQuizQuestions(chapter);
      const extraToan = generateFreshTopicQuestions('toan', undefined, 6);
      return [...shuffleArray(chapterBase), ...extraToan].slice(0, 10);
    };
    setActiveQuiz({
      title: `${chapter.chapterQuizTitle} — Toán 10`,
      mode: 'topic',
      subjectId: 'toan',
      mathChapterId: chapter.id,
      questions: buildQuestions(),
      refreshGenerator: buildQuestions,
    });
  };

  const handleStartFreshMathPractice = (lesson: MathLesson) => {
    const buildQuestions = () => generateFreshTopicQuestions('toan', undefined, 10);
    setActiveQuiz({
      title: `Luyện tập thêm: ${lesson.title}`,
      mode: 'topic',
      subjectId: 'toan',
      questions: buildQuestions(),
      refreshGenerator: buildQuestions,
    });
  };

  const handleCompleteTinLesson = (lessonId: string, score: number, attempt?: ExamAttempt) => {
    setStudyState((prev) => {
      const nextCompleted = prev.completedTinLessonIds.includes(lessonId)
        ? prev.completedTinLessonIds
        : [...prev.completedTinLessonIds, lessonId];
      if (!attempt) {
        return {
          ...prev,
          completedTinLessonIds: nextCompleted,
          lastTinMockScore: score,
        };
      }
      const nextCount = prev.completedExamsCount + 1;
      const nextAverage = Number(
        ((prev.averageScore * prev.completedExamsCount + attempt.score) / nextCount).toFixed(1),
      );
      return {
        ...prev,
        completedTinLessonIds: nextCompleted,
        lastTinMockScore: score,
        completedExamsCount: nextCount,
        averageScore: nextAverage,
        attempts: [attempt, ...prev.attempts].slice(0, 20),
      };
    });
  };

  const handleStartRealMockExam = (subjectId: SubjectId | 'mixed') => {
    setActiveQuiz(null);
    setActiveHoaExam(null);
    setActiveRealExam(generateRealMockExam(subjectId));
  };

  const handleCompleteRealMockExam = (attempt: ExamAttempt) => {
    setStudyState((prev) => {
      const nextCount = prev.completedExamsCount + 1;
      const nextAverage = Number(
        ((prev.averageScore * prev.completedExamsCount + attempt.score) / nextCount).toFixed(1),
      );
      return {
        ...prev,
        completedExamsCount: nextCount,
        averageScore: nextAverage,
        lastTinMockScore: attempt.subjectId === 'tin' ? attempt.score : prev.lastTinMockScore,
        attempts: [attempt, ...prev.attempts].slice(0, 20),
      };
    });
  };

  const handleStartHoaExam = (scope: HoaChapterId | 'all', mode: HoaExamMode = 'ck1_4part') => {
    setActiveQuiz(null);
    setActiveRealExam(null);
    setActiveHoaScope(scope);
    setActiveHoaMode(mode);
    setInHoa10Hub(true);
    setActiveHoaExam(generateHoa10ExamByMode(mode, scope));
  };

  const handleCompleteHoaExam = (attempt: ExamAttempt) => {
    setStudyState((prev) => {
      const nextCount = prev.completedExamsCount + 1;
      const nextAverage = Number(
        ((prev.averageScore * prev.completedExamsCount + attempt.score) / nextCount).toFixed(1),
      );
      return {
        ...prev,
        completedExamsCount: nextCount,
        completedHoaExamsCount: (prev.completedHoaExamsCount ?? 0) + 1,
        averageScore: nextAverage,
        lastHoaMockScore: attempt.score,
        attempts: [attempt, ...prev.attempts].slice(0, 20),
      };
    });
  };

  const handleStartTinMockExam = () => {
    handleStartRealMockExam('tin');
  };

  const handleUpdateProfile = (patch: Partial<UserStudyState>) => {
    setStudyState((prev) => ({...prev, ...patch}));
  };

  const handleResetProgress = () => {
    setStudyState(DEFAULT_STUDY_STATE);
  };

  const navItems: {id: NavTab; label: string; icon: React.FC<{className?: string}>}[] = [
    {id: 'home', label: 'Trang chủ', icon: Home},
    {id: 'exams', label: 'Đề thi', icon: BookOpen},
    {id: 'achievements', label: 'Thành tích', icon: Star},
    {id: 'profile', label: 'Cá nhân', icon: User},
  ];

  const handleNavClick = (tab: NavTab) => {
    setActiveQuiz(null);
    setActiveRealExam(null);
    setActiveHoaExam(null);
    setInMath10Hub(false);
    setActiveMathLessonId(null);
    setInTin10Hub(false);
    setActiveTinLessonId(null);
    setInHoa10Hub(false);
    setActiveTab(tab);
  };

  const activeMathLesson: MathLesson | undefined = activeMathLessonId
    ? ALL_MATH10_LESSONS.find((l) => l.id === activeMathLessonId)
    : undefined;

  const activeMathChapterRoman = activeMathLesson
    ? (MATH10_CHAPTERS.find((c) => c.id === activeMathLesson.chapterId)?.roman ?? 'I')
    : 'I';

  const activeTinLesson: TinLesson | undefined = activeTinLessonId
    ? TIN10_LESSONS.find((l) => l.id === activeTinLessonId)
    : undefined;

  const inSubjectSubHub = inMath10Hub || inTin10Hub || inHoa10Hub;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF5E4] text-[#2C1A11]">
      {/* Desktop Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="hidden md:block sticky top-0 z-30 bg-[#FFFDF7]/90 backdrop-blur-md border-b border-[#E8DEC3]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-display font-extrabold text-xl tracking-tight text-[#2C1A11] whitespace-nowrap shrink-0"
          >
            Ôn Tập Chuyên 10
          </button>

          <nav className="flex items-center gap-6 text-sm font-semibold text-[#6C5749]">
            {navItems.map((item) => {
              const active =
                !activeQuiz &&
                !activeRealExam &&
                !activeHoaExam &&
                !inSubjectSubHub &&
                activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#2C1A11] border-[#3A2318] font-bold'
                      : 'border-transparent hover:text-[#2C1A11]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-[#FAF1D6] border border-[#DECFA9] text-xs font-bold text-[#2C1A11] hover:bg-[#F5E4B2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FCD559]" /> : <Moon className="w-4 h-4" />}
              <span>{isDark ? 'Sáng' : 'Tối'}</span>
            </button>
            <button
              type="button"
              onClick={handleStartQuickStudy}
              className="px-4 py-2 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap shrink-0"
            >
              Vào ôn ngay
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slim Top Header with Instant Dark Mode Toggle */}
      <header className="md:hidden sticky top-0 z-30 bg-[#FFFDF7]/95 backdrop-blur-md border-b border-[#E8DEC3]">
        <div className="max-w-md mx-auto px-3 h-12 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-display font-extrabold text-base tracking-tight text-[#2C1A11] whitespace-nowrap shrink-0"
          >
            Ôn Tập Chuyên 10
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#FAF1D6] border border-[#DECFA9] text-xs font-bold text-[#2C1A11] whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#FCD559]" /> : <Moon className="w-4 h-4" />}
            <span>{isDark ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-24 md:pb-10">
        {activeHoaExam ? (
          <Hoa10ExamRoom
            paper={activeHoaExam}
            candidateName={studyState.nickname || 'Học sinh Chuyên 10'}
            showMemeReactions={studyState.showMemeReactions}
            onRequestNewPaper={() =>
              setActiveHoaExam(generateHoa10ExamByMode(activeHoaMode, activeHoaScope))
            }
            onExit={() => setActiveHoaExam(null)}
            onComplete={handleCompleteHoaExam}
          />
        ) : activeRealExam ? (
          <RealMockExam
            paper={activeRealExam}
            candidateName={studyState.nickname || 'Học sinh Chuyên 10'}
            showMemeReactions={studyState.showMemeReactions}
            onRequestNewPaper={() =>
              setActiveRealExam((prev) => generateRealMockExam(prev?.subjectId ?? 'mixed'))
            }
            onExit={() => setActiveRealExam(null)}
            onComplete={handleCompleteRealMockExam}
          />
        ) : activeQuiz ? (
          <QuizSession
            title={activeQuiz.title}
            mode={activeQuiz.mode}
            subjectId={activeQuiz.subjectId}
            topicId={activeQuiz.topicId}
            questions={activeQuiz.questions}
            timeLimitSeconds={activeQuiz.timeLimitSeconds}
            showMemeReactions={studyState.showMemeReactions}
            onRefreshQuestions={() =>
              setActiveQuiz((prev) => {
                if (!prev) return prev;
                const nextQuestions = prev.refreshGenerator
                  ? prev.refreshGenerator()
                  : generateFreshTopicQuestions(prev.subjectId, prev.topicId, prev.questions.length);
                return {...prev, questions: nextQuestions};
              })
            }
            onExit={() => setActiveQuiz(null)}
            onComplete={handleCompleteQuiz}
          />
        ) : inMath10Hub ? (
          activeMathLesson ? (
            <MathLessonDetail
              lesson={activeMathLesson}
              chapterRoman={activeMathChapterRoman}
              studyState={studyState}
              onBack={() => setActiveMathLessonId(null)}
              onCompleteSection={handleCompleteMathSection}
              onCompleteExercise={handleCompleteMathExercise}
              onStartFreshMathPractice={handleStartFreshMathPractice}
            />
          ) : (
            <Math10Overview
              studyState={studyState}
              onBack={() => setInMath10Hub(false)}
              onSelectLesson={(lesson) => setActiveMathLessonId(lesson.id)}
              onStartChapterQuiz={handleStartMathChapterQuiz}
              onStartMathMockExam={() => handleStartRealMockExam('toan')}
            />
          )
        ) : inTin10Hub ? (
          activeTinLesson ? (
            <Tin10LessonDetail
              lesson={activeTinLesson}
              initialTab={tinInitialTab}
              studyState={studyState}
              onBack={() => setActiveTinLessonId(null)}
              onSelectLesson={(l) => {
                setActiveTinLessonId(l.id);
                setTinInitialTab('knowledge');
              }}
              onCompleteLesson={handleCompleteTinLesson}
            />
          ) : (
            <Tin10Overview
              studyState={studyState}
              onBack={() => setInTin10Hub(false)}
              onSelectLesson={(lesson, initialTab = 'knowledge') => {
                setTinInitialTab(initialTab);
                setActiveTinLessonId(lesson.id);
              }}
              onStartTinMockExam={handleStartTinMockExam}
            />
          )
        ) : inHoa10Hub ? (
          <Hoa10Overview
            studyState={studyState}
            onBack={() => setInHoa10Hub(false)}
            onStartHoaExam={handleStartHoaExam}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                studyState={studyState}
                onSelectSubject={handleSelectSubjectFromHome}
                onStartQuickStudy={handleStartQuickStudy}
                onOpenExamMode={handleOpenExamMode}
                onNavigateTab={handleNavClick}
                onOpenComboEditor={() => setIsComboModalOpen(true)}
              />
            )}

            {activeTab === 'exams' && (
              <ExamsHubView
                selectedSubject={examSubjectFilter}
                selectedMode={examModeFilter}
                masteredTopicIds={studyState.masteredTopicIds}
                onChangeSubject={setExamSubjectFilter}
                onChangeMode={setExamModeFilter}
                onOpenMath10={() => {
                  setInMath10Hub(true);
                  setActiveMathLessonId(null);
                }}
                onOpenTin10={() => {
                  setInTin10Hub(true);
                  setActiveTinLessonId(null);
                }}
                onOpenHoa10={() => {
                  setInHoa10Hub(true);
                  setActiveHoaExam(null);
                }}
                onStartRealMockExam={handleStartRealMockExam}
                onStartQuiz={(config) =>
                  setActiveQuiz({
                    ...config,
                    refreshGenerator: () =>
                      generateFreshTopicQuestions(
                        config.subjectId,
                        config.topicId,
                        config.questions.length,
                      ),
                  })
                }
              />
            )}

            {activeTab === 'achievements' && (
              <AchievementsView
                studyState={studyState}
                onPracticeSubject={(subId) => {
                  if (subId === 'toan') {
                    setInMath10Hub(true);
                    setActiveMathLessonId(null);
                    return;
                  }
                  if (subId === 'tin') {
                    setInTin10Hub(true);
                    setActiveTinLessonId(null);
                    return;
                  }
                  if (subId === 'hoa') {
                    setInHoa10Hub(true);
                    setActiveHoaExam(null);
                    return;
                  }
                  setExamSubjectFilter(subId);
                  setExamModeFilter('topic');
                  setActiveTab('exams');
                }}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                studyState={studyState}
                onUpdateProfile={handleUpdateProfile}
                onToggleSubject={handleToggleSubject}
                onResetProgress={handleResetProgress}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (4 Tabs matching screenshot, <= 15% mobile height) */}
      <nav
        aria-label="Điều hướng chính"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF8]/95 backdrop-blur-md border-t border-[#E6DAC0] shadow-[0_-4px_16px_rgba(60,40,20,0.06)]"
      >
        <div className="grid grid-cols-4 items-center h-16 max-w-md mx-auto px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              !activeQuiz &&
              !activeRealExam &&
              !activeHoaExam &&
              (inSubjectSubHub ? item.id === 'home' : activeTab === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="flex flex-col items-center justify-center min-h-[44px] py-1 focus-visible:outline-2 focus-visible:outline-[#2C1A11]"
              >
                <span
                  className={`flex items-center justify-center w-9 h-8 rounded-2xl transition-colors ${
                    active ? 'bg-[#FDE28A] text-[#2C1A11]' : 'text-[#5B483C]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                </span>
                <span
                  className={`text-[11px] leading-none mt-1 whitespace-nowrap ${
                    active ? 'font-extrabold text-[#9A5B04]' : 'font-semibold text-[#5B483C]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subject Combo Editor Modal */}
      <SubjectComboModal
        isOpen={isComboModalOpen}
        activeSubjects={studyState.activeSubjects}
        onToggleSubject={handleToggleSubject}
        onClose={() => setIsComboModalOpen(false)}
      />
    </div>
  );
}
