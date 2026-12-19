import {
  HoaChapterId,
  HoaEssayQuestion,
  HoaExamMode,
  HoaExamPaper,
  HoaMcqQuestion,
  HoaShortAnswerQuestion,
  HoaTrueFalseQuestion,
} from '../types/study';
import {
  HOA10_ESSAY_BANK,
  HOA10_MCQ_BANK,
  HOA10_SA_BANK,
  HOA10_TF_BANK,
} from './hoa10Data';
import {shuffleArray} from './questionGenerator';

const HISTORY_STORAGE_KEY = 'hoa10_ck1_used_history_v2';

const LABELED_VISUAL_TYPES = new Set([
  'orbital_p4',
  'octet_missing',
  'cl2_electron',
  'lewis_choice',
  'sigma_overlap',
]);

interface UsedHistory {
  mcq: string[];
  tf: string[];
  sa: string[];
  essay: string[];
  mcq15: string[];
  thpt28Mcq: string[];
  thpt28Tf: string[];
  thpt28Sa: string[];
  codes: string[];
  signatures: string[];
}

function emptyHistory(): UsedHistory {
  return {
    mcq: [],
    tf: [],
    sa: [],
    essay: [],
    mcq15: [],
    thpt28Mcq: [],
    thpt28Tf: [],
    thpt28Sa: [],
    codes: [],
    signatures: [],
  };
}

function loadHistory(): UsedHistory {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return emptyHistory();
    const parsed = JSON.parse(raw) as Partial<UsedHistory>;
    return {
      mcq: Array.isArray(parsed.mcq) ? parsed.mcq : [],
      tf: Array.isArray(parsed.tf) ? parsed.tf : [],
      sa: Array.isArray(parsed.sa) ? parsed.sa : [],
      essay: Array.isArray(parsed.essay) ? parsed.essay : [],
      mcq15: Array.isArray(parsed.mcq15) ? parsed.mcq15 : [],
      thpt28Mcq: Array.isArray(parsed.thpt28Mcq) ? parsed.thpt28Mcq : [],
      thpt28Tf: Array.isArray(parsed.thpt28Tf) ? parsed.thpt28Tf : [],
      thpt28Sa: Array.isArray(parsed.thpt28Sa) ? parsed.thpt28Sa : [],
      codes: Array.isArray(parsed.codes) ? parsed.codes : [],
      signatures: Array.isArray(parsed.signatures) ? parsed.signatures : [],
    };
  } catch {
    return emptyHistory();
  }
}

function saveHistory(history: UsedHistory) {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota issues
  }
}

function pickNonRepeating<T extends {id: string}>(
  pool: T[],
  count: number,
  usedIds: string[],
): {picked: T[]; nextUsed: string[]} {
  const unused = pool.filter((item) => !usedIds.includes(item.id));
  let chosen: T[] = [];
  let updatedUsed = [...usedIds];

  if (unused.length >= count) {
    chosen = shuffleArray(unused).slice(0, count);
    updatedUsed = [...updatedUsed, ...chosen.map((c) => c.id)];
  } else {
    // Take all remaining unused first, then reset cycle and fill from remaining pool (avoiding immediate duplicates)
    const remainingFromUnused = shuffleArray(unused);
    const chosenIds = new Set(remainingFromUnused.map((x) => x.id));
    const refillPool = shuffleArray(pool.filter((item) => !chosenIds.has(item.id)));
    const refill = refillPool.slice(0, Math.max(0, count - remainingFromUnused.length));
    chosen = [...remainingFromUnused, ...refill];
    updatedUsed = refill.map((c) => c.id);
  }

  return {picked: chosen, nextUsed: updatedUsed};
}

function shuffleMcqOptions(q: HoaMcqQuestion, uid: string): HoaMcqQuestion {
  // Preserve A/B/C/D order for diagram-labeled options so SVG labels always align accurately
  if (q.visualType && LABELED_VISUAL_TYPES.has(q.visualType)) {
    return {
      ...q,
      id: `${q.id}-${uid}`,
    };
  }
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const mixed = shuffleArray(indexed);
  return {
    ...q,
    id: `${q.id}-${uid}`,
    options: mixed.map((x) => x.text),
    correctIndex: mixed.findIndex((x) => x.isCorrect),
  };
}

function generateUniqueExamCode(usedCodes: string[]): {code: string; nextCodes: string[]} {
  let code = String(Math.floor(101 + Math.random() * 899));
  let tries = 0;
  while (usedCodes.includes(code) && tries < 40) {
    code = String(Math.floor(101 + Math.random() * 899));
    tries += 1;
  }
  return {
    code,
    nextCodes: [code, ...usedCodes].slice(0, 60),
  };
}

