import React, {useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Clock,
  FilePlus2,
  FlaskConical,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  HOA10_CHAPTER_META,
  HOA10_CHEAT_CARDS,
} from '../data/hoa10Data';
import {
  generateFreshHoaOutlineDrill,
  getHoaBankStats,
  getHoaModeUnusedStats,
  resetHoaUsedHistory,
} from '../data/hoa10Generator';
import {shuffleArray} from '../data/questionGenerator';
import {
  HoaChapterId,
  HoaCheatCard,
  HoaExamMode,
  HoaMcqQuestion,
  UserStudyState,
} from '../types/study';
import {HoaVisualDiagram} from './HoaVisualDiagram';

interface Hoa10OverviewProps {
  studyState: UserStudyState;
  onBack: () => void;
  onStartHoaExam: (chapterScope: HoaChapterId | 'all', mode: HoaExamMode) => void;
}

type HoaHubTab = 'practice' | 'builder' | 'cheatsheet' | 'drill';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const Hoa10Overview: React.FC<Hoa10OverviewProps> = ({
  studyState,
  onBack,
  onStartHoaExam,
}) => {
  const [activeTab, setActiveTab] = useState<HoaHubTab>('practice');
  const [examScope, setExamScope] = useState<HoaChapterId | 'all'>('all');
  const [cheatFilter, setCheatFilter] = useState<HoaChapterId | 'all'>('all');
  const [cheatCards, setCheatCards] = useState<HoaCheatCard[]>(HOA10_CHEAT_CARDS);
  const [hiddenCardIds, setHiddenCardIds] = useState<Record<string, boolean>>({});
  const [historyNotice, setHistoryNotice] = useState<string | null>(null);
  const [modeStats, setModeStats] = useState(() => getHoaModeUnusedStats());

  // Quick outline drill state
  const [drillChapter, setDrillChapter] = useState<HoaChapterId | 'all'>('all');
  const [drillQuestions, setDrillQuestions] = useState<HoaMcqQuestion[]>(() =>
    generateFreshHoaOutlineDrill('all', 10),
  );
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});
  const [drillIndex, setDrillIndex] = useState(0);

  const bankStats = useMemo(() => getHoaBankStats(), []);

  const filteredCheatCards = useMemo(() => {
    if (cheatFilter === 'all') return cheatCards;
    return cheatCards.filter((c) => c.chapter === cheatFilter);
  }, [cheatCards, cheatFilter]);

  const handleShuffleCheatCards = () => {
    setCheatCards((prev) => shuffleArray(prev));
  };

  const handleToggleCardMask = (id: string) => {
    setHiddenCardIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  const handleRefreshDrill = (targetChapter: HoaChapterId | 'all' = drillChapter) => {
    setDrillChapter(targetChapter);
    setDrillQuestions(generateFreshHoaOutlineDrill(targetChapter, 10));
    setDrillAnswers({});
    setDrillIndex(0);
  };

  const handleResetHistory = () => {
    resetHoaUsedHistory();
    setModeStats(getHoaModeUnusedStats());
    setHistoryNotice('Đã đặt lại vòng xoay đề. Đề tiếp theo sẽ rút ngẫu nhiên mới hoàn toàn từ toàn bộ đề cương.');
    window.setTimeout(() => setHistoryNotice(null), 3500);
  };

  const currentDrillQ = drillQuestions[drillIndex] ?? drillQuestions[0];
  const currentDrillPicked = currentDrillQ ? drillAnswers[currentDrillQ.id] : undefined;
  const drillCorrectCount = drillQuestions.reduce(
    (sum, q) => sum + (drillAnswers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const drillAnsweredCount = Object.keys(drillAnswers).length;

  return (
    <div className="space-y-4 pb-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#C6E4C7] bg-gradient-to-br from-[#F0FDF4] via-[#FFFDF7] to-[#FEF3C7] pt-3 pb-4 px-3 sm:px-6 comic-card-shadow">
        <div className="relative z-20 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại Trang chủ"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFDF7] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors shrink-0"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="text-center flex-1 min-w-0">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1A11] leading-tight">
              Hóa học 10 · Ôn thi Cuối HK1
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#166534] truncate">
              Đề cương THCS–THPT Suối Nho · Năm học 2026–2027
            </p>
          </div>

          <div className="hidden sm:block text-right text-xs font-bold text-[#4E3B2F] shrink-0">
            <p>Điểm gần nhất</p>
            <p className="font-display text-lg text-[#15803D] tabular-nums leading-none">
              {(studyState.lastHoaMockScore ?? 0).toFixed(2)}/10
            </p>
          </div>
        </div>

        <div className="relative max-w-3xl mx-auto mt-3 flex items-end justify-between gap-3">
          <img
            src="/assets/memes/subject_chemistry.png"
            alt="Meme môn Hóa học 10"
            referrerPolicy="no-referrer"
            className="w-20 sm:w-28 h-20 sm:h-28 rounded-2xl object-cover border-2 border-[#3A2318]/15 shrink-0 bg-[#DCFCE7]"
          />

          <div className="flex-1 text-center bg-[#FFFDF7] border-2 border-[#3A2318] rounded-3xl px-4 py-3 comic-ribbon-shadow">
            <p className="font-display font-extrabold text-base sm:text-xl text-[#2C1A11]">
              Khu tạo đề thi THPT Hóa 10 (4 phần)
            </p>
            <p className="mt-1 text-xs text-[#4E3B2F] tabular-nums">
              {bankStats.mcqCount} câu ABCD · {bankStats.tfCount} câu Đúng/Sai · {bankStats.saCount} câu TL ngắn · {bankStats.essayCount} câu Tự luận
            </p>
          </div>

          <img
            src="/assets/memes/hero_cat.png"
            alt="Mèo đeo kính râm cổ vũ ôn thi Hóa"
            referrerPolicy="no-referrer"
            className="hidden sm:block w-24 h-auto object-contain select-none -mb-3 shrink-0"
          />
        </div>
      </section>

      {/* 4-Tab Segmented Switcher */}
      <nav
        aria-label="Chức năng Hóa học 10"
        className="rounded-2xl bg-[#F5EDD6] p-1 grid grid-cols-2 sm:grid-cols-4 gap-1"
      >
        {[
          {id: 'practice' as const, label: 'Tạo luyện đề (15/28)', icon: Shuffle},
          {id: 'builder' as const, label: 'Đề CK1 (4 phần)', icon: FilePlus2},
          {id: 'cheatsheet' as const, label: 'Học vẹt nhanh', icon: Lightbulb},
          {id: 'drill' as const, label: 'Ôn đề cương nhanh', icon: BookOpen},
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap truncate ${
                active
                  ? 'bg-white text-[#2C1A11] shadow-xs'
                  : 'text-[#6C5749] hover:text-[#2C1A11]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 0: KHU TẠO LUYỆN ĐỀ (15 ABCD & 28 CÂU 3 PHẦN KHÔNG TỰ LUẬN) */}
      {activeTab === 'practice' && (
        <div className="space-y-4">
          <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 space-y-5 comic-card-shadow">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1A11]">
                  Khu tạo luyện đề Hóa 10 (Không trùng lặp)
                </h2>
                <p className="text-xs sm:text-sm text-[#5B483C] mt-1">
                  Chọn 1 trong 2 dạng đề luyện nhanh bên dưới. Mỗi lần làm mới hệ thống sẽ tự khóa mã đề &amp; tổ hợp câu đã ra để không đề nào giống nhau.
                </p>
              </div>
              <span className="text-xs font-bold text-[#15803D] bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1.5 rounded-xl tabular-nums">
                Đã tạo {modeStats.uniquePapersGenerated} đề riêng biệt
              </span>
            </div>

            {/* Scope Selector */}
            <div className="space-y-2 pt-2 border-t border-[#EFE6CE]">
              <p className="text-xs font-bold text-[#4E3B2F]">Chọn phạm vi câu hỏi:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  {id: 'all' as const, label: 'Tổng hợp cả 3 chương (Cân bằng đều)'},
                  {id: 'ch1' as const, label: 'Chương 1: Nguyên tử'},
                  {id: 'ch2' as const, label: 'Chương 2: Bảng tuần hoàn'},
                  {id: 'ch3' as const, label: 'Chương 3: Liên kết hóa học'},
                ].map((opt) => {
                  const active = examScope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExamScope(opt.id)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : 'bg-white border-[#E4D7B7] text-[#2C1A11] hover:bg-[#FAF1D6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Two Dedicated Practice Exam Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mode A: 15 MCQ ABCD */}
              <article className="rounded-3xl bg-[#EFF6FF] border-2 border-[#3A2318] p-5 flex flex-col justify-between gap-4 comic-card-shadow">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-[#93C5FD] text-xs font-extrabold text-[#1D4ED8]">
                      Luyện nhanh · 20 phút
                    </span>
                    <span className="text-xs font-bold text-[#1E3A8A] tabular-nums">
                      Còn {modeStats.mcq15Left}/{bankStats.mcqCount} câu chưa ra
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-[#2C1A11]">
                    Luyện 15 câu Trắc nghiệm ABCD
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                    15 câu hỏi trắc nghiệm chọn A, B, C, D chia đều 3 chương (5 câu/chương khi chọn tổng hợp). Đảo đáp án tự động, chấm ngay thang điểm 10,00 kèm giải thích &amp; mẹo học vẹt.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartHoaExam(examScope, 'mcq_15')}
                  className="w-full min-h-[46px] px-5 rounded-2xl bg-[#1D4ED8] text-white font-display font-extrabold text-sm hover:bg-[#1E40AF] transition-colors flex items-center justify-center gap-2"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Tạo đề 15 câu ABCD mới</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>

              {/* Mode B: 28 Questions, 3 Parts, NO Essay */}
              <article className="rounded-3xl bg-[#ECFDF5] border-2 border-[#3A2318] p-5 flex flex-col justify-between gap-4 comic-card-shadow">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-[#86EFAC] text-xs font-extrabold text-[#15803D]">
                      Chuẩn THPT · 45 phút · Không tự luận
                    </span>
                    <span className="text-xs font-bold text-[#166534] tabular-nums">
                      Còn {modeStats.thpt28McqLeft}/{bankStats.mcqCount} ABCD
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-[#2C1A11]">
                    Luyện 28 câu · 3 phần (Không tự luận)
                  </h3>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold tabular-nums">
                    <div className="rounded-xl bg-white border border-[#BBF7D0] p-2 text-[#14532D]">
                      <p className="font-extrabold text-sm">18 câu</p>
                      <p>ABCD (4,5đ)</p>
                    </div>
                    <div className="rounded-xl bg-white border border-[#BBF7D0] p-2 text-[#1D4ED8]">
                      <p className="font-extrabold text-sm">4 câu</p>
                      <p>Đúng/Sai (4đ)</p>
                    </div>
                    <div className="rounded-xl bg-white border border-[#BBF7D0] p-2 text-[#B45309]">
                      <p className="font-extrabold text-sm">6 câu</p>
                      <p>TL ngắn (1,5đ)</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#334155]">
                    Không trùng đề đã làm · Còn {modeStats.thpt28TfLeft}/{bankStats.tfCount} câu Đúng/Sai và {modeStats.thpt28SaLeft}/{bankStats.saCount} câu TL ngắn chưa ra trong vòng xoay.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartHoaExam(examScope, 'thpt_28_3part')}
                  className="w-full min-h-[46px] px-5 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] text-[#2C1A11] font-display font-extrabold text-sm hover:bg-[#F7C63C] comic-ribbon-shadow transition-all flex items-center justify-center gap-2"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Tạo đề 28 câu (3 phần) mới</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE6CE]">
              <p className="text-xs text-[#5B483C] tabular-nums">
                Ngân hàng hiện có: {bankStats.mcqCount} ABCD · {bankStats.tfCount} Đúng/Sai · {bankStats.saCount} TL ngắn.
              </p>
              <button
                type="button"
                onClick={handleResetHistory}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E4D7B7] text-xs font-bold text-[#4E3B2F] hover:bg-[#FAF1D6] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại vòng xoay đề</span>
              </button>
            </div>

            {historyNotice && (
              <p className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] px-3.5 py-2.5 text-xs font-semibold text-[#166534]">
                {historyNotice}
              </p>
            )}
          </section>
        </div>
      )}

      {/* TAB 1: KHU TẠO ĐỀ THI THPT HÓA 10 (4 PHẦN) */}
      {activeTab === 'builder' && (
        <div className="space-y-4">
          {/* Exam Blueprint Card */}
          <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 space-y-5 comic-card-shadow">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1A11]">
                  Cấu trúc đề kiểm tra Cuối HK1 (10,00 điểm · 45 phút)
                </h2>
                <p className="text-xs sm:text-sm text-[#5B483C] mt-1">
                  Hệ thống tự động rút câu hỏi ngẫu nhiên không trùng lặp và đảo vị trí đáp án A/B/C/D sau mỗi lần tạo đề.
                </p>
              </div>
              <div className="text-xs font-semibold text-[#15803D] tabular-nums">
                Còn {modeStats.ck1McqLeft}/{bankStats.mcqCount} câu ABCD chưa ra trong vòng xoay
              </div>
            </div>

            {/* Clean 4-part point breakdown row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4">
                <p className="text-xs font-bold text-[#1D4ED8]">Phần I · Trắc nghiệm ABCD</p>
                <p className="mt-1 font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                  3,00 điểm
                </p>
                <p className="mt-0.5 text-xs text-[#334155] tabular-nums">
                  12 câu × 0,25 đ/câu (4 câu/chương)
                </p>
              </div>

              <div className="rounded-2xl bg-[#F3E8FF] border border-[#DDD6FE] p-4">
                <p className="text-xs font-bold text-[#6D28D9]">Phần II · Đúng / Sai</p>
                <p className="mt-1 font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                  2,00 điểm
                </p>
                <p className="mt-0.5 text-xs text-[#334155] tabular-nums">
                  2 câu × 1,00 đ (4 ý a,b,c,d mỗi câu)
                </p>
              </div>

              <div className="rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] p-4">
                <p className="text-xs font-bold text-[#B45309]">Phần III · Trả lời ngắn</p>
                <p className="mt-1 font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                  2,00 điểm
                </p>
                <p className="mt-0.5 text-xs text-[#334155] tabular-nums">
                  4 câu × 0,50 đ/câu
                </p>
              </div>

              <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-4">
                <p className="text-xs font-bold text-[#15803D]">Phần IV · Tự luận</p>
                <p className="mt-1 font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                  3,00 điểm
                </p>
                <p className="mt-0.5 text-xs text-[#334155] tabular-nums">
                  3 câu × 1,00 đ (tự chấm + đối chiếu ý)
                </p>
              </div>
            </div>

            {/* Scope Selector */}
            <div className="space-y-2.5 pt-2 border-t border-[#EFE6CE]">
              <p className="text-xs font-bold text-[#4E3B2F]">Chọn phạm vi ôn tập:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  {id: 'all' as const, label: 'Đề tổng hợp cả 3 chương (Đúng cấu trúc mai thi)'},
                  {id: 'ch1' as const, label: 'Trọng tâm Chương 1 (Nguyên tử)'},
                  {id: 'ch2' as const, label: 'Trọng tâm Chương 2 (Bảng tuần hoàn)'},
                  {id: 'ch3' as const, label: 'Trọng tâm Chương 3 (Liên kết hóa học)'},
                ].map((opt) => {
                  const active = examScope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExamScope(opt.id)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : 'bg-white border-[#E4D7B7] text-[#2C1A11] hover:bg-[#FAF1D6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B483C]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Clock className="w-4 h-4 text-[#15803D]" />
                  45 phút bấm giờ
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                  <Trophy className="w-4 h-4 text-[#D97706]" />
                  Đã thi {studyState.completedHoaExamsCount ?? 0} đề Hóa 10
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleResetHistory}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white border border-[#E4D7B7] text-xs font-bold text-[#4E3B2F] hover:bg-[#FAF1D6] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Làm mới vòng câu hỏi</span>
                </button>
                <button
                  type="button"
                  onClick={() => onStartHoaExam(examScope, 'ck1_4part')}
                  className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] font-display font-extrabold text-sm sm:text-base text-[#2C1A11] comic-ribbon-shadow hover:bg-[#F7C63C] active:scale-[0.98] transition-all"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Tạo đề thi mới (Không trùng)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {historyNotice && (
              <p className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] px-3.5 py-2.5 text-xs font-semibold text-[#166534]">
                {historyNotice}
              </p>
            )}
          </section>

          {/* Curriculum Breakdown Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {(['ch1', 'ch2', 'ch3'] as HoaChapterId[]).map((chId) => {
              const meta = HOA10_CHAPTER_META[chId];
              return (
                <article
                  key={chId}
                  className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 flex flex-col justify-between gap-3 comic-card-shadow"
                >
                  <div>
                    <p className="text-xs font-bold text-[#15803D]">{meta.shortLabel}</p>
                    <h3 className="font-display font-bold text-base text-[#2C1A11] mt-0.5 leading-snug">
                      {meta.title.replace(`${meta.shortLabel}: `, '')}
                    </h3>
                    <p className="text-xs text-[#5B483C] mt-1.5 leading-relaxed">
                      {meta.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#EFE6CE]">
                    <button
                      type="button"
                      onClick={() => {
                        setCheatFilter(chId);
                        setActiveTab('cheatsheet');
                      }}
                      className="flex-1 min-h-[38px] rounded-xl bg-[#FAF4E1] hover:bg-[#FCD559] text-xs font-bold text-[#2C1A11] transition-colors"
                    >
                      Mẹo học vẹt
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleRefreshDrill(chId);
                        setActiveTab('drill');
                      }}
                      className="flex-1 min-h-[38px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-xs font-bold text-white transition-colors"
                    >
                      Ôn 10 câu
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      )}

      {/* TAB 2: HỌC VẸT NHANH & MẸO LÀM THUỘC BÀI */}
      {activeTab === 'cheatsheet' && (
        <div className="space-y-4">
          {/* Quick Periodic Trend Cheat Table */}
          <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-3 comic-card-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11]">
                  Bảng thần chú biến đổi tuần hoàn (Chương 2)
                </h2>
                <p className="text-xs text-[#5B483C]">
                  Nhớ 1 câu duy nhất: "Bên phải hướng về Flo (nhỏ, hút e mạnh, acid); đi xuống hướng về Cs (mập, kim loại, base)".
                </p>
              </div>
              <button
                type="button"
                onClick={handleShuffleCheatCards}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#FCD559] border border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C]"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Xáo trộn thẻ học vẹt</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#FAF4E1] text-[#2C1A11] text-left">
                    <th className="p-2.5 border border-[#E5D8B8] font-bold">Đại lượng / Tính chất</th>
                    <th className="p-2.5 border border-[#E5D8B8] font-bold">Trong Chu kì (Trái → Phải)</th>
                    <th className="p-2.5 border border-[#E5D8B8] font-bold">Trong Nhóm A (Trên → Dưới)</th>
                  </tr>
                </thead>
                <tbody className="text-[#3F2E23]">
                  <tr>
                    <td className="p-2.5 border border-[#E5D8B8] font-semibold">Bán kính nguyên tử (R)</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#B91C1C]">Giảm dần ↓</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#15803D]">Tăng dần ↑</td>
                  </tr>
                  <tr className="bg-[#FFFDF7]">
                    <td className="p-2.5 border border-[#E5D8B8] font-semibold">Độ âm điện (χ) &amp; Tính phi kim</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#15803D]">Tăng dần ↑</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#B91C1C]">Giảm dần ↓</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#E5D8B8] font-semibold">Tính kim loại &amp; Tính base</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#B91C1C]">Giảm dần ↓</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#15803D]">Tăng dần ↑</td>
                  </tr>
                  <tr className="bg-[#FFFDF7]">
                    <td className="p-2.5 border border-[#E5D8B8] font-semibold">Tính acid (oxide/hydroxide cao nhất)</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#15803D]">Tăng dần ↑</td>
                    <td className="p-2.5 border border-[#E5D8B8] font-bold text-[#B91C1C]">Giảm dần ↓</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Filter pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                {id: 'all' as const, label: 'Tất cả thẻ'},
                {id: 'ch1' as const, label: 'Chương 1'},
                {id: 'ch2' as const, label: 'Chương 2'},
                {id: 'ch3' as const, label: 'Chương 3'},
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCheatFilter(item.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold transition-colors ${
                    cheatFilter === item.id
                      ? 'bg-[#3A2318] border-[#3A2318] text-white'
                      : 'bg-white border-[#E4D7B7] text-[#4E3B2F] hover:bg-[#FAF1D6]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          {/* Cheat Cards Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCheatCards.map((card) => {
              const masked = Boolean(hiddenCardIds[card.id]);
              return (
                <article
                  key={card.id}
                  className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-3 comic-card-shadow"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#15803D]">
                        {HOA10_CHAPTER_META[card.chapter].shortLabel}
                      </p>
                      <h3 className="font-display font-extrabold text-base sm:text-lg text-[#2C1A11]">
                        {card.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleCardMask(card.id)}
                      className="min-h-[34px] px-2.5 rounded-xl bg-[#FAF4E1] border border-[#E5D8B8] text-[11px] font-bold text-[#2C1A11] hover:bg-[#FCD559] shrink-0"
                    >
                      {masked ? 'Hiện kiến thức' : 'Che để tự dò'}
                    </button>
                  </div>

                  {!masked ? (
                    <div className="space-y-2.5 text-xs sm:text-sm">
                      <p className="text-[#3F2E23] leading-relaxed">{card.coreRule}</p>
                      {card.formula && (
                        <p className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 font-mono text-xs font-bold text-[#1E3A8A]">
                          {card.formula}
                        </p>
                      )}
                      <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-2.5 text-xs text-[#14532D]">
                        <strong>Mẹo học vẹt nhanh: </strong>
                        {card.mnemonic}
                      </div>
                      <div className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] p-2.5 text-xs text-[#78350F]">
                        <strong>Bẫy dễ mất điểm: </strong>
                        {card.quickTrap}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleCardMask(card.id)}
                      className="w-full py-6 rounded-2xl bg-[#FAF4E1] border border-dashed border-[#D6C6A1] text-xs font-bold text-[#6C5749] hover:text-[#2C1A11]"
                    >
                      Đang che để bạn tự nhớ lại... Nhấn vào đây để mở đáp án!
                    </button>
                  )}
                </article>
              );
            })}
          </section>
        </div>
      )}

      {/* TAB 3: ÔN ĐỀ CƯƠNG NHANH (LÀM MỚI CÂU HỎI & ĐÁP ÁN KHÁC) */}
      {activeTab === 'drill' && currentDrillQ && (
        <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 space-y-4 comic-card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11]">
                Luyện nhanh Đề cương (Đảo câu &amp; đáp án A/B/C/D)
              </h2>
              <p className="text-xs text-[#5B483C] tabular-nums">
                Đã làm {drillAnsweredCount}/{drillQuestions.length} · Đúng {drillCorrectCount} câu
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'ch1', 'ch2', 'ch3'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleRefreshDrill(ch)}
                  className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold transition-colors ${
                    drillChapter === ch
                      ? 'bg-[#3A2318] border-[#3A2318] text-white'
                      : 'bg-white border-[#E4D7B7] text-[#4E3B2F] hover:bg-[#FAF1D6]'
                  }`}
                >
                  {ch === 'all' ? 'Cả 3 chương' : HOA10_CHAPTER_META[ch].shortLabel}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleRefreshDrill(drillChapter)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#FCD559] border border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Làm mới câu hỏi &amp; đáp án khác</span>
              </button>
            </div>
          </div>

          {/* Question Palette */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {drillQuestions.map((q, idx) => {
              const picked = drillAnswers[q.id];
              const isCurrent = idx === drillIndex;
              let cls = 'bg-white border-[#E5D8B8] text-[#6C5749]';
              if (picked !== undefined) {
                cls =
                  picked === q.correctIndex
                    ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                    : 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
              }
              if (isCurrent) {
                cls += ' ring-2 ring-[#3A2318]';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setDrillIndex(idx)}
                  className={`w-9 h-9 rounded-xl border text-xs font-extrabold tabular-nums shrink-0 ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active Question Body */}
          <div className="rounded-2xl bg-[#FAF6EC] border border-[#EAE0C5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6C5749]">
              <span className="font-bold text-[#15803D]">
                Câu {drillIndex + 1}/{drillQuestions.length} · {HOA10_CHAPTER_META[currentDrillQ.chapter].shortLabel} · {currentDrillQ.sourceRef}
              </span>
            </div>

            <p className="text-sm sm:text-base font-bold text-[#2C1A11] leading-relaxed">
              {currentDrillQ.prompt}
            </p>

            {currentDrillQ.visualType && <HoaVisualDiagram type={currentDrillQ.visualType} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentDrillQ.options.map((opt, idx) => {
                const picked = currentDrillPicked === idx;
                const isRight = idx === currentDrillQ.correctIndex;
                let cls = 'bg-white border-[#E5D8B8] text-[#2C1A11] hover:bg-[#FAF1D6]';
                if (currentDrillPicked !== undefined) {
                  if (isRight) cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                  else if (picked) cls = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={currentDrillPicked !== undefined}
                    onClick={() =>
                      setDrillAnswers((prev) => ({...prev, [currentDrillQ.id]: idx}))
                    }
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold transition-colors ${cls}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-black/5 flex items-center justify-center text-xs font-extrabold shrink-0">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {currentDrillPicked !== undefined && isRight && (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                    )}
                    {currentDrillPicked !== undefined && picked && !isRight && (
                      <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {currentDrillPicked !== undefined && (
              <div className="space-y-2 pt-2">
                <div className="rounded-2xl bg-white border border-[#E5D8B8] p-3 text-xs text-[#3F2E23] leading-relaxed">
                  <strong className="text-[#2C1A11]">Giải thích chi tiết: </strong>
                  {currentDrillQ.explanation}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-xs text-[#1E3A8A]">
                    <strong>Kiến thức cần nhớ: </strong>
                    {currentDrillQ.knowledge}
                  </div>
                  <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#14532D]">
                    <strong>Mẹo học vẹt nhanh: </strong>
                    {currentDrillQ.cheatTip}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE0C5]">
              <button
                type="button"
                disabled={drillIndex === 0}
                onClick={() => setDrillIndex((p) => Math.max(0, p - 1))}
                className="min-h-[40px] px-4 rounded-xl bg-white border border-[#E4D7B7] text-xs font-bold text-[#2C1A11] disabled:opacity-40"
              >
                Câu trước
              </button>
              <button
                type="button"
                onClick={() => {
                  if (drillIndex < drillQuestions.length - 1) {
                    setDrillIndex((p) => p + 1);
                  } else {
                    handleRefreshDrill(drillChapter);
                  }
                }}
                className="min-h-[40px] px-5 rounded-xl bg-[#3A2318] text-xs font-bold text-white"
              >
                {drillIndex < drillQuestions.length - 1 ? 'Câu tiếp theo' : 'Làm bộ 10 câu mới'}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
