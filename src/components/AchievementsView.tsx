import React from 'react';
import {Award, ClipboardCheck, Flame, Lock, Target} from 'lucide-react';
import {STUDY_TOPICS, SUBJECTS, SUBJECT_MAP} from '../data/studyData';
import {UserStudyState} from '../types/study';

interface AchievementsViewProps {
  studyState: UserStudyState;
  onPracticeSubject: (subjectId: typeof SUBJECTS[number]['id']) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  studyState,
  onPracticeSubject,
}) => {
  const memeBadges = [
    {
      id: 'badge-cat',
      title: 'Mèo Kính Đen',
      desc: 'Hoàn thành từ 10 đề trở lên',
      image: '/assets/memes/hero_cat.png',
      unlocked: studyState.completedExamsCount >= 10,
    },
    {
      id: 'badge-kid',
      title: 'Chiến Thần Băng Đỏ',
      desc: 'Giữ chuỗi học tập tối thiểu 3 ngày',
      image: '/assets/memes/study_kid.png',
      unlocked: studyState.streakDays >= 3,
    },
    {
      id: 'badge-duck',
      title: 'Vịt Ngầu Lòi 8+',
      desc: 'Đạt điểm trung bình từ 8.0 trở lên',
      image: '/assets/memes/banner_duck.png',
      unlocked: studyState.averageScore >= 8.0,
    },
    {
      id: 'badge-doge',
      title: 'Doge Cơ Bắp 5 Môn',
      desc: 'Kích hoạt đủ 5 môn Toán, Lý, Hóa, Sinh, Tin',
      image: '/assets/memes/subject_physics.png',
      unlocked: studyState.activeSubjects.length === 5,
    },
  ];

  return (
    <div className="space-y-5 pb-4">
      {/* Top Overview */}
      <section className="rounded-3xl bg-[#FFFDF7] border border-[#E8DEC3] p-5 comic-card-shadow">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1A11]">
              Thành tích &amp; Tiến độ ôn tập
            </h1>
            <p className="text-xs sm:text-sm text-[#6C5749] mt-0.5">
              Theo dõi phong độ làm đề và bộ sưu tập huy hiệu meme của {studyState.nickname}.
            </p>
          </div>
          <img
            src="/assets/memes/peeking_cat.png"
            alt="Mèo cổ vũ thành tích"
            referrerPolicy="no-referrer"
            className="hidden sm:block w-28 h-auto object-contain shrink-0"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#FAF4E1] border border-[#EAE0C5] p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs text-[#6C5749]">Tổng đề đã làm</p>
              <p className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                {studyState.completedExamsCount} đề
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF4E1] border border-[#EAE0C5] p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs text-[#6C5749]">Điểm trung bình</p>
              <p className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                {studyState.averageScore.toFixed(1)} / 10
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF4E1] border border-[#EAE0C5] p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#FFEDD5] text-[#EA580C] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 fill-current" />
            </span>
            <div>
              <p className="text-xs text-[#6C5749]">Chuỗi học liên tiếp</p>
              <p className="font-display font-extrabold text-2xl text-[#2C1A11] tabular-nums">
                {studyState.streakDays} ngày
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Per-Subject Mastery */}
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 comic-card-shadow">
          <h2 className="font-display font-bold text-lg text-[#2C1A11] mb-4">
            Tiến độ từng môn trong tổ hợp
          </h2>
          <div className="space-y-3.5">
            {SUBJECTS.map((subject) => {
              const totalTopics = STUDY_TOPICS.filter((t) => t.subjectId === subject.id).length;
              const masteredCount = STUDY_TOPICS.filter(
                (t) => t.subjectId === subject.id && studyState.masteredTopicIds.includes(t.id),
              ).length;
              const subjectAttempts = studyState.attempts.filter(
                (a) => a.subjectId === subject.id,
              );
              const pct = Math.min(
                100,
                Math.round(
                  ((masteredCount + subjectAttempts.length * 0.5) / Math.max(1, totalTopics)) * 65 +
                    25,
                ),
              );

              return (
                <div
                  key={subject.id}
                  className="rounded-2xl bg-[#FAF5E6] border border-[#EAE0C5] p-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={subject.image}
                        alt={subject.fullName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-xl object-cover border shrink-0"
                        style={{borderColor: subject.cardBorder}}
                      />
                      <div className="min-w-0">
                        <p className="font-display font-bold text-base text-[#2C1A11]">
                          {subject.fullName}
                        </p>
                        <p className="text-xs text-[#6C5749] tabular-nums">
                          Nắm vững {masteredCount}/{totalTopics} chuyên đề · Độ sẵn sàng {pct}%
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPracticeSubject(subject.id)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E5D8B8] text-xs font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors whitespace-nowrap shrink-0"
                    >
                      Ôn thêm
                    </button>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full rounded-full bg-white border border-[#E6DAC0] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{width: `${pct}%`, backgroundColor: subject.accentText}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Meme Badges & History */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 comic-card-shadow">
            <div className="flex items-center gap-2 mb-3.5">
              <Award className="w-5 h-5 text-[#D97706]" />
              <h2 className="font-display font-bold text-lg text-[#2C1A11]">
                Huy hiệu Meme
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {memeBadges.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-3 text-center transition-opacity ${
                    badge.unlocked
                      ? 'bg-[#FAF4E1] border-[#3A2318]/25'
                      : 'bg-[#F5EFE0]/60 border-[#E8DEC3] opacity-60'
                  }`}
                >
                  <div className="relative w-14 h-14 mx-auto rounded-2xl overflow-hidden bg-white border border-[#E6DAC0]">
                    <img
                      src={badge.image}
                      alt={badge.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {!badge.unlocked && (
                      <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white">
                        <Lock className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 font-display font-bold text-xs text-[#2C1A11]">
                    {badge.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6C5749] leading-tight">{badge.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 comic-card-shadow">
            <h2 className="font-display font-bold text-lg text-[#2C1A11] mb-3">
              Lịch sử làm bài gần đây
            </h2>
            <div className="divide-y divide-[#EFE6CE]">
              {studyState.attempts.slice(0, 5).map((attempt) => {
                const subLabel =
                  attempt.subjectId === 'mixed'
                    ? 'Tổng hợp'
                    : SUBJECT_MAP[attempt.subjectId].shortName;
                return (
                  <div
                    key={attempt.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#2C1A11] truncate">{attempt.title}</p>
                      <p className="text-[11px] text-[#6C5749]">
                        {subLabel} · {attempt.correctCount}/{attempt.totalCount} câu ·{' '}
                        {attempt.completedAt}
                      </p>
                    </div>
                    <span className="font-display font-extrabold text-sm text-[#2C1A11] tabular-nums shrink-0">
                      {attempt.score.toFixed(1)}đ
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
