import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Lock,
  Trophy,
} from 'lucide-react';
import {TIN10_LESSONS} from '../data/tin10Data';
import {TinLesson, UserStudyState} from '../types/study';

interface Tin10OverviewProps {
  studyState: UserStudyState;
  onBack: () => void;
  onSelectLesson: (lesson: TinLesson, initialTab?: 'knowledge' | 'practice') => void;
  onStartTinMockExam: () => void;
}

export const Tin10Overview: React.FC<Tin10OverviewProps> = ({
  studyState,
  onBack,
  onSelectLesson,
  onStartTinMockExam,
}) => {
  const completedCount = TIN10_LESSONS.filter((l) =>
    studyState.completedTinLessonIds.includes(l.id),
  ).length;
  const progressPct = Math.round((completedCount / TIN10_LESSONS.length) * 100);

  return (
    <div className="space-y-4 pb-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#EFE0B4] hero-sunburst pt-3 pb-4 px-3 sm:px-6 comic-card-shadow">
        <div className="relative z-20 flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại Trang chủ"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFDF7] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors shrink-0"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="text-center flex-1">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1A11] leading-none">
              TIN HỌC 10
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-bold text-[#4E3B2F]">
              Kết nối tri thức · Chủ đề 5
            </p>
          </div>

          <div className="relative hidden sm:block shrink-0">
            <div className="bg-white border-2 border-[#3A2318]/30 rounded-2xl px-3 py-1.5 text-xs font-bold text-[#2C1A11] shadow-xs">
              Python không đáng sợ... chắc vậy 💀
            </div>
          </div>
        </div>

        <div className="relative max-w-3xl mx-auto mt-2 flex items-end justify-between gap-2">
          <div className="flex-1 bg-gradient-to-b from-[#FFE57F] to-[#FBD14B] border-2 border-[#3A2318] rounded-[28px] px-4 py-3 sm:px-6 sm:py-4 comic-ribbon-shadow text-center">
            <h2 className="font-display font-extrabold text-lg sm:text-2xl text-[#2C1A11] leading-tight">
              GIẢI QUYẾT VẤN ĐỀ VỚI MÁY TÍNH
            </h2>
            <p className="mt-1 text-[11px] sm:text-sm font-bold text-[#4D3423]">
              Học lý thuyết · Ôn nhanh · Chiến quiz
            </p>
          </div>

          <div className="relative shrink-0 -mr-2">
            <div className="sm:hidden mb-1 bg-white border border-[#3A2318]/25 rounded-xl px-2 py-0.5 text-[10px] font-bold text-[#2C1A11] text-center">
              Python không đáng sợ... 💀
            </div>
            <img
              src="/assets/memes/tin_laptop_cat.png"
              alt="Mèo đeo kính dùng laptop Python"
              referrerPolicy="no-referrer"
              className="w-28 sm:w-40 h-auto object-contain select-none"
            />
          </div>
        </div>
      </section>

      {/* Progress Row */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] px-4 py-3 flex flex-wrap items-center justify-between gap-3 comic-card-shadow">
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] shrink-0">
            <BarChart3 className="w-4 h-4 stroke-[2.4]" />
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#2C1A11] whitespace-nowrap">
            Tiến độ chủ đề
          </span>
          <div className="flex-1 h-3 rounded-full bg-[#EFE7D2] overflow-hidden min-w-[80px]">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
              style={{width: `${Math.max(progressPct, 8)}%`}}
            />
          </div>
          <span className="font-display font-extrabold text-sm text-[#2C1A11] tabular-nums">
            {progressPct}%
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs sm:text-sm font-bold text-[#4E3B2F] tabular-nums">
            {TIN10_LESSONS.length} bài học (tới Bài 17)
          </span>
          <span className="bg-[#FFE57F] border border-[#3A2318] rounded-full px-3 py-1 font-display font-extrabold text-xs text-[#2C1A11]">
            Cày nhẹ vẫn qua
          </span>
        </div>
      </section>

      {/* Lessons List (Strictly up to Bài 17) */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-3 sm:p-4 space-y-2.5 comic-card-shadow">
        {TIN10_LESSONS.map((lesson) => {
          const isCompleted = studyState.completedTinLessonIds.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              className="flex items-center justify-between gap-2.5 rounded-2xl bg-[#FAF4E6] hover:bg-[#F5EBD2] border border-[#EAE0C5] px-3 py-2.5 transition-colors"
            >
              <button
                type="button"
                onClick={() => onSelectLesson(lesson, 'knowledge')}
                className="flex items-center gap-3 min-w-0 flex-1 text-left"
              >
                <img
                  src={lesson.iconImage}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-12 h-8 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-sm sm:text-base text-[#2C1A11] leading-snug">
                    {lesson.title}
                  </p>
                  <p className="text-[11px] text-[#6C5749] flex items-center gap-1.5 mt-0.5">
                    <span>{lesson.theoryBlocks.length} mục lý thuyết</span>
                    <span aria-hidden="true">·</span>
                    <span>10 câu bài tập làm mới</span>
                    {isCompleted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#15803D]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Đã hoàn thành
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectLesson(lesson, 'knowledge')}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-full bg-[#FFF7E2] border border-[#DFC994] text-xs font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Tổng kiến thức</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        <div className="rounded-2xl bg-[#F6EFE0] border border-dashed border-[#D6C6A1] px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-[#6C5749]">
          <Lock className="w-4 h-4 shrink-0 text-[#9A7B4F]" />
          <span>
            Đang hiển thị tới <strong>Bài 17 (Biến và lệnh gán)</strong> theo đúng tiến độ học của bạn. Các bài từ Bài 18 trở đi tạm ẩn.
          </span>
        </div>
      </section>

      {/* Bottom Purple THI THỬ ONLINE Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#C7B3EE] bg-gradient-to-r from-[#DFD1FA] via-[#EDE5FD] to-[#E6DAFB] p-3.5 sm:p-4 comic-card-shadow">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/memes/tin_sweat_guy.png"
              alt="Học sinh tập trung làm bài thi thử Python"
              referrerPolicy="no-referrer"
              className="w-28 sm:w-36 h-auto object-contain shrink-0 -ml-2 -mb-3 select-none"
            />
            <div className="min-w-0">
              <span className="inline-block bg-[#FCD559] px-3 py-0.5 rounded-xl font-display font-extrabold text-lg sm:text-xl text-[#2C1A11]">
                THI THỬ ONLINE (3 PHẦN)
              </span>
              <p className="mt-1 text-xs sm:text-sm font-semibold text-[#3F2E56]">
                Trắc nghiệm ABCD · Đúng/Sai · Trả lời ngắn (Tới Bài 17) · Tự làm mới mã đề
              </p>
              <button
                type="button"
                onClick={onStartTinMockExam}
                className="mt-2.5 inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-display font-extrabold text-xs sm:text-sm shadow-sm hover:brightness-110 transition-all"
              >
                <span>VÀO THI NGAY</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between gap-2 pt-2 md:pt-0 border-t md:border-t-0 md:border-l border-[#C9B6EC] md:pl-4 shrink-0">
            <div className="flex items-center gap-2">
              <div>
                <p className="text-xs font-semibold text-[#493D63]">Điểm gần nhất:</p>
                <p className="font-display font-extrabold text-2xl text-[#6D28D9] tabular-nums leading-none">
                  {studyState.lastTinMockScore.toFixed(1)}
                  <span className="text-sm text-[#493D63]">/10</span>
                </p>
              </div>
              <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-[#FEF3C7] text-[#D97706] border border-[#FCD34D]">
                <Trophy className="w-5 h-5" />
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectLesson(TIN10_LESSONS[1], 'practice')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-[#D4C4F1] text-xs font-bold text-[#2C1A11] hover:bg-[#FAF1D6] transition-colors whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#6D28D9]" />
              <span>Luyện đề theo bài</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
