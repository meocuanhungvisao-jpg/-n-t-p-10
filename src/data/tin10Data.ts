import {Question, TinLesson} from '../types/study';

export const TIN10_LESSONS: TinLesson[] = [
  {
    id: 'tin10-b16',
    number: 16,
    title: 'Bài 16 • Ngôn ngữ lập trình bậc cao và Python',
    shortTitle: 'Ngôn ngữ lập trình bậc cao và Python',
    iconImage: '/assets/memes/tin_icon_b16.png',
    theoryBlocks: [
      {
        order: 1,
        title: 'Ngôn ngữ lập trình bậc cao',
        conceptSummary:
          'Là ngôn ngữ lập trình có cú pháp gần với ngôn ngữ tự nhiên và kí hiệu toán học, giúp con người dễ đọc, dễ viết và không phụ thuộc vào phần cứng máy tính.',
        bullets: [
          'Ngôn ngữ lập trình bậc cao gần với ngôn ngữ tự nhiên, dễ viết, dễ hiểu và ít phụ thuộc vào loại máy tính.',
          'Để máy tính hiểu và thực hiện, chương trình viết bằng ngôn ngữ bậc cao cần được dịch sang ngôn ngữ máy qua trình biên dịch hoặc thông dịch.',
        ],
        exampleCode: 'print("Xin chao Python!")\nprint(2026 - 2010)',
        distinctions: [
          {
            leftLabel: 'Ngôn ngữ máy',
            leftExample: '10110000 01100001',
            leftMeaning: 'Chỉ gồm dãy bit 0 và 1, máy chạy trực tiếp nhưng con người rất khó nhớ.',
            rightLabel: 'Ngôn ngữ bậc cao',
            rightExample: 'print("Hello")',
            rightMeaning: 'Gần tiếng Anh & toán học, dễ viết nhưng cần chương trình dịch.',
            keyTakeaway: 'Python là ngôn ngữ lập trình bậc cao, dùng trình thông dịch.',
          },
        ],
        memeImage: '/assets/memes/tin_pixel_cat.png',
      },
      {
        order: 2,
        title: 'Ngôn ngữ lập trình Python',
        conceptSummary:
          'Python là ngôn ngữ bậc cao ra đời năm 1991, nổi tiếng nhờ cú pháp ngắn gọn, rõ ràng và hỗ trợ hai chế độ làm việc linh hoạt.',
        bullets: [
          'Python là ngôn ngữ lập trình bậc cao phổ biến, cú pháp ngắn gọn, rất phù hợp cho người mới học.',
          'Môi trường lập trình Python có 2 chế độ chính: chế độ gõ lệnh trực tiếp (tương tác) và chế độ soạn thảo chương trình (.py).',
        ],
        highlightFormula: 'print(Biểu thức / Chuỗi)',
        exampleCode: '>>> 5 + 3 * 2\n11',
        exampleNote: 'Python tự động tính đúng thứ tự nhân chia trước, cộng trừ sau.',
        distinctions: [
          {
            leftLabel: 'Chế độ tương tác',
            leftExample: '>>> 2 + 3  →  5',
            leftMeaning: 'Gõ từng lệnh và thấy ngay kết quả, tiện thử nghiệm nhanh.',
            rightLabel: 'Chế độ soạn thảo',
            rightExample: 'Lưu tệp bai1.py rồi Run',
            rightMeaning: 'Viết nhiều dòng lệnh hoàn chỉnh, lưu lại để chạy nhiều lần.',
            keyTakeaway: 'Làm bài tập dài nên dùng chế độ soạn thảo (.py).',
          },
        ],
        memeImage: '/assets/memes/tin_doge_ok.png',
      },
      {
        order: 3,
        title: 'Một số lưu ý khi làm quen Python',
        conceptSummary:
          'Python cực kì chặt chẽ về chữ hoa/chữ thường và khoảng trắng thụt lề đầu dòng.',
        bullets: [
          'Python phân biệt chữ hoa và chữ thường (print đúng, Print bị lỗi).',
          'Dùng dấu # để viết chú thích giải thích code cho người đọc.',
          'Thụt lề đúng quy tắc giúp chương trình chạy mượt không dính lỗi IndentationError.',
        ],
        memeImage: '/assets/memes/tin_cool_cat.png',
      },
    ],
    questions: [
      {
        id: 'tin16-q1',
        subjectId: 'tin',
        topicId: 'tin10-b16',
        prompt: 'Phát biểu nào đúng về ngôn ngữ lập trình bậc cao?',
        options: [
          'Chỉ dùng các dãy bit 0 và 1',
          'Gần với ngôn ngữ tự nhiên và độc lập với loại máy tính',
          'Không cần chương trình dịch để máy tính thực hiện',
          'Chỉ chạy được trên một dòng CPU duy nhất',
        ],
        correctIndex: 1,
        explanation:
          'Ngôn ngữ lập trình bậc cao có cú pháp gần với tiếng Anh/toán học và cần chương trình dịch để chuyển sang ngôn ngữ máy.',
        memeHint: 'Mèo đeo kính nhắc: ngôn ngữ bậc cao viết cho người dễ đọc!',
      },
      {
        id: 'tin16-q2',
        subjectId: 'tin',
        topicId: 'tin10-b16',
        prompt: 'Môi trường lập trình Python hỗ trợ những chế độ làm việc nào?',
        options: [
          'Chỉ có chế độ gõ lệnh trực tiếp',
          'Chế độ gõ lệnh trực tiếp và chế độ soạn thảo',
          'Chỉ có chế độ vẽ đồ họa',
          'Chế độ nhị phân thuần túy',
        ],
        correctIndex: 1,
        explanation:
          'Python cho phép chạy từng dòng ngay ở chế độ tương tác (shell) hoặc lưu tệp .py ở chế độ soạn thảo.',
        memeHint: 'Có 2 chế độ: thử nhanh 1 dòng hoặc viết cả file .py!',
      },
      {
        id: 'tin16-q3',
        subjectId: 'tin',
        topicId: 'tin10-b16',
        prompt: 'Trong chế độ tương tác của Python, khi gõ `2 ** 3 + 1` và nhấn Enter sẽ in ra:',
        options: ['7', '8', '9', '231'],
        correctIndex: 2,
        explanation: 'Toán tử `**` là lũy thừa trong Python: 2³ = 8, sau đó 8 + 1 = 9.',
        memeHint: 'Nhớ nha: `**` trong Python là phép mũ, không phải nhân đâu!',
      },
      {
        id: 'tin16-q4',
        subjectId: 'tin',
        topicId: 'tin10-b16',
        prompt: 'Kí tự nào dùng để bắt đầu một dòng chú thích (comment) trong Python?',
        options: ['//', '/*', '#', '--'],
        correctIndex: 2,
        explanation: 'Trong Python, mọi nội dung đứng sau dấu `#` trên cùng một dòng đều là chú thích và bị bỏ qua khi chạy.',
        memeHint: 'Thăng `#` là chú thích trong Python nhé!',
      },
      {
        id: 'tin16-q5',
        subjectId: 'tin',
        topicId: 'tin10-b16',
        prompt: 'Lệnh nào in ra màn hình dòng chữ `Hello Python` đúng cú pháp Python 3?',
        options: [
          'Print("Hello Python")',
          'print("Hello Python")',
          'echo "Hello Python"',
          'printf("Hello Python")',
        ],
        correctIndex: 1,
        explanation: 'Python phân biệt hoa thường nên tên hàm phải viết thường là `print(...)`.',
        memeHint: 'Chữ p viết thường mới đúng chuẩn Python nha!',
      },
    ],
  },
  {
    id: 'tin10-b17',
    number: 17,
    title: 'Bài 17 • Biến và lệnh gán',
    shortTitle: 'Biến và lệnh gán',
    iconImage: '/assets/memes/tin_icon_b17.png',
    theoryBlocks: [
      {
        order: 1,
        title: 'Biến trong Python',
        conceptSummary:
          'Khái niệm: Biến (variable) là tên gọi của một vùng nhớ dùng để lưu trữ giá trị trong suốt quá trình chạy chương trình. Khác với toán học (biến là ẩn số cần tìm), biến trong lập trình giống như một chiếc hộp dán nhãn chứa dữ liệu có thể thay đổi được.',
        bullets: [
          'Biến là nơi lưu trữ dữ liệu trong chương trình.',
          'Mỗi biến gồm 3 thông tin: Tên biến, Kiểu dữ liệu (tự suy ra từ giá trị) và Giá trị hiện tại.',
          'Python không yêu cầu khai báo kiểu trước; biến được tạo ngay khi được gán giá trị lần đầu.',
        ],
        exampleCode: 'ten = "Nhung"   # Kiểu xâu kí tự (str)\ntuoi = 16       # Kiểu số nguyên (int)\ndiem = 9.5      # Kiểu số thực (float)',
        distinctions: [
          {
            leftLabel: 'Số (int / float)',
            leftExample: 'x = 10  hoặc  y = 9.5',
            leftMeaning: 'Không đặt trong dấu nháy, dùng để tính toán cộng trừ nhân chia: 10 + 5 = 15.',
            rightLabel: 'Xâu kí tự (str)',
            rightExample: 'x = "10"',
            rightMeaning: 'Đặt trong dấu nháy đơn hoặc kép, là văn bản: "10" + "5" = "105".',
            keyTakeaway: 'Đừng nhầm số 10 với chuỗi "10" khi làm phép cộng nhé!',
          },
        ],
        quickCheck: {
          prompt: 'Trong Python, sau lệnh `a = "16"`, biến `a` có kiểu dữ liệu nào?',
          options: ['Số nguyên (int)', 'Số thực (float)', 'Xâu kí tự (str)', 'Không hợp lệ'],
          correctIndex: 2,
          explanation: 'Vì 16 được đặt trong dấu ngoặc kép `"16"` nên Python xem đó là xâu kí tự (`str`).',
        },
        memeImage: '/assets/memes/tin_sign_cat.png',
      },
      {
        order: 2,
        title: 'Lệnh gán',
        conceptSummary:
          'Khái niệm: Lệnh gán dùng để gán (hoặc cập nhật) một giá trị cho biến. Python tính giá trị của biểu thức ở vế phải trước, rồi mới lưu kết quả vào biến ở vế trái.',
        bullets: [
          'Vế trái luôn là tên biến (hoặc danh sách biến), vế phải là biểu thức/giá trị.',
          'Có thể gán lại giá trị mới cho cùng một biến hoặc gán đồng thời nhiều biến: `x, y = 1, 2`.',
        ],
        highlightFormula: 'Tên biến = Biểu thức',
        exampleCode: 'a = 5 + 3       # a nhận giá trị 8\na = a + 2       # lấy 8 + 2 = 10 gán lại vào a\nx, y = 4, 9     # gán đồng thời x = 4, y = 9',
        exampleNote: 'a nhận giá trị cuối cùng là 10',
        distinctions: [
          {
            leftLabel: 'Lệnh gán (=)',
            leftExample: 'x = 10',
            leftMeaning: 'Lưu giá trị 10 vào biến x (một dấu bằng). Không viết ngược 10 = x.',
            rightLabel: 'Phép so sánh bằng (==)',
            rightExample: 'x == 10',
            rightMeaning: 'Kiểm tra xem x có bằng 10 không, trả về True hoặc False (hai dấu bằng).',
            keyTakeaway: '1 dấu `=` là gán giá trị; 2 dấu `==` là so sánh.',
          },
          {
            leftLabel: 'Gán lại biến (x = x + 1)',
            leftExample: 'x = 5; x = x + 1',
            rightExample: '5 + 1 = x',
            leftMeaning: 'Hợp lệ trong Python: tính vế phải (5 + 1 = 6) rồi cập nhật biến x thành 6.',
            rightLabel: 'Viết ngược (Biểu thức = Biến)',
            rightMeaning: 'Báo lỗi SyntaxError vì vế trái bắt buộc phải là tên biến.',
            keyTakeaway: 'Vế trái dấu `=` luôn phải là tên biến!',
          },
        ],
        quickCheck: {
          prompt: 'Cho `x = 3`, sau đó thực hiện `x = x * 2 + 1`. Giá trị của `x` lúc này là:',
          options: ['3', '6', '7', 'Lỗi cú pháp'],
          correctIndex: 2,
          explanation: 'Tính vế phải với giá trị cũ x = 3: 3 * 2 + 1 = 7, sau đó gán 7 cho x.',
        },
        memeImage: '/assets/memes/tin_doge_ok.png',
      },
      {
        order: 3,
        title: 'Quy tắc đặt tên biến & Một số lưu ý',
        conceptSummary:
          'Khái niệm: Tên biến (định danh) chỉ được chứa chữ cái, chữ số và dấu gạch dưới (_), không trùng từ khóa của Python và phân biệt chữ hoa với chữ thường.',
        bullets: [
          'Chỉ dùng chữ cái (a–z, A–Z), chữ số (0–9) và dấu gạch dưới (_).',
          'Tên biến KHÔNG được bắt đầu bằng chữ số và KHÔNG chứa khoảng trắng hay kí tự đặc biệt (@, -, $, %).',
          'Không dùng từ khóa (keyword) của Python làm tên biến: `if`, `else`, `for`, `while`, `def`, `True`, `False`, `and`, `or`...',
          'Python phân biệt chữ hoa và chữ thường: `diem` và `Diem` là 2 biến hoàn toàn khác nhau.',
        ],
        distinctions: [
          {
            leftLabel: 'Tên biến HỢP LỆ',
            leftExample: 'diem_toan, _tong, x1, HoTen',
            leftMeaning: 'Bắt đầu bằng chữ cái hoặc dấu `_`, không có dấu cách, không trùng từ khóa.',
            rightLabel: 'Tên biến KHÔNG HỢP LỆ',
            rightExample: '10a, ho ten, diem-ly, if',
            rightMeaning: 'Bắt đầu bằng số (10a), chứa dấu cách (ho ten), dấu gạch ngang (-) hoặc trùng từ khóa (if).',
            keyTakeaway: 'Thay dấu cách bằng gạch dưới `_` và không bao giờ đặt số ở đầu tên!',
          },
        ],
        quickCheck: {
          prompt: 'Trong Python, cặp tên biến `tuoi` và `Tuoi` được hiểu như thế nào?',
          options: [
            'Là cùng một biến',
            'Là hai biến khác nhau vì Python phân biệt chữ hoa/thường',
            'Cả hai đều bị lỗi cú pháp',
            'Biến viết hoa luôn là hằng số không đổi được',
          ],
          correctIndex: 1,
          explanation: 'Python phân biệt chữ hoa và chữ thường (case-sensitive), nên `tuoi` và `Tuoi` là hai biến độc lập.',
        },
        memeImage: '/assets/memes/tin_pixel_cat.png',
      },
    ],
    questions: [
      {
        id: 'tin17-q1',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Trong Python, lệnh nào dưới đây là lệnh gán?',
        options: ['print("Hello")', 'x = 10', 'if x > 0:', 'for i in range(5):'],
        correctIndex: 1,
        explanation: 'Cấu trúc lệnh gán trong Python là `Tên biến = Biểu thức`, ví dụ `x = 10`.',
        memeHint: 'Tìm dấu `=` đứng giữa tên biến và giá trị nha!',
      },
      {
        id: 'tin17-q2',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Tên biến nào sau đây HỢP LỆ trong Python?',
        options: ['2diem', 'diem_toan', 'if', 'ho ten'],
        correctIndex: 1,
        explanation:
          'Tên biến không được bắt đầu bằng số (`2diem`), không chứa dấu cách (`ho ten`) và không trùng từ khóa (`if`). Vậy `diem_toan` hợp lệ.',
        memeHint: 'Dấu gạch dưới `_` được dùng thoải mái, đừng dùng dấu cách hoặc số đứng đầu!',
      },
      {
        id: 'tin17-q3',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Sau hai lệnh `a = 5` và `a = a + 3`, giá trị của biến `a` là:',
        options: ['5', '3', '8', '53'],
        correctIndex: 2,
        explanation: 'Lệnh `a = a + 3` lấy giá trị cũ của `a` (là 5) cộng thêm 3 được 8 rồi gán lại cho `a`.',
        memeHint: 'Tính vế phải trước: 5 + 3 = 8, rồi gán vô biến `a`!',
      },
      {
        id: 'tin17-q4',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Trong Python, lệnh gán `diem = 9.5` tạo ra biến `diem` có kiểu dữ liệu nào?',
        options: ['Số nguyên (int)', 'Số thực (float)', 'Xâu kí tự (str)', 'Logic (bool)'],
        correctIndex: 1,
        explanation: 'Giá trị 9.5 có phần thập phân nên Python tự xác định biến `diem` thuộc kiểu số thực (`float`).',
        memeHint: 'Có dấu chấm thập phân là float liền!',
      },
      {
        id: 'tin17-q5',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Cho đoạn lệnh: `x = 4`, `y = 6`, `x, y = y, x`. Giá trị mới của `x` và `y` lần lượt là:',
        options: ['4 và 6', '6 và 4', '6 và 6', '4 và 4'],
        correctIndex: 1,
        explanation: 'Python hỗ trợ gán đồng thời `x, y = y, x` để hoán đổi giá trị hai biến, kết quả `x = 6`, `y = 4`.',
        memeHint: 'Chiêu đổi chỗ siêu gọn của Python đó!',
      },
      {
        id: 'tin17-q6',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Trong Python, biến có cần khai báo kiểu dữ liệu tường minh trước khi gán giá trị không?',
        options: [
          'Bắt buộc khai báo kiểu trước như C++',
          'Không cần, biến được tạo tự động khi thực hiện lệnh gán',
          'Chỉ số nguyên mới không cần khai báo',
          'Phải khai báo bằng từ khóa var',
        ],
        correctIndex: 1,
        explanation: 'Trong Python, biến được khởi tạo ngay khi có lệnh gán giá trị đầu tiên mà không cần khai báo kiểu trước.',
        memeHint: 'Python cực chill: cứ gán là tự có biến!',
      },
      {
        id: 'tin17-q7',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Lệnh nào sau đây sẽ báo lỗi cú pháp (SyntaxError) trong Python?',
        options: ['ten = "An"', '_tuoi = 16', '10a = 25', 'TongDiem = 9'],
        correctIndex: 2,
        explanation: '`10a` bắt đầu bằng chữ số nên vi phạm quy tắc đặt tên biến trong Python.',
        memeHint: 'Số đứng đầu tên biến là bị Python thổi còi ngay!',
      },
      {
        id: 'tin17-q8',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Cho `a = 10`, `b = 3`, `c = a // b`. Giá trị của `c` là:',
        options: ['3.33', '3', '1', '30'],
        correctIndex: 1,
        explanation: 'Toán tử `//` là chia lấy phần nguyên: 10 chia 3 được thương nguyên là 3.',
        memeHint: 'Hai dấu `//` là chia lấy nguyên nha!',
      },
      {
        id: 'tin17-q9',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Cho `a = 10`, `b = 3`, `r = a % b`. Giá trị của `r` là:',
        options: ['3', '1', '0', '3.33'],
        correctIndex: 1,
        explanation: 'Toán tử `%` là chia lấy phần dư: 10 chia 3 dư 1.',
        memeHint: 'Phần trăm `%` trong lập trình là lấy phần dư!',
      },
      {
        id: 'tin17-q10',
        subjectId: 'tin',
        topicId: 'tin10-b17',
        prompt: 'Nhóm nào sau đây CHỈ toàn từ khóa của Python (không được đặt làm tên biến)?',
        options: [
          'ten, tuoi, diem',
          'if, for, while',
          'x, y, z',
          'so_1, so_2, tong',
        ],
        correctIndex: 1,
        explanation: '`if`, `for`, `while` đều là từ khóa điều khiển của Python nên không thể dùng làm tên biến.',
        memeHint: 'Tránh xa `if`, `while`, `for` khi đặt tên biến nhé!',
      },
    ],
  },
];

