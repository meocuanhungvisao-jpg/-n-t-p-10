import React, {useMemo} from 'react';
import {BookOpen, Clock, Play, Sparkles, Timer} from 'lucide-react';
import {generateFreshTopicQuestions} from '../data/questionGenerator';
import {STUDY_TOPICS, SUBJECTS, SUBJECT_MAP} from '../data/studyData';
import {PracticeMode, Question, StudyTopic, SubjectId} from '../types/study';

interface ExamsHubViewProps {
  selectedSubject: SubjectId | 'all';
  selectedMode: PracticeMode;
  masteredTopicIds: string[];
  onChangeSubject: (subject: SubjectId | 'all') => void;
  onChangeMode: (mode: PracticeMode) => void;
  onOpenMath10: () => void;
  onOpenTin10: () => void;
  onOpenHoa10: () => void;
  onStartRealMockExam: (subjectId: SubjectId | 'mixed') => void;
  onStartQuiz: (config: {
    title: string;
    mode: 'topic' | 'mock';
    subjectId: SubjectId | 'mixed';
    topicId?: string;
    questions: Question[];
    timeLimitSeconds?: number;
  }) => void;
}

export const ExamsHubView: React.FC<ExamsHubViewProps> = ({
  selectedSubject,
  selectedMode,
  masteredTopicIds,
  onChangeSubject,
  onChangeMode,
  onOpenMath10,
  onOpenTin10,
  onOpenHoa10,
  onStartRealMockExam,
  onStartQuiz,
}) => {
  const filteredTopics = useMemo(() => {
    if (selectedSubject === 'all') return STUDY_TOPICS;
    return STUDY_TOPICS.filter((t) => t.subjectId === selectedSubject);
  }, [selectedSubject]);

  const handleStartTopicQuiz = (topic: StudyTopic) => {
    const questions = generateFreshTopicQuestions(topic.subjectId, topic.id, 10);
    onStartQuiz({
      title: `Luyện đề: ${topic.title}`,
      mode: 'topic',
      subjectId: topic.subjectId,
      topicId: topic.id,
      questions,
    });
  };

  const handleStartMockExam = (subjectId: SubjectId | 'mixed') => {
    onStartRealMockExam(subjectId);
  };

  return (
    <div className="space-y-5 pb-4">
      {/* Header Banner */}
      <section className="rounded-3xl bg-[#FFFDF7] border border-[#E8DEC3] p-4 sm:p-5 comic-card-shadow">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1A11]">
              Kho ôn tập &amp; Đề thi Chuyên 10
            </h1>
            <p className="text-xs sm:text-sm text-[#6C5749] mt-0.5">
              Chọn môn trong tổ hợp Toán học · Lý · Hóa · Sinh · Tin để luyện bộ 10 câu hỏi mới hoặc thi thử 3 phần chuẩn thi thật.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleStartMockExam(selectedSubject === 'all' ? 'mixed' : selectedSubject)}
            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] font-display font-bold text-sm text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap shrink-0"
          >
            <Timer className="w-4 h-4" />
            <span>Thi thử 3 phần</span>
          </button>
        </div>

        {/* Mode Segmented Control */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 p-1 bg-[#F5EDD6] rounded-2xl">
          <button
            type="button"
            onClick={() => onChangeMode('topic')}
            className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap truncate ${
              selectedMode === 'topic'
                ? 'bg-white text-[#2C1A11] shadow-xs'
                : 'text-[#6C5749] hover:text-[#2C1A11]'
            }`}
          >
            Luyện chuyên đề
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('mock')}
            className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap truncate ${
              selectedMode === 'mock'
                ? 'bg-white text-[#2C1A11] shadow-xs'
                : 'text-[#6C5749] hover:text-[#2C1A11]'
            }`}
          >
            Thi thử Online
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('formulas')}
            className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap truncate ${
              selectedMode === 'formulas'
                ? 'bg-white text-[#2C1A11] shadow-xs'
                : 'text-[#6C5749] hover:text-[#2C1A11]'
            }`}
          >
            Công thức nhanh
          </button>
        </div>

        {/* Subject Filter Tabs */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onChangeSubject('all')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              selectedSubject === 'all'
                ? 'bg-[#3A2318] border-[#3A2318] text-white'
                : 'bg-white border-[#E4D7B7] text-[#4E3B2F] hover:bg-[#FAF1D6]'
            }`}
          >
            Tất cả 5 môn
          </button>
          {SUBJECTS.map((sub) => {
            const active = selectedSubject === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onChangeSubject(sub.id)}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#3A2318] border-[#3A2318] text-white'
                    : 'bg-white border-[#E4D7B7] text-[#2C1A11] hover:bg-[#FAF1D6]'
                }`}
              >
                <img
                  src={sub.image}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-md object-cover"
                />
                <span>{sub.shortName}</span>
              </button>
            );
          })}
        </div>
      </section>

      {(selectedSubject === 'all' || selectedSubject === 'toan') && (
        <section className="rounded-3xl border-2 border-[#3A2318] bg-gradient-to-r from-[#EBF4FF] via-[#FFFDF7] to-[#FEF3C7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 comic-card-shadow">
          <div className="flex items-center gap-3">
            <img
              src="/assets/memes/subject_math.png"
              alt="Toán 10 Kết nối tri thức"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-[#A9CBFA] shrink-0"
            />
            <div>
              <p className="text-xs font-bold text-[#1D4ED8]">
                Lộ trình SGK Kết nối tri thức với cuộc sống
              </p>
              <h2 className="font-display font-extrabold text-lg text-[#2C1A11]">
                Toán 10 — Tập 1 &amp; Tập 2 (9 Chương · 27 Bài học)
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMath10}
            className="h-10 px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap shrink-0"
          >
            Mở lộ trình Toán 10
          </button>
        </section>
      )}

      {(selectedSubject === 'all' || selectedSubject === 'tin') && (
        <section className="rounded-3xl border-2 border-[#3A2318] bg-gradient-to-r from-[#FFF5EA] via-[#FFFDF7] to-[#EDE9FE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 comic-card-shadow">
          <div className="flex items-center gap-3">
            <img
              src="/assets/memes/subject_cs.png"
              alt="Tin học 10 Kết nối tri thức"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-[#F6C08E] shrink-0"
            />
            <div>
              <p className="text-xs font-bold text-[#C2410C]">
                Kết nối tri thức · Chủ đề 5 (Tới Bài 17)
              </p>
              <h2 className="font-display font-extrabold text-lg text-[#2C1A11]">
                Tin học 10 — Python &amp; Biến và lệnh gán (Bài 16 – 17)
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenTin10}
            className="h-10 px-4 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap shrink-0"
          >
            Mở lộ trình Tin 10
          </button>
        </section>
      )}

      {(selectedSubject === 'all' || selectedSubject === 'hoa') && (
        <section className="rounded-3xl border-2 border-[#3A2318] bg-gradient-to-r from-[#ECFDF5] via-[#FFFDF7] to-[#DCFCE7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 comic-card-shadow">
          <div className="flex items-center gap-3">
            <img
              src="/assets/memes/subject_chemistry.png"
              alt="Hóa học 10 Đề cương cuối HK1"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-[#86EFAC] shrink-0"
            />
            <div>
              <p className="text-xs font-bold text-[#15803D]">
                Đề cương CK1 THCS–THPT Suối Nho · Đề ngẫu nhiên không trùng
              </p>
              <h2 className="font-display font-extrabold text-lg text-[#2C1A11]">
                Hóa học 10 — Tạo đề thi THPT 4 phần (3đ – 2đ – 2đ – 3đ)
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenHoa10}
            className="h-10 px-4 rounded-xl bg-[#15803D] border-2 border-[#3A2318] text-xs font-extrabold text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
          >
            Mở khu Hóa 10 CK1
          </button>
        </section>
      )}

      {/* Content Area by Mode */}
      {selectedMode === 'topic' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((topic) => {
            const subject = SUBJECT_MAP[topic.subjectId];
            const isMastered = masteredTopicIds.includes(topic.id);

            return (
              <article
                key={topic.id}
                className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 flex flex-col justify-between comic-card-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={subject.image}
                        alt={subject.fullName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-cover border shrink-0"
                        style={{borderColor: subject.cardBorder}}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs text-[#6C5749]">
                          <span className="font-bold" style={{color: subject.accentText}}>
                            {subject.shortName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{topic.difficulty}</span>
                          {isMastered && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#15803D]">Đã nắm vững</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#2C1A11] leading-snug">
                          {topic.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#5B483C] leading-relaxed">
                    {topic.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EFE6CE] flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#6C5749] tabular-nums">
                    10 câu làm mới tự động · {topic.formulas.length} công thức
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStartTopicQuiz(topic)}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#FCD559] border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#F7C63C] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ôn tập ngay</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selectedMode === 'mock' && (
        <section className="space-y-4">
          {/* Featured Mixed Mock Exam */}
          <article className="rounded-3xl border-2 border-[#3A2318] bg-gradient-to-br from-[#F3EBFF] via-[#E9DCFC] to-[#DFCEF9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 comic-card-shadow">
            <div className="flex items-center gap-4">
              <img
                src="/assets/memes/headphone_cat.png"
                alt="Mèo đeo tai nghe thi thử"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-2xl object-cover border border-[#CBB5F2] shrink-0"
              />
              <div>
                <p className="text-xs font-bold text-[#5B21B6]">
                  Chuẩn cấu trúc 3 phần · 25 phút · Làm mới mã đề
                </p>
                <h2 className="font-display font-extrabold text-xl text-[#2C1A11]">
                  Thi thử Online Tổ hợp KHTN &amp; Tin (Giao diện như thi thật)
                </h2>
                <p className="text-xs sm:text-sm text-[#493D63] mt-0.5">
                  Đầy đủ Phần I (ABCD), Phần II (Đúng/Sai), Phần III (Trả lời ngắn) + Phiếu trả lời &amp; Nhận đề mới.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleStartMockExam('mixed')}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-2xl bg-[#4A1D96] text-white font-display font-bold text-sm hover:bg-[#3B147A] transition-colors whitespace-nowrap shrink-0"
            >
              <Clock className="w-4 h-4" />
              <span>Vào phòng thi thử</span>
            </button>
          </article>

          {/* Per-subject Mock Exams */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SUBJECTS.filter((s) => selectedSubject === 'all' || s.id === selectedSubject).map(
              (subject) => {
                return (
                  <article
                    key={subject.id}
                    className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 flex flex-col justify-between comic-card-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-14 h-14 rounded-2xl overflow-hidden border shrink-0"
                        style={{backgroundColor: subject.cardBg, borderColor: subject.cardBorder}}
                      >
                        <img
                          src={subject.image}
                          alt={subject.fullName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-[#2C1A11]">
                          Đề thi thử {subject.shortName}
                        </h3>
                        <p className="text-xs text-[#6C5749] tabular-nums">
                          3 phần: ABCD · Đúng/Sai · Trả lời ngắn · 15 phút
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-[#5B483C] italic">“{subject.memeCaption}”</p>

                    <button
                      type="button"
                      onClick={() => handleStartMockExam(subject.id)}
                      className="mt-4 w-full h-10 rounded-xl bg-white border border-[#3A2318] text-xs font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors"
                    >
                      Nhận đề thi {subject.shortName}
                    </button>
                  </article>
                );
              },
            )}
          </div>
        </section>
      )}

      {selectedMode === 'formulas' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((topic) => {
            const subject = SUBJECT_MAP[topic.subjectId];
            return (
              <article
                key={topic.id}
                className="rounded-3xl bg-[#FFFDF8] border border-[#E8DEC3] p-4 space-y-3 comic-card-shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="flex items-center justify-center w-8 h-8 rounded-xl shrink-0"
                      style={{backgroundColor: subject.cardBg}}
                    >
                      <BookOpen className="w-4 h-4 text-[#2C1A11]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold" style={{color: subject.accentText}}>
                        {subject.fullName}
                      </p>
                      <h3 className="font-display font-bold text-base text-[#2C1A11] truncate">
                        {topic.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartTopicQuiz(topic)}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF1D6] text-xs font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors whitespace-nowrap shrink-0"
                  >
                    Luyện tập
                  </button>
                </div>

                <div className="space-y-2.5">
                  {topic.formulas.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-2xl bg-[#FAF5E6] border border-[#EAE0C5] p-3"
                    >
                      <p className="text-xs font-bold text-[#2C1A11]">{f.title}</p>
                      <p className="mt-1 font-mono text-xs sm:text-[13px] font-bold text-[#1E3A8A] bg-white rounded-xl px-2.5 py-2 border border-[#E6DAC0] overflow-x-auto">
                        {f.expression}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#5B483C] flex items-start gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                        <span>{f.tip}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