function buildSignature(
  mode: HoaExamMode,
  p1: {id: string}[],
  p2: {id: string}[] = [],
  p3: {id: string}[] = [],
  p4: {id: string}[] = [],
): string {
  const s1 = p1.map((x) => x.id).sort().join(',');
  const s2 = p2.map((x) => x.id).sort().join(',');
  const s3 = p3.map((x) => x.id).sort().join(',');
  const s4 = p4.map((x) => x.id).sort().join(',');
  return `${mode}|${s1}|${s2}|${s3}|${s4}`;
}

function scopeLabel(chapterScope: HoaChapterId | 'all'): string {
  if (chapterScope === 'ch1') return 'Trọng tâm Chương 1';
  if (chapterScope === 'ch2') return 'Trọng tâm Chương 2';
  if (chapterScope === 'ch3') return 'Trọng tâm Chương 3';
  return 'Tổng hợp 3 chương';
}

function pickBalancedMcq(
  chapterScope: HoaChapterId | 'all',
  totalCount: number,
  perChapterCounts: [number, number, number],
  usedIds: string[],
): {picked: HoaMcqQuestion[]; nextUsed: string[]} {
  if (chapterScope === 'all') {
    const ch1Pool = HOA10_MCQ_BANK.filter((q) => q.chapter === 'ch1');
    const ch2Pool = HOA10_MCQ_BANK.filter((q) => q.chapter === 'ch2');
    const ch3Pool = HOA10_MCQ_BANK.filter((q) => q.chapter === 'ch3');

    let nextUsed = [...usedIds];
    const p1 = pickNonRepeating(ch1Pool, perChapterCounts[0], nextUsed);
    nextUsed = p1.nextUsed;
    const p2 = pickNonRepeating(ch2Pool, perChapterCounts[1], nextUsed);
    nextUsed = p2.nextUsed;
    const p3 = pickNonRepeating(ch3Pool, perChapterCounts[2], nextUsed);
    nextUsed = p3.nextUsed;

    return {
      picked: shuffleArray([...p1.picked, ...p2.picked, ...p3.picked]),
      nextUsed,
    };
  }

  const filtered = HOA10_MCQ_BANK.filter((q) => q.chapter === chapterScope);
  const pool = filtered.length >= totalCount ? filtered : HOA10_MCQ_BANK;
  const res = pickNonRepeating(pool, totalCount, usedIds);
  return {picked: shuffleArray(res.picked), nextUsed: res.nextUsed};
}

/**
 * Generates a balanced, non-repeating 4-part CK1 Chemistry 10 mock exam:
 * - Part I (ABCD): 12 questions × 0.25đ = 3.00đ (4 Ch1 + 4 Ch2 + 4 Ch3)
 * - Part II (True/False): 2 questions × 1.00đ = 2.00đ (4 statements each)
 * - Part III (Short Answer): 4 questions × 0.50đ = 2.00đ
 * - Part IV (Essay): 3 questions × 1.00đ = 3.00đ
 * Total: 10.00 points, 45 minutes.
 */
