export interface VietnameseAiVoice {
  id: string;
  name: string;
  shortName: string;
  gender: 'Nữ' | 'Nam';
  toneTag: string;
  description: string;
  apiVoice: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  style: string;
  sampleText: string;
}

export const AI_VIETNAMESE_VOICES: VietnameseAiVoice[] = [
  {
    id: 'minh-anh',
    name: 'Cô Minh Anh',
    shortName: 'Minh Anh',
    gender: 'Nữ',
    toneTag: 'Nhẹ nhàng · Truyền cảm',
    description: 'Giọng nữ miền Bắc phát âm tiếng Việt chuẩn, ấm áp và dễ tiếp thu như giáo viên giảng bài.',
    apiVoice: 'Kore',
    style:
      'Giọng nữ người Việt phát âm tiếng Việt thuần chuẩn xác, nhẹ nhàng, truyền cảm, ngắt nghỉ tự nhiên như cô giáo giảng bài.',
    sampleText:
      'Chào bạn, mình là Minh Anh. Hôm nay hãy cùng ôn lại kiến thức lớp 10 thật nhẹ nhàng mà vẫn nhớ lâu nhé!',
  },
  {
    id: 'thao-vy',
    name: 'Bạn Thảo Vy',
    shortName: 'Thảo Vy',
    gender: 'Nữ',
    toneTag: 'Trẻ trung · Vui tươi',
    description: 'Giọng nữ tươi tắn, năng lượng tích cực, đọc tự nhiên và gần gũi như bạn học cùng bàn.',
    apiVoice: 'Zephyr',
    style:
      'Giọng nữ trẻ người Việt vui tươi, năng động, phát âm tiếng Việt tự nhiên thuần Việt, nhịp điệu linh hoạt và thân thiện.',
    sampleText:
      'Alo alo! Thảo Vy nè, lười đọc chữ thì cứ bật âm thanh lên nằm nghe ôn bài cho đỡ mỏi mắt nha!',
  },
  {
    id: 'minh-khoi',
    name: 'Anh Minh Khôi',
    shortName: 'Minh Khôi',
    gender: 'Nam',
    toneTag: 'Hoạt bát · Hài hước',
    description: 'Giọng nam trẻ trung, sinh động, phù hợp nghe ôn nhanh công thức và mẹo làm bài trắc nghiệm.',
    apiVoice: 'Puck',
    style:
      'Giọng nam trẻ người Việt hoạt bát, thân thiện, có chút hài hước tự nhiên, phát âm tiếng Việt rõ ràng và cuốn hút.',
    sampleText:
      'Minh Khôi có mặt! Nghe một lượt là hiểu liền bản chất, khỏi cần căng mắt đọc từng dòng chữ dài ngoằng nữa nhé!',
  },
  {
    id: 'hoang-nam',
    name: 'Thầy Hoàng Nam',
    shortName: 'Hoàng Nam',
    gender: 'Nam',
    toneTag: 'Trầm ấm · Điềm tĩnh',
    description: 'Giọng nam trầm ổn, tốc độ vừa phải, nhấn nhá rõ ràng các định nghĩa và lập luận logic.',
    apiVoice: 'Charon',
    style:
      'Giọng nam trầm ấm người Việt, điềm tĩnh, chậm rãi vừa phải, phát âm tiếng Việt chuẩn mực, nhấn rõ từng khái niệm quan trọng.',
    sampleText:
      'Thầy Hoàng Nam đây. Khi học biến và lệnh gán trong Python, các em nhớ phân biệt thật kỹ một dấu bằng và hai dấu bằng nhé.',
  },
  {
    id: 'bao-long',
    name: 'Anh Bảo Long',
    shortName: 'Bảo Long',
    gender: 'Nam',
    toneTag: 'Rõ ràng · Dứt khoát',
    description: 'Giọng nam dứt khoát, rành mạch, lý tưởng khi nghe đọc đề thi thử và đáp án chi tiết.',
    apiVoice: 'Fenrir',
    style:
      'Giọng nam người Việt rành mạch, dứt khoát, rõ ràng từng từ, ngữ điệu tự nhiên thuần Việt để tập trung cao độ khi ôn thi.',
    sampleText:
      'Mình là Bảo Long. Tập trung nghe kỹ đề bài và bốn phương án để chọn đáp án chính xác nhất ngay từ lần đầu!',
  },
];

export const DEFAULT_VOICE_ID = AI_VIETNAMESE_VOICES[0].id;

export function getVoiceById(voiceId?: string): VietnameseAiVoice {
  return (
    AI_VIETNAMESE_VOICES.find((v) => v.id === voiceId) ?? AI_VIETNAMESE_VOICES[0]
  );
}

/**
 * Converts common math/Python symbols into natural spoken Vietnamese
 * so AI TTS reads equations and code snippets smoothly.
 */
export function prepareTextForVietnameseSpeech(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/⇒/g, ' suy ra ')
    .replace(/⇔/g, ' tương đương với ')
    .replace(/∀/g, ' với mọi ')
    .replace(/∃/g, ' tồn tại ')
    .replace(/∉/g, ' không thuộc ')
    .replace(/∈/g, ' thuộc ')
    .replace(/∩/g, ' giao ')
    .replace(/∪/g, ' hợp ')
    .replace(/⊂/g, ' là tập con của ')
    .replace(/∅/g, ' tập rỗng ')
    .replace(/≠/g, ' khác ')
    .replace(/≤/g, ' nhỏ hơn hoặc bằng ')
    .replace(/≥/g, ' lớn hơn hoặc bằng ')
    .replace(/↔/g, ', phân biệt với: ')
    .replace(/==/g, ' bằng bằng ')
    .replace(/!=/g, ' khác ')
    .replace(/->/g, ' chuyển thành ')
    .replace(/\s+/g, ' ')
    .trim();
}