export const TIN10_UP_TO_17_QUESTIONS: Question[] = [
  ...TIN10_LESSONS[0].questions,
  ...TIN10_LESSONS[1].questions,
];

export const PYTHON_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

export function validatePythonVarName(name: string): {valid: boolean; reason: string} {
  const trimmed = name.trim();
  if (!trimmed) {
    return {valid: false, reason: 'Hãy nhập một tên biến để kiểm tra nhé!'};
  }
  if (name !== trimmed || /\s/.test(name)) {
    return {
      valid: false,
      reason: 'Sai rồi! Tên biến không được chứa khoảng trắng (dấu cách). Hãy thay bằng dấu gạch dưới `_`.',
    };
  }
  if (/^[0-9]/.test(trimmed)) {
    return {
      valid: false,
      reason: `Sai rồi! "${trimmed}" bắt đầu bằng chữ số — Python không cho phép số đứng đầu tên biến.`,
    };
  }
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(trimmed)) {
    return {
      valid: false,
      reason: `Sai rồi! "${trimmed}" chứa kí tự đặc biệt hoặc dấu tiếng Việt. Chỉ dùng chữ cái không dấu, số và dấu gạch dưới "_".`,
    };
  }
  if (PYTHON_KEYWORDS.has(trimmed)) {
    return {
      valid: false,
      reason: `Sai rồi! "${trimmed}" là từ khóa (keyword) dành riêng của Python nên không thể đặt làm tên biến.`,
    };
  }
  return {
    valid: true,
    reason: `Hợp lệ! "${trimmed}" đúng chuẩn quy tắc đặt tên biến trong Python.`,
  };
}