export function generateHoa10Ck1Exam(chapterScope: HoaChapterId | 'all' = 'all'): HoaExamPaper {
  const history = loadHistory();
  const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const {code, nextCodes} = generateUniqueExamCode(history.codes);

  const tfPool =
    chapterScope === 'all'
      ? HOA10_TF_BANK
      : HOA10_TF_BANK.filter((q) => q.chapter === chapterScope).length >= 2
        ? HOA10_TF_BANK.filter((q) => q.chapter === chapterScope)
        : HOA10_TF_BANK;

  const saPool =
    chapterScope === 'all'
      ? HOA10_SA_BANK
      : HOA10_SA_BANK.filter((q) => q.chapter === chapterScope).length >= 4
        ? HOA10_SA_BANK.filter((q) => q.chapter === chapterScope)
        : HOA10_SA_BANK;

  const esPool =
    chapterScope === 'all'
      ? HOA10_ESSAY_BANK
      : HOA10_ESSAY_BANK.filter((q) => q.chapter === chapterScope).length >= 3
        ? HOA10_ESSAY_BANK.filter((q) => q.chapter === chapterScope)
        : HOA10_ESSAY_BANK;

  let attempt = 0;
  let mcqRes = pickBalancedMcq(chapterScope, 12, [4, 4, 4], history.mcq);
  let tfRes = pickNonRepeating(tfPool, 2, history.tf);
  let saRes = pickNonRepeating(saPool, 4, history.sa);
  let esRes = pickNonRepeating(esPool, 3, history.essay);
  let signature = buildSignature('ck1_4part', mcqRes.picked, tfRes.picked, saRes.picked, esRes.picked);

  while (history.signatures.includes(signature) && attempt < 15) {
    mcqRes = pickBalancedMcq(chapterScope, 12, [4, 4, 4], []);
    tfRes = pickNonRepeating(tfPool, 2, []);
    saRes = pickNonRepeating(saPool, 4, []);
    esRes = pickNonRepeating(esPool, 3, []);
    signature = buildSignature('ck1_4part', mcqRes.picked, tfRes.picked, saRes.picked, esRes.picked);
    attempt += 1;
  }

  saveHistory({
    ...history,
    mcq: mcqRes.nextUsed,
    tf: tfRes.nextUsed,
    sa: saRes.nextUsed,
    essay: esRes.nextUsed,
    codes: nextCodes,
    signatures: [signature, ...history.signatures].slice(0, 80),
  });

  const part1: HoaMcqQuestion[] = mcqRes.picked.map((q) => shuffleMcqOptions(q, uid));
  const part2: HoaTrueFalseQuestion[] = tfRes.picked.map((q) => ({...q, id: `${q.id}-${uid}`}));
  const part3: HoaShortAnswerQuestion[] = saRes.picked.map((q) => ({...q, id: `${q.id}-${uid}`}));
  const part4: HoaEssayQuestion[] = esRes.picked.map((q) => ({...q, id: `${q.id}-${uid}`}));

  return {
    examCode: code,
    mode: 'ck1_4part',
    title:
      chapterScope === 'all'
        ? 'Đề thi thử Cuối HK1 — Hóa học 10'
        : `Đề ôn CK1 Hóa 10 — ${scopeLabel(chapterScope)}`,
    subtitle: 'Trường THCS–THPT Suối Nho · Cấu trúc chuẩn THPT (3đ – 2đ – 2đ – 3đ)',
    durationSeconds: 2700,
    part1,
    part2,
    part3,
    part4,
    part1PointsPerQuestion: 0.25,
    part3PointsPerQuestion: 0.5,
  };
}

/**
 * Generates a non-repeating 15-question ABCD practice exam (10.00 points, 20 minutes).
 * Balanced 5 Ch1 + 5 Ch2 + 5 Ch3 when chapterScope === 'all'.
 */
export function generateHoa10Mcq15Exam(chapterScope: HoaChapterId | 'all' = 'all'): HoaExamPaper {
  const history = loadHistory();
  const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const {code, nextCodes} = generateUniqueExamCode(history.codes);

  let attempt = 0;
  let mcqRes = pickBalancedMcq(chapterScope, 15, [5, 5, 5], history.mcq15);
  let signature = buildSignature('mcq_15', mcqRes.picked);

  while (history.signatures.includes(signature) && attempt < 20) {
    mcqRes = pickBalancedMcq(chapterScope, 15, [5, 5, 5], []);
    signature = buildSignature('mcq_15', mcqRes.picked);
    attempt += 1;
  }

  saveHistory({
    ...history,
    mcq15: mcqRes.nextUsed,
    codes: nextCodes,
    signatures: [signature, ...history.signatures].slice(0, 80),
  });

  const part1: HoaMcqQuestion[] = mcqRes.picked.map((q) => shuffleMcqOptions(q, uid));

  return {
    examCode: code,
    mode: 'mcq_15',
    title: `Luyện đề 15 câu Trắc nghiệm ABCD — ${scopeLabel(chapterScope)}`,
    subtitle: '15 câu ABCD · Đảo đáp án · Không trùng đề cũ · Thang điểm 10,00',
    durationSeconds: 1200,
    part1,
    part2: [],
    part3: [],
    part4: [],
    part1PointsPerQuestion: 10 / 15,
  };
}

/**
 * Generates a non-repeating 28-question 3-part THPT mock exam (NO essay):
 * - Part I (ABCD): 18 questions × 0.25đ = 4.50đ (6 Ch1 + 6 Ch2 + 6 Ch3)
 * - Part II (True/False): 4 questions × 1.00đ = 4.00đ (4 statements each)
 * - Part III (Short Answer): 6 questions × 0.25đ = 1.50đ
 * Total: 28 questions, 10.00 points, 45 minutes.
 */
