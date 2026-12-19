import React, {useEffect, useMemo, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {MessageCircle, Send, Trash2, X} from 'lucide-react';
import {ChickenActivity, FatChickenMascot} from './FatChickenMascot';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface GaBeoAssistantProps {
  studyContext: string;
  activeArea: 'home' | 'toan10' | 'tin10' | 'exams' | 'achievements' | 'profile';
}

const CONTEXT_QUOTES: Record<GaBeoAssistantProps['activeArea'], string[]> = {
  home: [
    'Cục tác! Tui là Gà Béo nè, ấn vô tui hỏi bài đi!',
    'Hôm nay chiến Toán học hay Tin học trước đây bạn ơi?',
    'Đừng lười nha, mỗi ngày 15 phút là giữ chuỗi đỉnh nóc!',
    'Bài nào khó cứ gọi Gà Béo, tui giải thích siêu dễ hiểu!',
  ],
  toan10: [
    'Mệnh đề P ⇒ Q chỉ sai khi P đúng mà Q sai thôi cục tác!',
    'Làm xong lý thuyết nhớ bấm vô Bài tập SGK bên dưới nha!',
    'Tập 1 tới Tập 2 đủ 27 bài, Gà Béo luôn canh bên bạn nè!',
  ],
  tin10: [
    'Nhớ nha: 1 dấu = là gán, 2 dấu == mới là so sánh!',
    'Tên biến đừng bắt đầu bằng số kẻo Python dỗi đó!',
    'Hỏi tui phân biệt int, float, str hay lệnh gán đi nè!',
  ],
  exams: [
    'Vào thi thử bấm giờ không? Gà Béo cổ vũ hết mình!',
    'Đọc kĩ đề trước khi chọn A B C D nha bạn hiền!',
  ],
  achievements: [
    'Điểm trung bình xịn quá nè! Cày tiếp mở hết huy hiệu đi!',
    'Cục tác! Nhìn chuỗi ngày học mà mê luôn á!',
  ],
  profile: [
    'Đặt mục tiêu vừa sức rồi giữ đều mỗi ngày nha!',
    'Có gì thắc mắc cứ bấm vào Gà Béo hỏi bất cứ lúc nào!',
  ],
};

const QUICK_PROMPTS: Record<GaBeoAssistantProps['activeArea'], string[]> = {
  home: [
    'Lập giúp mình kế hoạch ôn 5 môn Toán, Lý, Hóa, Sinh, Tin hôm nay',
    'Mẹo học nhanh công thức để không bị quên?',
    'Cho mình 1 câu hỏi đố vui ôn bài đi Gà Béo!',
  ],
  toan10: [
    'Giải thích dễ hiểu mệnh đề kéo theo và mệnh đề đảo?',
    'Cách tìm giao, hợp, hiệu của hai tập hợp trên trục số?',
    'Cho mình 1 ví dụ phủ định kí hiệu ∀ và ∃',
  ],
  tin10: [
    'Phân biệt lệnh gán (=) và so sánh bằng (==) trong Python?',
    'Quy tắc đặt tên biến trong Python thế nào cho đúng?',
    'Giải thích lệnh x = x + 3 trong Bài 17 với!',
  ],
  exams: [
    'Mẹo làm bài trắc nghiệm bấm giờ nhanh và ít sai?',
    'Cho mình 1 câu ôn tập tổng hợp KHTN lớp 10',
  ],
  achievements: [
    'Làm sao để nâng điểm trung bình từ 8.2 lên 9+?',
    'Gà Béo khen mình một câu lấy động lực đi!',
  ],
  profile: [
    'Mỗi ngày nên ôn bao nhiêu câu thì hiệu quả?',
    'Gà Béo có thể giúp mình những môn nào?',
  ],
};

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const GaBeoAssistant: React.FC<GaBeoAssistantProps> = ({studyContext, activeArea}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Roaming state (horizontal offset from right anchor so it never clips)
  const [roamPos, setRoamPos] = useState({x: 0, y: 0});
  const [facingLeft, setFacingLeft] = useState(true);
  const [activity, setActivity] = useState<ChickenActivity>('idle');

  // Self-talk bubble state
  const [bubbleIndex, setBubbleIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(true);

  // Cursor / touch tracking so Gà Béo looks at the user
  const [lookTarget, setLookTarget] = useState<{x: number; y: number} | null>(null);
  const mascotRef = useRef<HTMLButtonElement | null>(null);
  const [mascotCenter, setMascotCenter] = useState<{x: number; y: number} | undefined>(undefined);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Cục tác! Mình là trợ lý **Gà Béo** nè 🐥 Bạn đang ôn môn nào (Toán, Lý, Hóa, Sinh hay Tin Bài 17)? Hỏi mình bất cứ câu nào nhé!',
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const quotes = CONTEXT_QUOTES[activeArea];
  const currentQuote = quotes[bubbleIndex % quotes.length];
  const quickPrompts = useMemo(() => QUICK_PROMPTS[activeArea], [activeArea]);

  // Track pointer globally so Gà Béo looks at the user
  useEffect(() => {
    const updateCenter = () => {
      if (!mascotRef.current) return;
      const rect = mascotRef.current.getBoundingClientRect();
      setMascotCenter({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      setLookTarget({x: e.clientX, y: e.clientY});
      updateCenter();
    };

    updateCenter();
    window.addEventListener('pointermove', handlePointerMove, {passive: true});
    window.addEventListener('resize', updateCenter, {passive: true});
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', updateCenter);
    };
  }, [roamPos, isOpen]);

  // Autonomous cute roaming + activity loop
  useEffect(() => {
    if (isOpen || isHovered) return;

    const timer = window.setInterval(() => {
      const maxLeftShift = Math.min(240, Math.max(80, window.innerWidth - 150));
      const nextX = -Math.round(Math.random() * maxLeftShift);
      const nextY = -Math.round(Math.random() * 14);

      setRoamPos((prev) => {
        setFacingLeft(nextX <= prev.x);
        return {x: nextX, y: nextY};
      });

      setActivity('walk');
      window.setTimeout(() => {
        const actions: ChickenActivity[] = ['wave', 'happy', 'idle'];
        setActivity(actions[Math.floor(Math.random() * actions.length)]);
      }, 950);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [isOpen, isHovered]);

  // Autonomous self-talk bubble cycle
  useEffect(() => {
    if (isOpen) return;
    const talkTimer = window.setInterval(() => {
      setShowBubble(false);
      window.setTimeout(() => {
        setBubbleIndex((prev) => prev + 1);
        setShowBubble(true);
      }, 450);
    }, 6800);
    return () => window.clearInterval(talkTimer);
  }, [isOpen, activeArea]);

  // Reset bubble promptly when switching area
  useEffect(() => {
    setBubbleIndex(0);
    setShowBubble(true);
  }, [activeArea]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, isOpen, isSending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setErrorMsg(null);
    setIsSending(true);
    setActivity('happy');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          studyContext,
          messages: nextMessages.map((m) => ({role: m.role, text: m.text})),
        }),
      });

      const data = (await res.json()) as {reply?: string; error?: string};
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Gà Béo chưa trả lời được lúc này, bạn thử lại nhé!');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
        },
      ]);
      setActivity('wave');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Có lỗi xảy ra khi kết nối Gà Béo.';
      setErrorMsg(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Floating Roaming Gà Béo Mascot */}
      {!isOpen && (
        <motion.div
          animate={{x: roamPos.x, y: roamPos.y}}
          transition={{type: 'spring', stiffness: 75, damping: 14}}
          className="fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-40 flex flex-col items-end pointer-events-none"
        >
          {/* Self-talking speech bubble */}
          <motion.button
            type="button"
            onClick={() => setIsOpen(true)}
            initial={false}
            animate={{
              opacity: showBubble ? 1 : 0,
              scale: showBubble ? 1 : 0.9,
              y: showBubble ? 0 : 6,
            }}
            transition={{duration: 0.22}}
            className="pointer-events-auto mb-1.5 max-w-[205px] sm:max-w-[240px] rounded-2xl bg-[#FFFDF7] border-2 border-[#3A2318] px-3 py-2 text-left shadow-lg hover:bg-[#FEF3C7] transition-colors relative"
          >
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="font-display font-extrabold text-[11px] text-[#EA580C]">
                Gà Béo
              </span>
              <span className="text-[10px] text-[#6C5749]">· Chạm để hỏi bài</span>
            </div>
            <p className="text-xs font-semibold text-[#2C1A11] leading-snug">{currentQuote}</p>
            <span
              aria-hidden="true"
              className="absolute -bottom-2 right-7 w-3.5 h-3.5 rotate-45 bg-[#FFFDF7] border-r-2 border-b-2 border-[#3A2318]"
            />
          </motion.button>

          {/* Animated Fat Chicken Button */}
          <motion.button
            ref={mascotRef}
            type="button"
            onClick={() => setIsOpen(true)}
            onMouseEnter={() => {
              setIsHovered(true);
              setActivity('wave');
            }}
            onMouseLeave={() => setIsHovered(false)}
            animate={{
              y: activity === 'walk' ? [0, -7, 0, -6, 0] : [0, -4, 0],
              rotate: activity === 'walk' ? [-3, 3, -3, 0] : [0, 1.5, 0, -1.5, 0],
            }}
            transition={{
              duration: activity === 'walk' ? 0.9 : 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            aria-label="Mở chat với trợ lý Gà Béo"
            className="pointer-events-auto relative group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C1A11] rounded-full p-1 cursor-pointer"
          >
            <FatChickenMascot
              size={78}
              activity={activity}
              facingLeft={facingLeft}
              lookTarget={lookTarget}
              mascotCenter={mascotCenter}
            />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#3A2318] text-white font-display font-bold text-[10px] whitespace-nowrap shadow-xs group-hover:bg-[#EA580C] transition-colors">
              Gà Béo 💬
            </span>
          </motion.button>
        </motion.div>
      )}

      {/* Interactive Chat Interface */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-end justify-end bg-black/35 backdrop-blur-xs p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gabeo-chat-title"
        >
          <div className="w-full sm:max-w-md h-[84vh] sm:h-[600px] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] border-2 border-[#3A2318] shadow-2xl overflow-hidden">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-[#FFE57F] via-[#FCD559] to-[#F7C23C] border-b-2 border-[#3A2318] px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#FFFDF7] border-2 border-[#3A2318] flex items-center justify-center shrink-0 overflow-hidden">
                  <FatChickenMascot
                    size={46}
                    activity={isSending ? 'happy' : 'wave'}
                    lookTarget={lookTarget}
                    mascotCenter={mascotCenter}
                  />
                </div>
                <div className="min-w-0">
                  <h2
                    id="gabeo-chat-title"
                    className="font-display font-extrabold text-lg text-[#2C1A11] leading-tight"
                  >
                    Trợ lý Gà Béo
                  </h2>
                  <p className="text-[11px] font-semibold text-[#4D3423] truncate">
                    {studyContext}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMessages([
                      {
                        id: `welcome-${Date.now()}`,
                        role: 'assistant',
                        text: 'Cục tác! Làm mới cuộc trò chuyện rồi nè, bạn muốn hỏi bài gì tiếp theo?',
                      },
                    ]);
                    setErrorMsg(null);
                  }}
                  aria-label="Xóa lịch sử chat"
                  title="Xóa cuộc trò chuyện"
                  className="p-2 rounded-xl hover:bg-black/10 text-[#2C1A11]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Đóng chat Gà Béo"
                  className="p-2 rounded-xl hover:bg-black/10 text-[#2C1A11]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FBF6E8]">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-full bg-white border border-[#3A2318] flex items-center justify-center shrink-0">
                        <FatChickenMascot size={28} activity="idle" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#3A2318] text-white rounded-br-sm'
                          : 'bg-white border border-[#E5D8B8] text-[#2C1A11] rounded-bl-sm shadow-xs'
                      }`}
                    >
                      {renderFormattedText(msg.text)}
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-end gap-2 justify-start">
                  <div className="w-8 h-8 rounded-full bg-white border border-[#3A2318] flex items-center justify-center shrink-0">
                    <FatChickenMascot size={28} activity="happy" />
                  </div>
                  <div className="rounded-2xl rounded-bl-sm bg-white border border-[#E5D8B8] px-3.5 py-2.5 text-xs font-semibold text-[#6C5749]">
                    Gà Béo đang vỗ cánh suy nghĩ...
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-2xl bg-[#FEE2E2] border border-[#FCA5A5] px-3.5 py-2.5 text-xs font-semibold text-[#7F1D1D]">
                  {errorMsg}
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-3 py-2 bg-[#FFFDF7] border-t border-[#EFE6CE] flex items-center gap-1.5 overflow-x-auto">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isSending}
                  onClick={() => void sendMessage(q)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF1D6] border border-[#E5D8B8] text-[11px] font-bold text-[#2C1A11] hover:bg-[#FCD559] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-[#FFFDF7] border-t border-[#E6DAC0] flex items-center gap-2"
            >
              <div className="relative flex-1">
                <MessageCircle className="w-4 h-4 text-[#8C7768] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Hỏi Gà Béo bất cứ bài nào..."
                  className="w-full h-11 pl-9 pr-3 rounded-2xl bg-[#FAF4E1] border border-[#DECFA9] text-xs sm:text-sm text-[#2C1A11] focus:outline-2 focus:outline-[#3A2318]"
                />
              </div>
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Gửi câu hỏi cho Gà Béo"
                className="flex items-center justify-center w-11 h-11 rounded-2xl bg-[#FCD559] border-2 border-[#3A2318] text-[#2C1A11] hover:bg-[#F7C63C] disabled:opacity-45 transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
