import React, {useState} from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  ChevronRight,
  ClipboardCheck,
  Flame,
  Megaphone,
  Pin,
  Target,
  X,
} from 'lucide-react';
import {MEME_QUOTES, SUBJECT_MAP} from '../data/studyData';
import {NavTab, PracticeMode, SubjectId, UserStudyState} from '../types/study';

interface HomeViewProps {
  studyState: UserStudyState;
  onSelectSubject: (subjectId: SubjectId) => void;
  onStartQuickStudy: () => void;
  onOpenExamMode: (mode: PracticeMode, subjectId?: SubjectId | 'mixed') => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenComboEditor: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  studyState,
  onSelectSubject,
  onStartQuickStudy,
  onOpenExamMode,
  onNavigateTab,
  onOpenComboEditor,
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [showReminder, setShowReminder] = useState(false);

  const activeSubjectConfigs = studyState.activeSubjects.map((id) => SUBJECT_MAP[id]);
  const currentQuote = MEME_QUOTES[quoteIndex % MEME_QUOTES.length];

  const handleCycleQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % MEME_QUOTES.length);
  };

  return (
    <div className="space-y-5 pb-4">
      {/* Hero Meme Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#EFE0B4] hero-sunburst pt-4 pb-5 px-3 sm:px-6 comic-card-shadow">
        {/* Top Right Notification Bell */}
        <div className="relative z-20 flex justify-end mb-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowReminder((prev) => !prev)}
              aria-label="Thông báo nhắc học"
              className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-white/85 border border-[#3A2318]/20 text-[#2C1A11] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11]"
            >
              <Bell className="w-5 h-5 stroke-[2.25]" />
              <span
                aria-hidden="true"
                className="absolute top-2 right-2.5 w-2.5 h-2.5 rounded-full bg-[#EF4444] border border-white"
              />
            </button>

            {showReminder && (
              <div
                role="dialog"
                aria-label="Nhắc nhở ôn bài"
                className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#FFFDF7] border-2 border-[#3A2318] p-3.5 shadow-xl z-30 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display font-bold text-sm text-[#2C1A11]">
                    Mèo Kính Đen nhắn nhủ
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowReminder(false)}
                    aria-label="Đóng thông báo"
                    className="p-1 rounded-lg hover:bg-[#F5EBD2] text-[#6C5749]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#4E3B2F]">
                  Hôm nay mục tiêu của bạn là <span className="font-bold tabular-nums">{studyState.dailyGoal}</span> câu hỏi. Làm thêm một đề ngắn để giữ chuỗi{' '}
                  <span className="font-bold tabular-nums">{studyState.streakDays} ngày</span> nhé!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowReminder(false);
                    onStartQuickStudy();
                  }}
                  className="mt-3 w-full py-2 px-3 rounded-xl bg-[#FCD559] border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#F9C73B] transition-colors"
                >
                  Làm ngay 1 đề cho nóng
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Meme Characters + Speech Callouts */}
        <div className="relative max-w-3xl mx-auto">
          <div className="grid grid-cols-2 items-end gap-2 sm:gap-8 -mt-4">
            {/* Left Sunglasses Cat */}
            <div className="relative flex items-end justify-start">
              <img
                src="/assets/memes/hero_cat.png"
                alt="Mèo đeo kính râm đội vương miện"
                referrerPolicy="no-referrer"
                className="w-36 sm:w-48 md:w-56 h-auto object-contain select-none drop-shadow-sm"
              />
              <div className="absolute left-[54%] sm:left-[52%] top-0 sm:top-2 -rotate-6 bg-white/90 border border-[#3A2318]/20 rounded-2xl px-2.5 py-1.5 shadow-sm max-w-[130px] sm:max-w-[165px]">
                <p className="font-display font-bold text-[12px] sm:text-sm leading-tight text-[#2C1A11]">
                  Học đi chứ lười là rớt đó =))
                </p>
              </div>
            </div>

            {/* Right Confused Doge */}
            <div className="relative flex items-end justify-end">
              <div className="absolute right-[38%] sm:right-[42%] -top-1 sm:top-1 font-display font-extrabold text-xl sm:text-2xl text-[#2C1A11] tracking-wider drop-shadow-[0_1px_0_#fff]">
                ???
              </div>
              <img
                src="/assets/memes/hero_doge.png"
                alt="Chú chó Shiba ngơ ngác"
                referrerPolicy="no-referrer"
                className="w-40 sm:w-52 md:w-60 h-auto object-contain select-none drop-shadow-sm"
              />
            </div>
          </div>

          {/* Main Comic Parchment Ribbon */}
          <div className="relative z-10 -mt-5 sm:-mt-7 mx-auto max-w-xl bg-[#FFFDF7] border-2 border-[#3A2318] rounded-[22px] px-4 py-3 sm:px-7 sm:py-4 comic-ribbon-shadow text-center">
            {/* Corner curl accents */}
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rotate-45 bg-[#FFFDF7] border-l-2 border-b-2 border-[#3A2318]"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rotate-45 bg-[#FFFDF7] border-r-2 border-t-2 border-[#3A2318]"
            />
            <h1 className="font-display font-extrabold text-[23px] sm:text-[32px] leading-tight text-[#2C1A11] text-balance">
              Ôn tập &amp; Làm Online
            </h1>
            <div className="mt-1 inline-flex items-center justify-center gap-2">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-5 h-5 text-[#2C1A11] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M12 3l2.5 5.8 6.2.6-4.7 4.1 1.4 6.1L12 16.4 6.6 19.6l1.4-6.1L3.3 9.4l6.2-.6z" fill="#FCD559" />
              </svg>
              <span className="inline-block bg-[#FCD559] px-4 py-0.5 rounded-xl font-display font-extrabold text-[21px] sm:text-[28px] leading-tight text-[#2C1A11]">
                Chuyên lớp 10
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 28 24"
                className="w-6 h-5 text-[#2C1A11] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              >
                <path d="M3 7l14-4M4 13l18 0M3 19l14 4" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Desktop 2-column / Mobile single-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Main Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Subject Combo Box */}
          <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 comic-card-shadow">
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#FEE2E2] text-[#DC2626] shrink-0">
                  <Pin className="w-4 h-4 -rotate-45 fill-current" />
                </span>
                <h2 className="font-display font-bold text-[17px] sm:text-xl text-[#2C1A11] truncate">
                  Tổ hợp môn của bạn:
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenComboEditor}
                className="inline-flex items-center gap-0.5 min-h-[36px] px-3 py-1 rounded-full bg-white border border-[#E6DAC0] text-xs font-semibold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Chỉnh sửa</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
              {activeSubjectConfigs.map((subject) => (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => onSelectSubject(subject.id)}
                  className="group flex flex-col items-center rounded-2xl bg-white border p-1 sm:p-1.5 transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11]"
                  style={{borderColor: subject.cardBorder}}
                >
                  <div
                    className="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center"
                    style={{backgroundColor: subject.cardBg}}
                  >
                    <img
                      src={subject.image}
                      alt={`Meme môn ${subject.shortName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <span className="mt-1.5 mb-0.5 font-display font-bold text-[12px] sm:text-[14px] text-[#2C1A11] whitespace-nowrap truncate max-w-full px-0.5">
                    {subject.shortName}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Primary CTA Banner: Bắt đầu ôn tập ngay! */}
          <section>
            <button
              type="button"
              onClick={onStartQuickStudy}
              className="w-full text-left relative overflow-hidden rounded-[26px] border-2 border-[#3A2318] bg-gradient-to-r from-[#FDE16D] via-[#FCD252] to-[#F7BA33] px-3 sm:px-5 py-3 sm:py-4 comic-ribbon-shadow hover:brightness-[1.02] active:scale-[0.99] transition-all duration-150 flex items-center justify-between gap-2 sm:gap-4 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11]"
            >
              <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                <img
                  src="/assets/memes/study_kid.png"
                  alt="Nhân vật đeo băng đỏ quyết tâm học bài"
                  referrerPolicy="no-referrer"
                  className="w-24 sm:w-28 h-20 sm:h-24 object-contain shrink-0 -ml-1 select-none"
                />
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-[19px] sm:text-[25px] leading-tight text-[#2C1A11]">
                    Bắt đầu ôn tập ngay!
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#4D3423]">
                    Cố lên, bạn sẽ làm được mà! 💪
                  </p>
                </div>
              </div>

              <span className="flex items-center justify-center w-11 h-11 rounded-full bg-[#3A2318] text-white shrink-0 group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-5 h-5 stroke-[2.5]" />
              </span>
            </button>
          </section>

          {/* 2-Column Mode Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Left Card: Luyện đề Theo chuyên đề */}
            <button
              type="button"
              onClick={() => onOpenExamMode('topic')}
              className="relative overflow-hidden rounded-[22px] border border-[#F3B9BA] bg-gradient-to-br from-[#FFE6E6] via-[#FAD2D2] to-[#F7C2C3] p-3.5 text-left min-h-[144px] flex items-center justify-end comic-card-shadow hover:-translate-y-0.5 active:scale-[0.98] transition-all group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11]"
            >
              <img
                src="/assets/memes/screaming_cat.png"
                alt="Mèo gào thét luyện đề"
                referrerPolicy="no-referrer"
                className="absolute left-0 bottom-0 h-[132px] w-auto object-contain select-none pointer-events-none"
              />
              <div className="relative z-10 w-[58%] pl-2 flex flex-col justify-between h-full">
                <div>
                  <h3 className="font-display font-extrabold text-[17px] leading-snug text-[#2C1A11]">
                    Luyện đề
                    <br />
                    Theo chuyên đề
                  </h3>
                  <p className="mt-1 text-xs leading-snug text-[#5B423D]">
                    Tổng hợp đề thi và bài tập trọng tâm
                  </p>
                </div>
                <div className="mt-3 flex justify-end">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#3A2318] text-white group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                </div>
              </div>
            </button>

            {/* Right Card: Thi thử Online */}
            <button
              type="button"
              onClick={() => onOpenExamMode('mock')}
              className="relative overflow-hidden rounded-[22px] border border-[#CBB5F2] bg-gradient-to-br from-[#F0E8FD] via-[#DFCEF9] to-[#D1BAFA] p-3.5 text-left min-h-[144px] flex items-center justify-end comic-card-shadow hover:-translate-y-0.5 active:scale-[0.98] transition-all group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11]"
            >
              <img
                src="/assets/memes/headphone_cat.png"
                alt="Mèo đeo tai nghe thi thử online"
                referrerPolicy="no-referrer"
                className="absolute left-0 bottom-0 h-[132px] w-auto object-contain select-none pointer-events-none"
              />
              <div className="relative z-10 w-[52%] pl-2 flex flex-col justify-between h-full">
                <div>
                  <h3 className="font-display font-extrabold text-[17px] leading-snug text-[#2C1A11]">
                    Thi thử Online
                  </h3>
                  <p className="mt-1 text-xs leading-snug text-[#493D63]">
                    3 phần chuẩn thi thật: ABCD · Đúng/Sai · Trả lời ngắn
                  </p>
                </div>
                <div className="mt-3 flex justify-end">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#4A1D96] text-white group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                </div>
              </div>
            </button>
          </section>
        </div>

        {/* Right/Secondary Column */}
        <div className="lg:col-span-5 space-y-5 lg:pt-2">
          {/* Thống kê học tập Card with Peeking Cat */}
          <section className="relative pt-10">
            <img
              src="/assets/memes/peeking_cat.png"
              alt="Mèo trắng lấp ló cổ vũ học tập"
              referrerPolicy="no-referrer"
              className="pointer-events-none select-none absolute right-14 sm:right-20 top-0 w-36 sm:w-40 h-auto z-10"
            />
            <div className="relative rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 sm:p-5 comic-card-shadow">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE6CE]">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#D97706]">
                    <BarChart3 className="w-4 h-4 stroke-[2.4]" />
                  </span>
                  <h2 className="font-display font-bold text-[17px] sm:text-lg text-[#2C1A11]">
                    Thống kê học tập
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('achievements')}
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#5B52D6] hover:underline whitespace-nowrap shrink-0 min-h-[36px] px-1"
                >
                  <span>Xem chi tiết</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 pt-3.5 divide-x divide-[#EFE6CE]">
                <div className="flex items-center gap-2 pr-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4F46E5] shrink-0">
                    <ClipboardCheck className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6C5749] truncate">Đề đã làm</p>
                    <p className="font-display font-extrabold text-xl text-[#2C1A11] tabular-nums leading-tight">
                      {studyState.completedExamsCount}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 px-2.5">
                  <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#DC2626] shrink-0">
                    <Target className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6C5749] truncate">Điểm TB</p>
                    <p className="font-display font-extrabold text-xl text-[#2C1A11] tabular-nums leading-tight">
                      {studyState.averageScore.toFixed(1)}
                      <span className="text-xs font-semibold text-[#7E6B5D]"> /10</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-2.5">
                  <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FFEDD5] text-[#EA580C] shrink-0">
                    <Flame className="w-4 h-4 fill-current" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6C5749] truncate">Chuỗi học</p>
                    <p className="font-display font-extrabold text-base sm:text-lg text-[#2C1A11] tabular-nums leading-tight whitespace-nowrap">
                      {studyState.streakDays} ngày
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Hot hôm nay 🔥 */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#FFEDD5] text-[#EA580C]">
                  <Megaphone className="w-4 h-4 stroke-[2.3]" />
                </span>
                <h2 className="font-display font-bold text-[17px] sm:text-lg text-[#2C1A11]">
                  Hot hôm nay 🔥
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCycleQuote}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#5B52D6] hover:underline whitespace-nowrap shrink-0 min-h-[36px] px-1"
              >
                <span>Xem thêm</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCycleQuote}
              title="Nhấn để đổi câu meme truyền động lực"
              className="w-full relative overflow-hidden rounded-3xl border border-[#DFD8DC] bg-[#EAE6EC] min-h-[110px] flex items-center justify-between px-2 sm:px-3 py-2 comic-card-shadow hover:brightness-[0.98] active:scale-[0.99] transition-all text-center group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11]"
            >
              <img
                src="/assets/memes/banner_panda.png"
                alt="Gấu trúc meme giơ ngón cái"
                referrerPolicy="no-referrer"
                className="h-24 sm:h-26 w-auto object-contain shrink-0 select-none"
              />
              <div className="px-1 sm:px-2 flex-1 min-w-0">
                <p className="font-display font-extrabold text-[15px] sm:text-[18px] leading-snug text-[#2C1A11]">
                  {currentQuote.text}
                </p>
                <p className="font-display font-extrabold text-[15px] sm:text-[18px] leading-snug text-[#2C1A11] underline decoration-[#DC2626] decoration-[3px] underline-offset-4">
                  {currentQuote.highlight}
                </p>
                <p className="mt-1.5 text-[11px] text-[#5E5258] line-clamp-1">
                  {currentQuote.subnote}
                </p>
              </div>
              <img
                src="/assets/memes/banner_duck.png"
                alt="Vịt đeo kính râm ngầu"
                referrerPolicy="no-referrer"
                className="h-24 sm:h-26 w-auto object-contain shrink-0 select-none"
              />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