export function generateHoa10Thpt28Exam(chapterScope: HoaChapterId | 'all' = 'all'): HoaExamPaper {
  const history = loadHistory();
  const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const {code, nextCodes} = generateUniqueExamCode(history.codes);

  const tfPool =
    chapterScope === 'all'
      ? HOA10_TF_BANK
      : HOA10_TF_BANK.filter((q) => q.chapter === chapterScope).length >= 4
        ? HOA10_TF_BANK.filter((q) => q.chapter === chapterScope)
        : HOA10_TF_BANK;

  const saPool =
    chapterScope === 'all'
      ? HOA10_SA_BANK
      : HOA10_SA_BANK.filter((q) => q.chapter === chapterScope).length >= 6
        ? HOA10_SA_BANK.filter((q) => q.chapter === chapterScope)
        : HOA10_SA_BANK;

  let attempt = 0;
  let mcqRes = pickBalancedMcq(chapterScope, 18, [6, 6, 6], history.thpt28Mcq);
  let tfRes = pickNonRepeating(tfPool, 4, history.thpt28Tf);
  let saRes = pickNonRepeating(saPool, 6, history.thpt28Sa);
  let signature = buildSignature('thpt_28_3part', mcqRes.picked, tfRes.picked, saRes.picked);

  while (history.signatures.includes(signature) && attempt < 20) {
    mcqRes = pickBalancedMcq(chapterScope, 18, [6, 6, 6], []);
    tfRes = pickNonRepeating(tfPool, 4, []);
    saRes = pickNonRepeating(saPool, 6, []);
    signature = buildSignature('thpt_28_3part', mcqRes.picked, tfRes.picked, saRes.picked);
    attempt += 1;
  }

  saveHistory({
    ...history,
    thpt28Mcq: mcqRes.nextUsed,
    thpt28Tf: tfRes.nextUsed,
    thpt28Sa: saRes.nextUsed,
    codes: nextCodes,
    signatures: [signature, ...history.signatures].slice(0, 80),
  });

  const part1: HoaMcqQuestion[] = mcqRes.picked.map((q) => shuffleMcqOptions(q, uid));
  const part2: HoaTrueFalseQuestion[] = tfRes.picked.map((q) => ({...q, id: `${q.id}-${uid}`}));
  const part3: HoaShortAnswerQuestion[] = saRes.picked.map((q) => ({...q, id: `${q.id}-${uid}`}));

  return {
    examCode: code,
    mode: 'thpt_28_3part',
    title: `Luyện đề 28 câu (3 phần · Không tự luận) — ${scopeLabel(chapterScope)}`,
    subtitle: '18 ABCD (4,5đ) · 4 Đúng/Sai (4,0đ) · 6 TL ngắn (1,5đ) · Tổng 10,00 điểm',
    durationSeconds: 2700,
    part1,
    part2,
    part3,
    part4: [],
    part1PointsPerQuestion: 0.25,
    part3PointsPerQuestion: 0.25,
  };
}

export function generateHoa10ExamByMode(
  mode: HoaExamMode,
  chapterScope: HoaChapterId | 'all' = 'all',
): HoaExamPaper {
  if (mode === 'mcq_15') return generateHoa10Mcq15Exam(chapterScope);
  if (mode === 'thpt_28_3part') return generateHoa10Thpt28Exam(chapterScope);
  return generateHoa10Ck1Exam(chapterScope);
}

/**
 * Generates a fresh randomized quick-drill set from the PDF outline (shuffled order & answers).
 */
export function generateFreshHoaOutlineDrill(
  chapter: HoaChapterId | 'all' = 'all',
  count = 10,
): HoaMcqQuestion[] {
  const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const pool =
    chapter === 'all'
      ? HOA10_MCQ_BANK
      : HOA10_MCQ_BANK.filter((q) => q.chapter === chapter);
  return shuffleArray(pool)
    .slice(0, Math.min(count, pool.length))
    .map((q) => shuffleMcqOptions(q, uid));
}

export function resetHoaUsedHistory() {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getHoaBankStats() {
  return {
    mcqCount: HOA10_MCQ_BANK.length,
    tfCount: HOA10_TF_BANK.length,
    saCount: HOA10_SA_BANK.length,
    essayCount: HOA10_ESSAY_BANK.length,
  };
}

export function getHoaRemainingUnusedCount(): number {
  const history = loadHistory();
  return Math.max(0, HOA10_MCQ_BANK.length - history.mcq.length);
}

export function getHoaModeUnusedStats() {
  const history = loadHistory();
  return {
    ck1McqLeft: Math.max(0, HOA10_MCQ_BANK.length - history.mcq.length),
    mcq15Left: Math.max(0, HOA10_MCQ_BANK.length - history.mcq15.length),
    thpt28McqLeft: Math.max(0, HOA10_MCQ_BANK.length - history.thpt28Mcq.length),
    thpt28TfLeft: Math.max(0, HOA10_TF_BANK.length - history.thpt28Tf.length),
    thpt28SaLeft: Math.max(0, HOA10_SA_BANK.length - history.thpt28Sa.length),
    uniquePapersGenerated: history.signatures.length,
  };
}
