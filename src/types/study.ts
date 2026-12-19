export type SubjectId = 'toan' | 'ly' | 'hoa' | 'sinh' | 'tin';

export type NavTab = 'home' | 'exams' | 'achievements' | 'profile';

export type PracticeMode = 'topic' | 'mock' | 'formulas';

export interface FormulaNote {
  id: string;
  title: string;
  expression: string;
  tip: string;
}

export interface StudyTopic {
  id: string;
  subjectId: SubjectId;
  title: string;
  summary: string;
  difficulty: 'Cơ bản' | 'Nâng cao' | 'Chuyên sâu';
  formulas: FormulaNote[];
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  memeHint: string;
}

export interface TrueFalseStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  subjectId: SubjectId;
  prompt: string;
  statements: TrueFalseStatement[];
}

export interface ShortAnswerQuestion {
  id: string;
  subjectId: SubjectId;
  prompt: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  unit?: string;
  explanation: string;
}

export interface RealExamPaper {
  examCode: string;
  title: string;
  subjectId: SubjectId | 'mixed';
  durationSeconds: number;
  part1: Question[];
  part2: TrueFalseQuestion[];
  part3: ShortAnswerQuestion[];
}

export interface SubjectConfig {
  id: SubjectId;
  shortName: string;
  fullName: string;
  tagline: string;
  image: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  accentText: string;
  memeCaption: string;
}

export interface ExamAttempt {
  id: string;
  title: string;
  mode: 'topic' | 'mock';
  subjectId: SubjectId | 'mixed';
  score: number;
  correctCount: number;
  totalCount: number;
  durationSeconds: number;
  completedAt: string;
}

export interface MemeQuote {
  id: string;
  text: string;
  highlight: string;
  subnote: string;
}

export interface MathSection {
  id: string;
  order: number;
  title: string;
  memeImage: string;
  theory: string[];
  exampleTitle: string;
  exampleBody: string;
  quickQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface MathExercise {
  id: string;
  label: string;
  prompt: string;
  hint: string;
  options: string[];
  correctIndex: number;
  solution: string;
}

export interface MathLesson {
  id: string;
  number: number;
  title: string;
  chapterId: string;
  chapterTitle: string;
  volume: 1 | 2;
  sections: MathSection[];
  exercises: MathExercise[];
}

export interface MathChapter {
  id: string;
  roman: string;
  title: string;
  volume: 1 | 2;
  lessons: MathLesson[];
  chapterQuizTitle: string;
}

export interface TinDistinctionItem {
  leftLabel: string;
  leftExample: string;
  leftMeaning: string;
  rightLabel: string;
  rightExample: string;
  rightMeaning: string;
  keyTakeaway: string;
}

export interface TinTheoryBlock {
  order: number;
  title: string;
  conceptSummary: string;
  bullets: string[];
  exampleCode?: string;
  exampleNote?: string;
  highlightFormula?: string;
  distinctions?: TinDistinctionItem[];
  quickCheck?: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  memeImage: string;
  memeCaption?: string;
}

export interface TinLesson {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  iconImage: string;
  theoryBlocks: TinTheoryBlock[];
  questions: Question[];
}

export type HoaChapterId = 'modau' | 'ch1' | 'ch2' | 'ch3';

export type HoaVisualType =
  | 'atomic_ratio'
  | 'neon_ms'
  | 'orbital_p4'
  | 'bohr_n7'
  | 'element_p15'
  | 'octet_missing'
  | 'bohr_k19'
  | 'cl2_electron'
  | 'lewis_choice'
  | 'sigma_overlap'
  | 'nacl_model'
  | 'na_to_na_plus'
  | 'ao_overlap_set';

export interface HoaMcqQuestion extends Question {
  chapter: HoaChapterId;
  sourceRef: string;
  knowledge: string;
  cheatTip: string;
  visualType?: HoaVisualType;
}

export interface HoaTrueFalseStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  explanation: string;
  cheatTip: string;
}

export interface HoaTrueFalseQuestion {
  id: string;
  chapter: HoaChapterId;
  sourceRef: string;
  prompt: string;
  knowledge: string;
  cheatTip: string;
  statements: HoaTrueFalseStatement[];
  visualType?: HoaVisualType;
}

export interface HoaShortAnswerQuestion {
  id: string;
  chapter: HoaChapterId;
  sourceRef: string;
  prompt: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  unit?: string;
  explanation: string;
  knowledge: string;
  cheatTip: string;
  electronegativityTable?: {headers: string[]; values: string[]};
}

export interface HoaEssayRubricItem {
  id: string;
  label: string;
  points: number;
  keywords: string[];
  sampleAnswer: string;
}

export interface HoaEssayQuestion {
  id: string;
  chapter: HoaChapterId;
  sourceRef: string;
  prompt: string;
  maxPoints: number;
  rubric: HoaEssayRubricItem[];
  fullSolution: string;
  knowledge: string;
  cheatTip: string;
}

export type HoaExamMode = 'ck1_4part' | 'mcq_15' | 'thpt_28_3part';

export interface HoaExamPaper {
  examCode: string;
  mode?: HoaExamMode;
  title: string;
  subtitle: string;
  durationSeconds: number;
  part1: HoaMcqQuestion[];
  part2: HoaTrueFalseQuestion[];
  part3: HoaShortAnswerQuestion[];
  part4: HoaEssayQuestion[];
  part1PointsPerQuestion?: number;
  part3PointsPerQuestion?: number;
}

export interface HoaCheatCard {
  id: string;
  chapter: HoaChapterId;
  title: string;
  coreRule: string;
  formula?: string;
  mnemonic: string;
  quickTrap: string;
}

export interface UserStudyState {
  nickname: string;
  targetTrack: string;
  dailyGoal: number;
  activeSubjects: SubjectId[];
  streakDays: number;
  completedExamsCount: number;
  averageScore: number;
  showMemeReactions: boolean;
  attempts: ExamAttempt[];
  masteredTopicIds: string[];
  completedMathSectionIds: string[];
  completedMathExerciseIds: string[];
  completedMathChapterQuizIds: string[];
  completedTinLessonIds: string[];
  lastTinMockScore: number;
  lastHoaMockScore?: number;
  completedHoaExamsCount?: number;
}
