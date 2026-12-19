import React, {useState} from 'react';
import {
  Check,
  Headphones,
  Loader2,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {PlaybackSpeed, useTts} from '../context/TtsContext';
import {AI_VIETNAMESE_VOICES} from '../data/ttsVoices';

const SPEED_OPTIONS: {value: PlaybackSpeed; label: string}[] = [
  {value: 0.85, label: '0.85x Chậm'},
  {value: 1, label: '1.0x Chuẩn'},
  {value: 1.15, label: '1.15x Nhanh nhẹ'},
  {value: 1.3, label: '1.3x Tốc độ'},
];

const SAMPLE_TEXTS = [
  {
    label: 'Tin 10 · Lệnh gán (=) vs (==)',
    text: 'Trong Python, một dấu bằng là lệnh gán để lưu giá trị vào biến, ví dụ x bằng 5. Còn hai dấu bằng là phép so sánh bằng, trả về Đúng hoặc Sai.',
  },
  {
    label: 'Toán 10 · Mệnh đề P ⇒ Q',
    text: 'Mệnh đề kéo theo P suy ra Q chỉ sai khi P đúng và Q sai. Trong mọi trường hợp còn lại, mệnh đề kéo theo đều đúng.',
  },
  {
    label: 'Hóa 10 · Cấu hình electron',
    text: 'Nguyên tử trung hòa về điện nên số proton bằng số electron và bằng số hiệu nguyên tử Z. Lớp electron ngoài cùng quyết định tính chất hóa học cơ bản của nguyên tố.',
  },
];

export const TtsPlayerBar: React.FC = () => {
  const {
    engineMode,
    setEngineMode,
    browserViVoices,
    selectedBrowserVoiceURI,
    setSelectedBrowserVoiceURI,
    selectedVoiceId,
    selectedVoice,
    setSelectedVoiceId,
    playbackRate,
    setPlaybackRate,
    status,
    currentTrack,
    progress,
    error,
    clearError,
    isDrawerOpen,
    setIsDrawerOpen,
    speak,
    togglePlayPause,
    stop,
  } = useTts();

  const [customText, setCustomText] = useState(SAMPLE_TEXTS[0].text);

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.findIndex((s) => s.value === playbackRate);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(next.value);
  };

  const handleReadCustomText = () => {
    if (!customText.trim()) return;
    void speak({
      id: `custom-${Date.now()}`,
      title: 'Đọc văn bản tùy chọn',
      text: customText,
    });
  };

  const handleSwitchToBrowserFree = () => {
    const trackToRetry = currentTrack;
    setEngineMode('browser');
    if (trackToRetry) {
      window.setTimeout(() => {
        void speak({
          id: `${trackToRetry.id}-browser`,
          title: trackToRetry.title,
          text: trackToRetry.text,
          voiceIdOverride: trackToRetry.voiceId,
        });
      }, 50);
    }
  };

  return (
    <>
      {/* Floating Compact Player / Launcher */}
      <div className="fixed bottom-20 md:bottom-5 right-3 sm:right-6 z-40 flex flex-col items-end gap-2 pointer-events-none">
        {status === 'idle' && !currentTrack ? (
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Mở trình đọc văn bản và chọn giọng AI"
            className="pointer-events-auto inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#3A2318] border-2 border-[#FCD559] text-white shadow-lg hover:bg-[#2C1A11] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Headphones className="w-4 h-4 text-[#FCD559] shrink-0" />
            <span className="text-xs font-extrabold whitespace-nowrap">
              Nghe đọc AI · {selectedVoice.shortName}
            </span>
          </button>
        ) : (
          <div className="pointer-events-auto w-[calc(100vw-24px)] sm:w-[388px] rounded-2xl bg-[#FFFDF7] border-2 border-[#3A2318] shadow-2xl overflow-hidden">
            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-[#EFE6CE]">
              <div
                className="h-full bg-[#FCD559] transition-all duration-200"
                style={{width: `${status === 'loading' ? 35 : progress}%`}}
              />
            </div>

            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    disabled={status === 'loading'}
                    onClick={
                      status === 'error' && currentTrack
                        ? () =>
                            void speak({
                              id: currentTrack.id,
                              title: currentTrack.title,
                              text: currentTrack.text,
                              voiceIdOverride: currentTrack.voiceId,
                            })
                        : togglePlayPause
                    }
                    aria-label={status === 'playing' ? 'Tạm dừng' : 'Phát tiếp'}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-[#FCD559] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#F7C63C] disabled:opacity-60 shrink-0 cursor-pointer"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : status === 'playing' ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#2C1A11] truncate">
                      {currentTrack?.title ?? 'Đọc văn bản AI'}
                    </p>
                    <p className="text-[11px] font-semibold text-[#6C5749] truncate">
                      {status === 'loading'
                        ? `Đang tạo giọng ${currentTrack?.voiceName ?? selectedVoice.name}...`
                        : `${currentTrack?.voiceName ?? selectedVoice.name} · ${playbackRate}x`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    title="Đổi tốc độ đọc"
                    className="h-8 px-2 rounded-lg bg-[#FAF1D6] border border-[#E5D8B8] text-[11px] font-extrabold text-[#2C1A11] tabular-nums hover:bg-[#FCD559] cursor-pointer"
                  >
                    {playbackRate}x
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(true)}
                    aria-label="Chọn giọng nói AI và đọc văn bản"
                    title="Đổi giọng AI / Đọc chữ tùy ý"
                    className="h-8 px-2 rounded-lg bg-[#EDE9FE] border border-[#DDD6FE] text-[#4C1D95] hover:bg-[#DDD6FE] flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Giọng</span>
                  </button>
                  <button
                    type="button"
                    onClick={stop}
                    aria-label="Dừng phát và đóng trình nghe"
                    title="Dừng"
                    className="w-8 h-8 rounded-lg hover:bg-[#FEE2E2] text-[#6C5749] hover:text-[#DC2626] flex items-center justify-center cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-2.5 py-2 space-y-1.5 text-[11px] font-semibold text-[#7F1D1D]">
                  <div className="flex items-start justify-between gap-2">
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={clearError}
                      className="underline shrink-0 font-bold"
                    >
                      Đóng
                    </button>
                  </div>
                  {engineMode === 'gemini' && (
                    <button
                      type="button"
                      onClick={handleSwitchToBrowserFree}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#FCA5A5] text-[#7F1D1D] font-extrabold hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Đọc ngay bằng giọng thiết bị miễn phí (vi-VN)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Voice Selector & Custom Text Reader Modal */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tts-studio-title"
        >
          <div className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#FFE57F] via-[#FCD559] to-[#F7C23C] border-b-2 border-[#3A2318] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex items-center justify-center w-10 h-10 rounded-2xl bg-[#FFFDF7] border-2 border-[#3A2318] text-[#2C1A11] shrink-0">
                  <Headphones className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="tts-studio-title"
                    className="font-display font-extrabold text-lg sm:text-xl text-[#2C1A11] leading-tight"
                  >
                    Đọc Văn Bản Giọng AI Thuần Việt
                  </h2>
                  <p className="text-[11px] sm:text-xs font-semibold text-[#4D3423] truncate">
                    5 giọng đọc thuần Việt · Lười đọc chữ cứ bấm nghe nha!
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Đóng bảng chọn giọng AI"
                className="p-2 rounded-xl hover:bg-black/10 text-[#2C1A11] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-[#FBF6E8]">
              {/* Engine Mode Selector */}
              <section className="space-y-2">
                <p className="text-xs font-extrabold text-[#2C1A11]">Nguồn giọng đọc</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEngineMode('gemini')}
                    className={`p-3 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                      engineMode === 'gemini'
                        ? 'bg-[#FFFDF7] border-[#3A2318]'
                        : 'bg-white/75 border-[#E5D8B8] hover:bg-white'
                    }`}
                  >
                    <p className="font-display font-extrabold text-xs sm:text-sm text-[#2C1A11]">
                      Giọng AI Gemini (Truyền cảm)
                    </p>
                    <p className="text-[11px] text-[#6C5749] mt-0.5">
                      Âm thanh AI tự nhiên thuần Việt qua Gemini API.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEngineMode('browser')}
                    className={`p-3 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                      engineMode === 'browser'
                        ? 'bg-[#FFFDF7] border-[#3A2318]'
                        : 'bg-white/75 border-[#E5D8B8] hover:bg-white'
                    }`}
                  >
                    <p className="font-display font-extrabold text-xs sm:text-sm text-[#2C1A11]">
                      Giọng Thiết Bị Miễn Phí (vi-VN)
                    </p>
                    <p className="text-[11px] text-[#6C5749] mt-0.5">
                      Đọc trực tiếp trên trình duyệt, không tốn quota API.
                    </p>
                  </button>
                </div>

                {engineMode === 'browser' && browserViVoices.length > 0 && (
                  <div className="pt-1">
                    <label className="block text-[11px] font-bold text-[#4E3B2F] mb-1">
                      Giọng Tiếng Việt cài sẵn trên máy ({browserViVoices.length} giọng):
                    </label>
                    <select
                      value={selectedBrowserVoiceURI}
                      onChange={(e) => setSelectedBrowserVoiceURI(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white border border-[#DECFA9] text-xs font-semibold text-[#2C1A11]"
                    >
                      {browserViVoices.map((bv) => (
                        <option key={bv.voiceURI} value={bv.voiceURI}>
                          {bv.name} ({bv.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </section>

              {/* Speed selector */}
              <section className="space-y-2">
                <p className="text-xs font-extrabold text-[#2C1A11]">Tốc độ đọc</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {SPEED_OPTIONS.map((opt) => {
                    const active = playbackRate === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPlaybackRate(opt.value)}
                        className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#3A2318] border-[#3A2318] text-white'
                            : 'bg-white border-[#E5D8B8] text-[#2C1A11] hover:bg-[#FAF1D6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5 Vietnamese AI Voices */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#2C1A11]">
                    Chọn phong cách giọng đọc thuần Việt
                  </p>
                  <span className="text-[11px] font-bold text-[#6C5749]">
                    Đang chọn: {selectedVoice.name}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {AI_VIETNAMESE_VOICES.map((voice) => {
                    const isSelected = voice.id === selectedVoiceId;
                    const isPreviewing =
                      currentTrack?.id === `preview-${voice.id}` &&
                      (status === 'loading' || status === 'playing');

                    return (
                      <div
                        key={voice.id}
                        onClick={() => setSelectedVoiceId(voice.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedVoiceId(voice.id);
                          }
                        }}
                        className={`rounded-2xl border-2 p-3 transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-[#FFFDF7] border-[#3A2318] shadow-sm'
                            : 'bg-white/85 border-[#E5D8B8] hover:border-[#CBB88E]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-display font-extrabold text-sm text-[#2C1A11]">
                                  {voice.name}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    voice.gender === 'Nữ'
                                      ? 'bg-[#FCE7F3] text-[#9D174D]'
                                      : 'bg-[#DBEAFE] text-[#1E40AF]'
                                  }`}
                                >
                                  {voice.gender}
                                </span>
                              </div>
                              <p className="text-[11px] font-bold text-[#B45309]">
                                {voice.toneTag}
                              </p>
                            </div>

                            {isSelected && (
                              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#22C55E] text-white shrink-0">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-[#5B483C] leading-snug">
                            {voice.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#F2E9D2]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVoiceId(voice.id);
                              void speak({
                                id: `preview-${voice.id}`,
                                title: `Nghe thử: ${voice.name}`,
                                text: voice.sampleText,
                                voiceIdOverride: voice.id,
                              });
                            }}
                            className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full bg-[#FAF1D6] border border-[#E5D8B8] text-[11px] font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors cursor-pointer"
                          >
                            {isPreviewing && status === 'loading' ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Đang tạo...</span>
                              </>
                            ) : isPreviewing && status === 'playing' ? (
                              <>
                                <Pause className="w-3.5 h-3.5 fill-current" />
                                <span>Đang phát mẫu</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Nghe thử giọng</span>
                              </>
                            )}
                          </button>

                          <span className="text-[10px] font-bold text-[#6C5749]">
                            {isSelected ? 'Đang dùng' : 'Bấm để chọn'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Custom Text-to-Speech Box */}
              <section className="rounded-2xl bg-white border border-[#E5D8B8] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#D97706]" />
                    <h3 className="font-display font-extrabold text-sm text-[#2C1A11]">
                      Đọc văn bản bất kỳ (Dán chữ vào để nghe)
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#6C5749] tabular-nums">
                    {customText.length}/2500
                  </span>
                </div>

                {/* Sample quick prompts */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {SAMPLE_TEXTS.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => setCustomText(sample.text)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF4E1] border border-[#E5D8B8] text-[11px] font-bold text-[#2C1A11] hover:bg-[#FCD559] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  maxLength={2500}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Dán đoạn ghi chú, khái niệm, công thức hoặc đề bài bạn lười đọc vào đây để AI đọc cho nghe..."
                  className="w-full rounded-xl bg-[#FAF6EA] border border-[#DECFA9] p-3 text-xs sm:text-sm text-[#2C1A11] leading-relaxed focus:outline-2 focus:outline-[#3A2318]"
                />

                {error && (
                  <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-3 py-2 space-y-1.5 text-xs font-semibold text-[#7F1D1D]">
                    <p>{error}</p>
                    {engineMode === 'gemini' && (
                      <button
                        type="button"
                        onClick={handleSwitchToBrowserFree}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#FCA5A5] text-[11px] font-extrabold text-[#7F1D1D] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Chuyển sang Giọng Thiết Bị Miễn Phí (vi-VN)</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomText('')}
                    className="h-10 px-3.5 rounded-xl border border-[#E5D8B8] text-xs font-bold text-[#6C5749] hover:text-[#2C1A11] cursor-pointer"
                  >
                    Xóa chữ
                  </button>

                  <button
                    type="button"
                    disabled={!customText.trim() || status === 'loading'}
                    onClick={handleReadCustomText}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#FCD559] border-2 border-[#3A2318] text-xs font-extrabold text-[#2C1A11] hover:bg-[#F7C63C] disabled:opacity-50 cursor-pointer"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang tạo giọng AI...</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>
                          Đọc bằng giọng {selectedVoice.shortName}
                          {engineMode === 'browser' ? ' (Thiết bị)' : ''}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
