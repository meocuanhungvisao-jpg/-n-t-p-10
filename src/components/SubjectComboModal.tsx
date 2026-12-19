import React from 'react';
import {Check, X} from 'lucide-react';
import {SUBJECTS} from '../data/studyData';
import {SubjectId} from '../types/study';

interface SubjectComboModalProps {
  isOpen: boolean;
  activeSubjects: SubjectId[];
  onToggleSubject: (subjectId: SubjectId) => void;
  onClose: () => void;
}

export const SubjectComboModal: React.FC<SubjectComboModalProps> = ({
  isOpen,
  activeSubjects,
  onToggleSubject,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="combo-modal-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] p-5 shadow-2xl">
        <div className="w-10 h-1.5 bg-[#E5D8B8] rounded-full mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="combo-modal-title" className="font-display font-extrabold text-xl text-[#2C1A11]">
              Chỉnh sửa tổ hợp môn
            </h2>
            <p className="text-xs text-[#6C5749] mt-0.5">
              Chọn các môn bạn muốn ưu tiên ôn tập Chuyên lớp 10 (tối thiểu 1 môn).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex items-center justify-center w-10 h-10 rounded-xl hover:bg-[#F4EAD0] text-[#2C1A11]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {SUBJECTS.map((subject) => {
            const isSelected = activeSubjects.includes(subject.id);
            const isLastSelected = isSelected && activeSubjects.length === 1;
            return (
              <button
                key={subject.id}
                type="button"
                disabled={isLastSelected}
                onClick={() => onToggleSubject(subject.id)}
                className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-colors text-left ${
                  isSelected
                    ? 'bg-white border-[#3A2318]'
                    : 'bg-[#FAF3DF]/60 border-[#E8DEC3] opacity-75 hover:opacity-100'
                } ${isLastSelected ? 'cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border"
                    style={{backgroundColor: subject.cardBg, borderColor: subject.cardBorder}}
                  >
                    <img
                      src={subject.image}
                      alt={subject.fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base text-[#2C1A11]">
                      {subject.shortName}
                    </p>
                    <p className="text-xs text-[#6C5749] truncate">{subject.tagline}</p>
                  </div>
                </div>

                <span
                  className={`flex items-center justify-center w-7 h-7 rounded-full border shrink-0 ${
                    isSelected
                      ? 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11]'
                      : 'bg-white border-[#D6C8A9] text-transparent'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-12 rounded-2xl bg-[#3A2318] text-white font-display font-bold text-base hover:bg-[#2C1A11] transition-colors"
        >
          Lưu tổ hợp môn
        </button>
      </div>
    </div>
  );
};
