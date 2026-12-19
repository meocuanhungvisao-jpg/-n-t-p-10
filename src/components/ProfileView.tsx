import React, {useState} from 'react';
import {Headphones, Moon, RotateCcw, Save, SlidersHorizontal, Sun, UserCheck} from 'lucide-react';
import {useTheme} from '../context/ThemeContext';
import {useTts} from '../context/TtsContext';
import {SUBJECTS} from '../data/studyData';
import {SubjectId, UserStudyState} from '../types/study';

interface ProfileViewProps {
  studyState: UserStudyState;
  onUpdateProfile: (patch: Partial<UserStudyState>) => void;
  onToggleSubject: (subjectId: SubjectId) => void;
  onResetProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  studyState,
  onUpdateProfile,
  onToggleSubject,
  onResetProgress,
}) => {
  const {selectedVoice, playbackRate, setIsDrawerOpen} = useTts();
  const {theme, setTheme} = useTheme();
  const [nickname, setNickname] = useState(studyState.nickname);
  const [targetTrack, setTargetTrack] = useState(studyState.targetTrack);
  const [dailyGoal, setDailyGoal] = useState(studyState.dailyGoal);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      nickname: nickname.trim() || 'Chiến thần Chuyên 10',
      targetTrack: targetTrack.trim() || 'Tổ hợp KHTN & Tin học',
      dailyGoal: Math.max(5, Math.min(60, dailyGoal)),
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-4">
      <section className="rounded-3xl bg-[#FFFDF7] border border-[#E8DEC3] p-5 comic-card-shadow">
        <div className="flex items-center gap-4">
          <img
            src="/assets/memes/hero_cat.png"
            alt="Ảnh đại diện học sinh"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-2xl object-cover bg-[#FAF2DC] border-2 border-[#3A2318] shrink-0"
          />
          <div>
            <h1 className="font-display font-extrabold text-2xl text-[#2C1A11]">
              {studyState.nickname}
            </h1>
            <p className="text-xs sm:text-sm text-[#6C5749]">{studyState.targetTrack}</p>
            <p className="mt-1 text-xs font-semibold text-[#4D3423] tabular-nums">
              Mục tiêu mỗi ngày: {studyState.dailyGoal} câu · Chuỗi {studyState.streakDays} ngày
            </p>
          </div>
        </div>
      </section>

      {/* Theme Appearance Card */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 comic-card-shadow">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-[#FAF1D6] border border-[#DECFA9] text-[#2C1A11] shrink-0">
            {theme === 'dark' ? <Moon className="w-5 h-5 text-[#FCD559]" /> : <Sun className="w-5 h-5 text-[#D97706]" />}
          </span>
          <div>
            <h2 className="font-display font-bold text-base text-[#2C1A11]">
              Giao diện Sáng / Tối
            </h2>
            <p className="text-xs text-[#6C5749]">
              {theme === 'dark'
                ? 'Đang bật chế độ tối dịu mắt để ôn thi buổi đêm.'
                : 'Đang bật chế độ giấy sáng ấm áp truyền thống.'}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F5EDD6] shrink-0">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              theme === 'light'
                ? 'bg-[#FCD559] text-[#2C1A11] shadow-xs'
                : 'text-[#6C5749] hover:text-[#2C1A11]'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>Sáng</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              theme === 'dark'
                ? 'bg-[#3A2318] text-white shadow-xs'
                : 'text-[#6C5749] hover:text-[#2C1A11]'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>Tối</span>
          </button>
        </div>
      </section>

      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 space-y-4 comic-card-shadow"
      >
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-[#2C1A11]" />
          <h2 className="font-display font-bold text-lg text-[#2C1A11]">
            Thông tin ôn thi Chuyên lớp 10
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-bold text-[#4E3B2F]">Biệt danh học tập</span>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-white border border-[#DECFA9] text-sm font-medium text-[#2C1A11] focus:outline-2 focus:outline-[#3A2318]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-[#4E3B2F]">Mục tiêu lớp Chuyên</span>
            <input
              type="text"
              value={targetTrack}
              onChange={(e) => setTargetTrack(e.target.value)}
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-white border border-[#DECFA9] text-sm font-medium text-[#2C1A11] focus:outline-2 focus:outline-[#3A2318]"
            />
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-bold text-[#4E3B2F]">
            <span>Mục tiêu câu hỏi mỗi ngày</span>
            <span className="tabular-nums text-sm text-[#2C1A11]">{dailyGoal} câu</span>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={dailyGoal}
            onChange={(e) => setDailyGoal(Number(e.target.value))}
            className="mt-2 w-full accent-[#3A2318]"
          />
        </div>

        <label className="flex items-center justify-between gap-3 pt-2 border-t border-[#EFE6CE] cursor-pointer">
          <div>
            <span className="text-sm font-bold text-[#2C1A11] block">
              Hiển thị phản ứng Meme khi chấm điểm
            </span>
            <span className="text-xs text-[#6C5749]">
              Bật để Mèo Kính Đen, Doge và Gấu Trúc cổ vũ sau mỗi bài thi.
            </span>
          </div>
          <input
            type="checkbox"
            checked={studyState.showMemeReactions}
            onChange={(e) => onUpdateProfile({showMemeReactions: e.target.checked})}
            className="w-5 h-5 accent-[#3A2318] rounded"
          />
        </label>

        <div className="flex items-center justify-between gap-3 pt-2">
          {savedToast ? (
            <span className="text-xs font-bold text-[#15803D]">Đã lưu cài đặt thành công!</span>
          ) : (
            <span className="text-xs text-[#6C5749]">Dữ liệu tự động lưu trên trình duyệt.</span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Lưu thay đổi</span>
          </button>
        </div>
      </form>

      {/* Active Subject Combo quick toggles */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 space-y-3 comic-card-shadow">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-[#2C1A11]" />
          <h2 className="font-display font-bold text-lg text-[#2C1A11]">
            Tổ hợp 5 môn đang bật
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {SUBJECTS.map((sub) => {
            const active = studyState.activeSubjects.includes(sub.id);
            const isLast = active && studyState.activeSubjects.length === 1;
            return (
              <button
                key={sub.id}
                type="button"
                disabled={isLast}
                onClick={() => onToggleSubject(sub.id)}
                className={`p-2.5 rounded-2xl border text-center transition-colors ${
                  active
                    ? 'bg-white border-[#3A2318]'
                    : 'bg-[#FAF4E1]/60 border-[#E8DEC3] opacity-60'
                }`}
              >
                <img
                  src={sub.image}
                  alt={sub.shortName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 mx-auto rounded-xl object-cover"
                />
                <p className="mt-1.5 font-display font-bold text-xs text-[#2C1A11]">
                  {sub.shortName}
                </p>
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-[#EFE6CE] flex justify-end">
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#E5D8B8] text-xs font-bold text-[#6C5749] hover:text-[#DC2626] hover:border-[#FCA5A5] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại thống kê mặc định</span>
          </button>
        </div>
      </section>

      {/* AI Voice Preference Card */}
      <section className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 comic-card-shadow">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-[#FCD559] border border-[#3A2318] text-[#2C1A11] shrink-0">
            <Headphones className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display font-bold text-base text-[#2C1A11]">
              Giọng đọc văn bản AI thuần Việt
            </h2>
            <p className="text-xs text-[#6C5749]">
              Đang chọn: <strong className="text-[#2C1A11]">{selectedVoice.name}</strong> ({selectedVoice.toneTag}) · Tốc độ {playbackRate}x
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="h-10 px-4 rounded-xl bg-[#3A2318] text-xs font-bold text-white hover:bg-[#2C1A11] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Đổi giọng &amp; Đọc thử
        </button>
      </section>
    </div>
  );
};
