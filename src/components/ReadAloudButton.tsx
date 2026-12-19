import React from 'react';
import {Loader2, Pause, Volume2} from 'lucide-react';
import {useTts} from '../context/TtsContext';

interface ReadAloudButtonProps {
  trackId: string;
  title: string;
  text: string;
  label?: string;
  size?: 'xs' | 'sm';
  className?: string;
}

export const ReadAloudButton: React.FC<ReadAloudButtonProps> = ({
  trackId,
  title,
  text,
  label = 'Nghe đọc',
  size = 'xs',
  className = '',
}) => {
  const {status, currentTrack, selectedVoice, speak} = useTts();

  const isThisTrack = currentTrack?.id === trackId;
  const isLoading = isThisTrack && status === 'loading';
  const isPlaying = isThisTrack && status === 'playing';
  const isPaused = isThisTrack && status === 'paused';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    void speak({id: trackId, title, text});
  };

  const sizeClasses =
    size === 'sm'
      ? 'min-h-[38px] px-3.5 py-1.5 text-xs gap-1.5'
      : 'min-h-[32px] px-2.5 py-1 text-[11px] gap-1.5';

  let stateClasses =
    'bg-[#FFFDF7] border-[#3A2318]/25 text-[#2C1A11] hover:bg-[#FEF3C7] hover:border-[#3A2318]';
  if (isLoading) {
    stateClasses = 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]';
  } else if (isPlaying) {
    stateClasses = 'bg-[#FCD559] border-[#3A2318] text-[#2C1A11] shadow-xs';
  } else if (isPaused) {
    stateClasses = 'bg-[#EDE9FE] border-[#7C3AED] text-[#4C1D95]';
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${isPlaying ? 'Tạm dừng' : label} (${selectedVoice.name})`}
      title={`Đọc bằng giọng ${selectedVoice.name}`}
      className={`inline-flex items-center justify-center rounded-full border font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${sizeClasses} ${stateClasses} ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>Đang tạo giọng...</span>
        </>
      ) : isPlaying ? (
        <>
          <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
          <span>Đang đọc · Tạm dừng</span>
        </>
      ) : isPaused ? (
        <>
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span>Nghe tiếp</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
