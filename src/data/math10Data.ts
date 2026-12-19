import {MathChapter, MathExercise, MathLesson, MathSection, Question} from '../types/study';

const SECTION_MEMES = [
  '/assets/memes/sec_cat_1.png',
  '/assets/memes/sec_cat_2.png',
  '/assets/memes/sec_cat_3.png',
  '/assets/memes/sec_cat_4.png',
  '/assets/memes/sec_cat_5.png',
];

function buildStandardSections(
  lessonId: string,
  specs: Array<{
    title: string;
    theory: string[];
    exampleTitle: string;
    exampleBody: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>,
): MathSection[] {
  return specs.map((spec, idx) => ({
    id: `${lessonId}-sec-${idx + 1}`,
    order: idx + 1,
    title: `${idx + 1}. ${spec.title}`,
    memeImage: SECTION_MEMES[idx % SECTION_MEMES.length],
    theory: spec.theory,
    exampleTitle: spec.exampleTitle,
    exampleBody: spec.exampleBody,
    quickQuestion: {
      prompt: spec.prompt,
      options: spec.options,
      correctIndex: spec.correctIndex,
      explanation: spec.explanation,
    },
  }));
}

function buildExercises(
  lessonNumber: number,
  lessonId: string,
  specs: Array<{
    prompt: string;
    hint: string;
    options: string[];
    correctIndex: number;
    solution: string;
  }>,
): MathExercise[] {
  return specs.map((spec, idx) => ({
    id: `${lessonId}-ex-${idx + 1}`,
    label: `Bài ${lessonNumber}.${idx + 1}`,
    prompt: spec.prompt,
    hint: spec.hint,
    options: spec.options,
    correctIndex: spec.correctIndex,
    solution: spec.solution,
  }));
}

export const MATH10_CHAPTERS: MathChapter[] = [
  {
    id: 'ch-1',
    roman: 'I',
    title: 'CHƯƠNG I. MỆNH ĐỀ VÀ TẬP HỢP',
    volume: 1,
    chapterQuizTitle: 'Bài tập cuối chương I',
    lessons: [
      {
        id: 'toan10-b1',
        number: 1,
        title: 'Bài 1. Mệnh đề',
        chapterId: 'ch-1',
        chapterTitle: 'Chương I. Mệnh đề và tập hợp',
        volume: 1,
        sections: buildStandardSections('toan10-b1', [
          {
            title: 'Mệnh đề, mệnh đề chứa biến',
            theory: [
              'Mệnh đề là một khẳng định đúng hoặc sai. Một khẳng định không thể vừa đúng vừa sai.',
              'Câu hỏi, câu cảm thán, câu mệnh lệnh không phải là mệnh đề.',
              'Mệnh đề chứa biến là khẳng định chứa biến (ví dụ P(x): "x > 3") mà tính đúng sai phụ thuộc vào giá trị của biến.',
            ],
            exampleTitle: 'Ví dụ nhận biết mệnh đề',
            exampleBody:
              '"17 là số nguyên tố" là mệnh đề đúng. "Bạn ăn cơm chưa?" không phải mệnh đề. "2n + 1 chia hết cho 3" là mệnh đề chứa biến.',
            prompt: 'Phát biểu nào sau đây là một mệnh đề toán học?',
            options: [
              'Hôm nay trời đẹp quá!',
              'Số 2 là số nguyên tố chẵn duy nhất.',
              'x + 5 = 9.',
              'Hãy làm bài tập về nhà đi!',
            ],
            correctIndex: 1,
            explanation:
              '"Số 2 là số nguyên tố chẵn duy nhất" là một khẳng định đúng nên là mệnh đề. Câu cảm thán, câu lệnh và biểu thức chứa biến chưa gán giá trị không phải mệnh đề.',
          },
          {
            title: 'Mệnh đề phủ định',
            theory: [
              'Mệnh đề phủ định của P kí hiệu là P̄ ("không phải P").',
              'P và P̄ có tính đúng sai trái ngược nhau: P đúng thì P̄ sai và ngược lại.',
              'Phủ định của "≤" là ">", của "=" là "≠", của "chia hết" là "không chia hết".',
            ],
            exampleTitle: 'Ví dụ lập mệnh đề phủ định',
            exampleBody:
              'P: "π là số hữu tỉ" (sai) ⇒ P̄: "π không phải là số hữu tỉ" (đúng).',
            prompt: 'Mệnh đề phủ định của P: "2025 là số chẵn" là:',
            options: [
              '2025 là số nguyên tố',
              '2025 không phải là số chẵn',
              '2025 lớn hơn 2024',
              '2025 chia hết cho 5',
            ],
            correctIndex: 1,
            explanation:
              'Phủ định của "là số chẵn" là "không phải là số chẵn" (tức là số lẻ).',
          },
          {
            title: 'Mệnh đề kéo theo, mệnh đề đảo',
            theory: [
              'Mệnh đề "Nếu P thì Q" gọi là mệnh đề kéo theo, kí hiệu P ⇒ Q.',
              'P ⇒ Q chỉ sai khi P đúng và Q sai.',
              'Mệnh đề đảo của P ⇒ Q là Q ⇒ P. Nếu P ⇒ Q đúng, P là điều kiện đủ để có Q, Q là điều kiện cần để có P.',
            ],
            exampleTitle: 'Ví dụ điều kiện cần & đủ',
            exampleBody:
              'Cho "Nếu tứ giác ABCD là hình thoi thì AC ⊥ BD" (đúng). Mệnh đề đảo "Nếu AC ⊥ BD thì ABCD là hình thoi" là sai.',
            prompt: 'Mệnh đề P ⇒ Q chỉ sai trong trường hợp nào?',
            options: [
              'P đúng, Q đúng',
              'P sai, Q đúng',
              'P đúng, Q sai',
              'P sai, Q sai',
            ],
            correctIndex: 2,
            explanation:
              'Theo bảng chân trị, mệnh đề kéo theo P ⇒ Q chỉ sai khi giả thiết P đúng nhưng kết luận Q sai.',
          },
          {
            title: 'Mệnh đề tương đương',
            theory: [
              'Nếu cả P ⇒ Q và Q ⇒ P đều đúng thì P và Q là hai mệnh đề tương đương, kí hiệu P ⇔ Q.',
              'Đọc là "P khi và chỉ khi Q" hoặc "P là điều kiện cần và đủ để có Q".',
              'P ⇔ Q đúng khi P và Q cùng đúng hoặc cùng sai.',
            ],
            exampleTitle: 'Ví dụ mệnh đề tương đương',
            exampleBody:
              '"Tam giác ABC đều ⇔ Tam giác ABC có ba góc bằng nhau" là mệnh đề đúng.',
            prompt: 'Cặp mệnh đề nào sau đây tương đương nhau?',
            options: [
              'x = 2 và x² = 4',
              'Tam giác ABC vuông tại A và AB² + AC² = BC²',
              'Số tự nhiên n chia hết cho 2 và n chia hết cho 4',
              'Tứ giác là hình bình hành và Tứ giác là hình chữ nhật',
            ],
            correctIndex: 1,
            explanation:
              'Theo định lí Py-ta-go thuận và đảo, tam giác ABC vuông tại A ⇔ AB² + AC² = BC².',
          },
          {
            title: 'Mệnh đề có chứa kí hiệu ∀, ∃',
            theory: [
              '∀ đọc là "với mọi": ∀x ∈ X, P(x) đúng khi P(x) đúng với tất cả x thuộc X.',
              '∃ đọc là "tồn tại": ∃x ∈ X, P(x) đúng khi có ít nhất một x thuộc X làm P(x) đúng.',
              'Phủ định của "∀x ∈ X, P(x)" là "∃x ∈ X, P̄(x)". Phủ định của "∃x ∈ X, P(x)" là "∀x ∈ X, P̄(x)".',
            ],
            exampleTitle: 'Ví dụ phủ định ∀ và ∃',
            exampleBody:
              'Phủ định của "∀x ∈ ℝ, x² ≥ 0" là "∃x ∈ ℝ, x² < 0".',
            prompt: 'Phủ định của mệnh đề "∀x ∈ ℝ, x² + 1 > 0" là:',
            options: [
              '∀x ∈ ℝ, x² + 1 ≤ 0',
              '∃x ∈ ℝ, x² + 1 < 0',
              '∃x ∈ ℝ, x² + 1 ≤ 0',
              '∃x ∈ ℝ, x² + 1 ≠ 0',
            ],
            correctIndex: 2,
            explanation:
              'Đổi ∀ thành ∃ và đổi dấu ">" thành "≤", ta được: ∃x ∈ ℝ, x² + 1 ≤ 0.',
          },
        ]),
        exercises: buildExercises(1, 'toan10-b1', [
          {
            prompt: 'Trong các câu sau, câu nào KHÔNG phải là mệnh đề?',
            hint: 'Mệnh đề phải xác định được tính đúng hoặc sai.',
            options: [
              'Số 15 chia hết cho 3.',
              'Hà Nội là thủ đô của Việt Nam.',
              '2x + 1 > 5.',
              'Tổng ba góc trong một tam giác bằng 180°.',
            ],
            correctIndex: 2,
            solution: '"2x + 1 > 5" là mệnh đề chứa biến, chưa phải mệnh đề vì chưa biết giá trị của x.',
          },
          {
            prompt: 'Xét tính đúng sai của mệnh đề: P: "√2 là số vô tỉ" và Q: "(-3)² = -9".',
            hint: 'Bình phương một số âm luôn dương.',
            options: [
              'P đúng, Q đúng',
              'P đúng, Q sai',
              'P sai, Q đúng',
              'P sai, Q sai',
            ],
            correctIndex: 1,
            solution: '√2 là số vô tỉ (P đúng). Còn (-3)² = 9 ≠ -9 nên Q sai.',
          },
          {
            prompt: 'Lập mệnh đề phủ định của R: "Mọi hình vuông đều là hình thoi".',
            hint: 'Phủ định của "Mọi..." là "Tồn tại một...".',
            options: [
              'Mọi hình vuông đều không phải hình thoi.',
              'Có ít nhất một hình vuông không phải là hình thoi.',
              'Mọi hình thoi đều là hình vuông.',
              'Không có hình vuông nào là hình thoi.',
            ],
            correctIndex: 1,
            solution: 'Phủ định của "∀ hình vuông là hình thoi" là "∃ hình vuông không phải là hình thoi".',
          },
          {
            prompt: 'Phát biểu mệnh đề đảo của: "Nếu số tự nhiên n tận cùng bằng 0 thì n chia hết cho 5".',
            hint: 'Đảo ngược giả thiết và kết luận.',
            options: [
              'Nếu n chia hết cho 5 thì n tận cùng bằng 0.',
              'Nếu n không tận cùng bằng 0 thì n không chia hết cho 5.',
              'n chia hết cho 5 khi và chỉ khi n tận cùng bằng 0.',
              'Nếu n không chia hết cho 5 thì n tận cùng bằng 0.',
            ],
            correctIndex: 0,
            solution: 'Mệnh đề đảo của P ⇒ Q là Q ⇒ P: "Nếu n chia hết cho 5 thì n tận cùng bằng 0" (lưu ý mệnh đề đảo này sai vì n = 15).',
          },
          {
            prompt: 'Cho A: "Tam giác ABC cân tại A" và B: "Tam giác ABC có AB = AC". Quan hệ giữa A và B là:',
            hint: 'Kiểm tra cả chiều thuận A ⇒ B và chiều đảo B ⇒ A.',
            options: [
              'A ⇒ B đúng nhưng B ⇒ A sai',
              'B ⇒ A đúng nhưng A ⇒ B sai',
              'A ⇔ B đúng',
              'Cả hai chiều đều sai',
            ],
            correctIndex: 2,
            solution: 'Theo định nghĩa tam giác cân tại A, A ⇔ B là mệnh đề tương đương đúng.',
          },
          {
            prompt: 'Mệnh đề nào sau đây là ĐÚNG?',
            hint: 'Thử kiểm tra với x = 0 hoặc x = -1.',
            options: [
              '∀x ∈ ℝ, x² > 0',
              '∃x ∈ ℝ, x² < 0',
              '∀n ∈ ℕ, n² ≥ n',
              '∃n ∈ ℕ, n < 0',
            ],
            correctIndex: 2,
            solution: 'Với mọi số tự nhiên n ∈ {0, 1, 2, ...}, ta luôn có n² - n = n(n - 1) ≥ 0 nên n² ≥ n là đúng.',
          },
          {
            prompt: 'Tìm giá trị nguyên của n để mệnh đề chứa biến P(n): "n² - 1 chia hết cho 4" là đúng với n ∈ {1, 2, 3, 4}?',
            hint: 'Thử từng giá trị n = 1, 2, 3, 4 vào n² - 1.',
            options: ['n = 2 và n = 4', 'n = 1 và n = 3', 'Chỉ n = 1', 'Chỉ n = 3'],
            correctIndex: 1,
            solution: 'Với n = 1: 1² - 1 = 0 chia hết cho 4. Với n = 3: 3² - 1 = 8 chia hết cho 4. Với n = 2, 4 cho 3 và 15 không chia hết cho 4.',
          },
        ]),
      },
      {
        id: 'toan10-b2',
        number: 2,
        title: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
        chapterId: 'ch-1',
        chapterTitle: 'Chương I. Mệnh đề và tập hợp',
        volume: 1,
        sections: buildStandardSections('toan10-b2', [
          {
            title: 'Khái niệm tập hợp & tập con',
            theory: [
              'Tập hợp có thể cho bằng cách liệt kê phần tử hoặc chỉ ra tính chất đặc trưng.',
              'Tập rỗng ∅ là tập không chứa phần tử nào. ∅ là tập con của mọi tập hợp.',
              'A ⊂ B nếu mọi phần tử thuộc A đều thuộc B.',
            ],
            exampleTitle: 'Ví dụ tập hợp con',
            exampleBody: 'Tập A = {1; 2} có 2² = 4 tập con là: ∅, {1}, {2}, {1; 2}.',
            prompt: 'Tập hợp X = {a, b, c} có bao nhiêu tập hợp con?',
            options: ['3', '6', '8', '9'],
            correctIndex: 2,
            explanation: 'Tập hợp có n phần tử sẽ có 2ⁿ tập con. Với n = 3, số tập con là 2³ = 8.',
          },
          {
            title: 'Giao, Hợp, Hiệu và Phần bù',
            theory: [
              'Giao A ∩ B = {x | x ∈ A và x ∈ B}.',
              'Hợp A ∪ B = {x | x ∈ A hoặc x ∈ B}.',
              'Hiệu A \\ B = {x | x ∈ A và x ∉ B}. Nếu A ⊂ E thì phần bù C_E(A) = E \\ A.',
            ],
            exampleTitle: 'Ví dụ các phép toán tập hợp',
            exampleBody: 'Với A = {1, 2, 3} và B = {2, 3, 4}: A ∩ B = {2, 3}, A ∪ B = {1, 2, 3, 4}, A \\ B = {1}.',
            prompt: 'Cho A = (-2; 5] và B = [1; 7). Tập hợp A ∩ B là:',
            options: ['(-2; 7)', '[1; 5]', '(-2; 1)', '(5; 7)'],
            correctIndex: 1,
            explanation: 'Biểu diễn trên trục số, phần chung của (-2; 5] và [1; 7) là đoạn [1; 5].',
          },
          {
            title: 'Các tập con thường dùng của ℝ',
            theory: [
              'Khoảng (a; b) = {x ∈ ℝ | a < x < b}. Đoạn [a; b] = {x ∈ ℝ | a ≤ x ≤ b}.',
              'Nửa khoảng [a; b), (a; b], (-∞; a], [a; +∞).',
              'Luôn vẽ trục số khi tìm giao, hợp, hiệu của các khoảng đoạn!',
            ],
            exampleTitle: 'Ví dụ phần bù trên ℝ',
            exampleBody: 'C_ℝ((-∞; 3)) = ℝ \\ (-∞; 3) = [3; +∞).',
            prompt: 'Tập hợp ℝ \\ [-1; 4) bằng:',
            options: [
              '(-∞; -1) ∪ [4; +∞)',
              '(-∞; -1] ∪ (4; +∞)',
              '(-∞; -1) ∪ (4; +∞)',
              '[-1; 4]',
            ],
            correctIndex: 0,
            explanation: 'Loại bỏ các phần tử từ -1 (lấy) đến trước 4 (không lấy) khỏi ℝ, còn lại x < -1 hoặc x ≥ 4.',
          },
        ]),
        exercises: buildExercises(2, 'toan10-b2', [
          {
            prompt: 'Viết tập hợp A = {x ∈ ℕ | x < 5} bằng cách liệt kê phần tử:',
            hint: 'Số tự nhiên ℕ bắt đầu từ 0.',
            options: ['{1; 2; 3; 4}', '{0; 1; 2; 3; 4}', '{0; 1; 2; 3; 4; 5}', '{1; 2; 3; 4; 5}'],
            correctIndex: 1,
            solution: 'Các số tự nhiên nhỏ hơn 5 là 0, 1, 2, 3, 4.',
          },
          {
            prompt: 'Cho A = {1; 2; 3; 5} và B = {2; 4; 5; 6}. Tập hợp A \\ B là:',
            hint: 'Lấy những phần tử thuộc A nhưng không thuộc B.',
            options: ['{2; 5}', '{1; 3}', '{4; 6}', '{1; 2; 3; 4; 5; 6}'],
            correctIndex: 1,
            solution: '2 và 5 có mặt trong B nên loại; còn lại {1; 3}.',
          },
          {
            prompt: 'Lớp 10A có 40 học sinh, trong đó 25 bạn thích Toán, 20 bạn thích Tin và 10 bạn thích cả hai môn. Có bao nhiêu bạn không thích cả Toán lẫn Tin?',
            hint: 'Dùng công thức n(A ∪ B) = n(A) + n(B) - n(A ∩ B).',
            options: ['3', '5', '10', '15'],
            correctIndex: 1,
            solution: 'Số bạn thích ít nhất 1 môn là 25 + 20 - 10 = 35. Số bạn không thích môn nào là 40 - 35 = 5.',
          },
        ]),
      },
    ],
  },
  {
    id: 'ch-2',
    roman: 'II',
    title: 'CHƯƠNG II. BẤT PHƯƠNG TRÌNH VÀ HỆ BẤT PHƯƠNG TRÌNH BẬC NHẤT HAI ẨN',
    volume: 1,
    chapterQuizTitle: 'Bài tập cuối chương II',
    lessons: [
      createStandardLesson(
        3,
        'ch-2',
        'Chương II. Bất phương trình bậc nhất hai ẩn',
        1,
        'Bài 3. Bất phương trình bậc nhất hai ẩn',
        'Dạng tổng quát ax + by ≤ c (hoặc <, >, ≥) với a, b không đồng thời bằng 0.',
        'Điểm (x₀; y₀) thuộc miền nghiệm khi thay vào bất phương trình cho khẳng định đúng.',
        'Điểm nào thuộc miền nghiệm của bất phương trình 2x - y > 3?',
        ['(0; 0)', '(1; 1)', '(3; 1)', '(2; 2)'],
        2,
        'Thay (3; 1): 2·3 - 1 = 5 > 3 (đúng). Các điểm khác đều cho kết quả ≤ 3.',
      ),
      createStandardLesson(
        4,
        'ch-2',
        'Chương II. Bất phương trình bậc nhất hai ẩn',
        1,
        'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
        'Miền nghiệm của hệ là giao các miền nghiệm của từng bất phương trình trong hệ.',
        'Bài toán tối ưu tuyến tính F(x; y) = ax + by thường đạt GTLN/GTNN tại các đỉnh của miền đa giác nghiệm.',
        'Giá trị lớn nhất của F = x + 2y trên miền tam giác có các đỉnh O(0;0), A(4;0), B(0;3) là:',
        ['4', '5', '6', '8'],
        2,
        'Tính tại các đỉnh: F(0;0)=0, F(4;0)=4, F(0;3)=6. Vậy GTLN bằng 6.',
      ),
    ],
  },
  {
    id: 'ch-3',
    roman: 'III',
    title: 'CHƯƠNG III. HỆ THỨC LƯỢNG TRONG TAM GIÁC',
    volume: 1,
    chapterQuizTitle: 'Bài tập cuối chương III',
    lessons: [
      createStandardLesson(
        5,
        'ch-3',
        'Chương III. Hệ thức lượng trong tam giác',
        1,
        'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
        'Với góc α ∈ [0°; 180°]: sin(180° - α) = sin α; cos(180° - α) = -cos α.',
        'Hai góc phụ nhau (α + β = 90°) thì sin α = cos β; hai góc bù nhau có sin bằng nhau, cos đối nhau.',
        'Giá trị của cos 120° bằng:',
        ['1/2', '-1/2', '√3/2', '-√3/2'],
        1,
        'cos 120° = -cos 60° = -1/2.',
      ),
      createStandardLesson(
        6,
        'ch-3',
        'Chương III. Hệ thức lượng trong tam giác',
        1,
        'Bài 6. Hệ thức lượng trong tam giác',
        'Định lí côsin: a² = b² + c² - 2bc·cos A. Định lí sin: a/sin A = b/sin B = c/sin C = 2R.',
        'Diện tích tam giác: S = ½ bc sin A = √[p(p-a)(p-b)(p-c)] (Công thức Hê-rông).',
        'Tam giác ABC có b = 4, c = 5 và góc A = 60°. Độ dài cạnh a là:',
        ['√21', '√41', '√61', '21'],
        0,
        'Theo định lí côsin: a² = 4² + 5² - 2·4·5·cos 60° = 16 + 25 - 20 = 21 ⇒ a = √21.',
      ),
    ],
  },
  {
    id: 'ch-4',
    roman: 'IV',
    title: 'CHƯƠNG IV. VECTƠ',
    volume: 1,
    chapterQuizTitle: 'Bài tập cuối chương IV',
    lessons: [
      createStandardLesson(7, 'ch-4', 'Chương IV. Vectơ', 1, 'Bài 7. Các khái niệm mở đầu', 'Vectơ là đoạn thẳng có hướng. Hai vectơ bằng nhau khi cùng hướng và cùng độ dài.', 'Vectơ-không có điểm đầu và điểm cuối trùng nhau, cùng hướng với mọi vectơ.', 'Cho hình bình hành ABCD. Vectơ nào bằng vectơ AB⃗?', ['CD⃗', 'DC⃗', 'BC⃗', 'DA⃗'], 1, 'Trong hình bình hành ABCD, cạnh AB và DC song song, cùng hướng từ A→B và D→C nên AB⃗ = DC⃗.'),
      createStandardLesson(8, 'ch-4', 'Chương IV. Vectơ', 1, 'Bài 8. Tổng và hiệu của hai vectơ', 'Quy tắc ba điểm: AB⃗ + BC⃗ = AC⃗. Quy tắc hình bình hành: AB⃗ + AD⃗ = AC⃗.', 'Hiệu vectơ: OB⃗ - OA⃗ = AB⃗. I là trung điểm AB ⇔ IA⃗ + IB⃗ = 0⃗.', 'Với 3 điểm A, B, C bất kì, AB⃗ - AC⃗ bằng:', ['BC⃗', 'CB⃗', 'AC⃗', '0⃗'], 1, 'Theo quy tắc hiệu hai vectơ chung gốc: AB⃗ - AC⃗ = CB⃗.'),
      createStandardLesson(9, 'ch-4', 'Chương IV. Vectơ', 1, 'Bài 9. Tích của một vectơ với một số', 'k·a⃗ cùng hướng a⃗ nếu k > 0, ngược hướng nếu k < 0 và có độ dài |k|·|a⃗|.', 'G là trọng tâm tam giác ABC ⇔ GA⃗ + GB⃗ + GC⃗ = 0⃗.', 'Cho M là trung điểm BC của tam giác ABC. Đẳng thức nào đúng?', ['AB⃗ + AC⃗ = AM⃗', 'AB⃗ + AC⃗ = 2AM⃗', 'AB⃗ - AC⃗ = 2AM⃗', 'AM⃗ = 2(AB⃗ + AC⃗)'], 1, 'Theo tính chất trung tuyến: AB⃗ + AC⃗ = 2AM⃗.'),
      createStandardLesson(10, 'ch-4', 'Chương IV. Vectơ', 1, 'Bài 10. Vectơ trong mặt phẳng tọa độ', 'Nếu A(x_A; y_A) và B(x_B; y_B) thì AB⃗ = (x_B - x_A; y_B - y_A).', 'Hai vectơ u⃗(x₁; y₁) và v⃗(x₂; y₂) cùng phương ⇔ x₁y₂ - x₂y₁ = 0.', 'Cho A(1; 3) và B(4; -1). Độ dài đoạn AB là:', ['3', '4', '5', '7'], 2, 'AB⃗ = (3; -4) ⇒ AB = √(3² + (-4)²) = 5.'),
      createStandardLesson(11, 'ch-4', 'Chương IV. Vectơ', 1, 'Bài 11. Tích vô hướng của hai vectơ', 'a⃗ · b⃗ = |a⃗|·|b⃗|·cos(a⃗, b⃗) = x₁x₂ + y₁y₂.', 'Hai vectơ vuông góc khi và chỉ khi tích vô hướng bằng 0.', 'Cho u⃗ = (2; -3) và v⃗ = (6; m). Tìm m để u⃗ ⊥ v⃗:', ['4', '-4', '9', '-9'], 0, 'u⃗ · v⃗ = 2·6 + (-3)·m = 0 ⇒ 12 - 3m = 0 ⇒ m = 4.'),
    ],
  },
  {
    id: 'ch-5',
    roman: 'V',
    title: 'CHƯƠNG V. CÁC SỐ ĐẶC TRƯNG CỦA MẪU SỐ LIỆU KHÔNG GHÉP NHÓM',
    volume: 1,
    chapterQuizTitle: 'Bài tập cuối chương V',
    lessons: [
      createStandardLesson(12, 'ch-5', 'Chương V. Mẫu số liệu không ghép nhóm', 1, 'Bài 12. Số gần đúng và sai số', 'Sai số tuyệt đối Δ_a = |ā - a|. Sai số tương đối δ_a = Δ_a / |a|.', 'Quy tròn theo độ chính xác d: làm tròn đến hàng ngay bên trái hàng đầu tiên khác 0 của d.', 'Quy tròn số 3,14159 với độ chính xác d = 0,005 ta được:', ['3,1', '3,14', '3,142', '3,15'], 1, 'd = 0,005 ở hàng phần nghìn nên làm tròn đến hàng phần trăm được 3,14.'),
      createStandardLesson(13, 'ch-5', 'Chương V. Mẫu số liệu không ghép nhóm', 1, 'Bài 13. Các số đặc trưng đo xu thế trung tâm', 'Số trung bình x̄, Trung vị M_e (giá trị ở giữa dãy đã sắp xếp), Tứ phân vị Q₁, Q₂, Q₃ và Mốt M₀.', 'Mốt là giá trị xuất hiện với tần số lớn nhất trong mẫu.', 'Tìm trung vị của mẫu số liệu: 2, 5, 7, 3, 9:', ['3', '5', '6', '7'], 1, 'Sắp xếp tăng dần: 2, 3, 5, 7, 9. Giá trị đứng chính giữa là 5.'),
      createStandardLesson(14, 'ch-5', 'Chương V. Mẫu số liệu không ghép nhóm', 1, 'Bài 14. Các số đặc trưng đo độ phân tán', 'Khoảng biến thiên R = x_max - x_min. Khoảng tứ phân vị Δ_Q = Q₃ - Q₁.', 'Phương sai s² đo mức độ phân tán quanh số trung bình; độ lệch chuẩn s = √(s²).', 'Khoảng biến thiên của mẫu số liệu {4; 7; 12; 5; 19; 8} là:', ['12', '15', '19', '8'], 1, 'R = x_max - x_min = 19 - 4 = 15.'),
    ],
  },
  {
    id: 'ch-6',
    roman: 'VI',
    title: 'CHƯƠNG VI. HÀM SỐ, ĐỒ THỊ VÀ ỨNG DỤNG',
    volume: 2,
    chapterQuizTitle: 'Bài tập cuối chương VI',
    lessons: [
      createStandardLesson(15, 'ch-6', 'Chương VI. Hàm số, đồ thị và ứng dụng', 2, 'Bài 15. Hàm số', 'Tập xác định D gồm các giá trị x làm biểu thức f(x) có nghĩa (mẫu ≠ 0, biểu thức trong căn bậc hai ≥ 0).', 'Hàm đồng biến trên (a; b) nếu x₁ < x₂ ⇒ f(x₁) < f(x₂).', 'Tập xác định của hàm số y = √(x - 2) là:', ['[2; +∞)', '(2; +∞)', '(-∞; 2]', 'ℝ \\ {2}'], 0, 'Điều kiện: x - 2 ≥ 0 ⇔ x ≥ 2 ⇒ D = [2; +∞).'),
      createStandardLesson(16, 'ch-6', 'Chương VI. Hàm số, đồ thị và ứng dụng', 2, 'Bài 16. Hàm số bậc hai', 'Đồ thị y = ax² + bx + c (a ≠ 0) là parabol có đỉnh I(-b/2a; -Δ/4a) và trục đối xứng x = -b/2a.', 'Nếu a > 0 bề lõm quay lên (đạt GTNN tại đỉnh); nếu a < 0 bề lõm quay xuống.', 'Hoành độ đỉnh của parabol y = x² - 4x + 5 là:', ['x = -2', 'x = 2', 'x = 4', 'x = 1'], 1, 'x_I = -b/(2a) = -(-4)/(2·1) = 2.'),
      createStandardLesson(17, 'ch-6', 'Chương VI. Hàm số, đồ thị và ứng dụng', 2, 'Bài 17. Dấu của tam thức bậc hai', 'Nếu Δ < 0 thì f(x) = ax² + bx + c luôn cùng dấu với a với mọi x ∈ ℝ.', 'Nếu Δ > 0, trong khoảng hai nghiệm f(x) trái dấu a, ngoài khoảng hai nghiệm cùng dấu a.', 'Tập nghiệm của bất phương trình x² - 5x + 6 ≤ 0 là:', ['[2; 3]', '(-∞; 2] ∪ [3; +∞)', '(2; 3)', '[1; 6]'], 0, 'Tam thức có 2 nghiệm x = 2, x = 3 và a = 1 > 0 nên ≤ 0 trong đoạn [2; 3].'),
      createStandardLesson(18, 'ch-6', 'Chương VI. Hàm số, đồ thị và ứng dụng', 2, 'Bài 18. Phương trình quy về phương trình bậc hai', '√f(x) = √g(x): bình phương hai vế rồi thử lại nghiệm vào điều kiện f(x) ≥ 0, g(x) ≥ 0.', '√f(x) = g(x) ⇔ g(x) ≥ 0 và f(x) = [g(x)]².', 'Số nghiệm của phương trình √(x² - 3) = x - 1 là:', ['0', '1', '2', '3'], 1, 'Điều kiện x ≥ 1. Bình phương: x² - 3 = x² - 2x + 1 ⇒ 2x = 4 ⇒ x = 2 (thỏa mãn). Có 1 nghiệm.'),
    ],
  },
  {
    id: 'ch-7',
    roman: 'VII',
    title: 'CHƯƠNG VII. PHƯƠNG PHÁP TỌA ĐỘ TRONG MẶT PHẲNG',
    volume: 2,
    chapterQuizTitle: 'Bài tập cuối chương VII',
    lessons: [
      createStandardLesson(19, 'ch-7', 'Chương VII. Phương pháp tọa độ trong mặt phẳng', 2, 'Bài 19. Phương trình đường thẳng', 'Vectơ pháp tuyến n⃗(a; b) vuông góc với đường thẳng ax + by + c = 0.', 'Vectơ chỉ phương u⃗ = (-b; a) song song hoặc trùng với đường thẳng.', 'Một vectơ pháp tuyến của đường thẳng 3x - 2y + 7 = 0 là:', ['(3; 2)', '(3; -2)', '(2; 3)', '(-2; 3)'], 1, 'Đọc trực tiếp hệ số của x và y: n⃗ = (3; -2).'),
      createStandardLesson(20, 'ch-7', 'Chương VII. Phương pháp tọa độ trong mặt phẳng', 2, 'Bài 20. Vị trí tương đối, góc và khoảng cách', 'Khoảng cách từ M(x₀; y₀) đến Δ: ax + by + c = 0 là |ax₀ + by₀ + c| / √(a² + b²).', 'Góc giữa hai đường thẳng có cos φ = |n₁⃗ · n₂⃗| / (|n₁⃗|·|n₂⃗|).', 'Khoảng cách từ O(0; 0) đến đường thẳng 3x + 4y - 10 = 0 là:', ['1', '2', '5', '10'], 1, 'd = |0 + 0 - 10| / √(3² + 4²) = 10 / 5 = 2.'),
      createStandardLesson(21, 'ch-7', 'Chương VII. Phương pháp tọa độ trong mặt phẳng', 2, 'Bài 21. Đường tròn trong mặt phẳng tọa độ', 'Đường tròn tâm I(a; b) bán kính R có phương trình (x - a)² + (y - b)² = R².', 'Dạng khai triển x² + y² - 2ax - 2by + c = 0 là đường tròn nếu a² + b² - c > 0.', 'Tâm I và bán kính R của đường tròn (x - 2)² + (y + 3)² = 16 là:', ['I(2; -3), R = 4', 'I(-2; 3), R = 4', 'I(2; -3), R = 16', 'I(2; 3), R = 4'], 0, 'Đối chiếu dạng chuẩn: a = 2, b = -3, R = √16 = 4.'),
      createStandardLesson(22, 'ch-7', 'Chương VII. Phương pháp tọa độ trong mặt phẳng', 2, 'Bài 22. Ba đường conic', 'Elip chính tắc: x²/a² + y²/b² = 1 (a > b > 0, c² = a² - b²).', 'Hypebol: x²/a² - y²/b² = 1. Parabol: y² = 2px.', 'Độ dài trục lớn của Elip x²/25 + y²/9 = 1 là:', ['5', '6', '10', '25'], 2, 'Ta có a² = 25 ⇒ a = 5 ⇒ độ dài trục lớn 2a = 10.'),
    ],
  },
  {
    id: 'ch-8',
    roman: 'VIII',
    title: 'CHƯƠNG VIII. ĐẠI SỐ TỔ HỢP',
    volume: 2,
    chapterQuizTitle: 'Bài tập cuối chương VIII',
    lessons: [
      createStandardLesson(23, 'ch-8', 'Chương VIII. Đại số tổ hợp', 2, 'Bài 23. Quy tắc đếm', 'Quy tắc cộng: công việc có nhiều phương án độc lập. Quy tắc nhân: công việc gồm nhiều bước liên tiếp.', 'Sơ đồ hình cây giúp kiểm soát các trường hợp tránh đếm sót hoặc đếm lặp.', 'Có 4 áo và 3 quần khác nhau. Có bao nhiêu cách chọn một bộ gồm 1 áo và 1 quần?', ['7', '12', '24', '64'], 1, 'Theo quy tắc nhân: 4 × 3 = 12 cách.'),
      createStandardLesson(24, 'ch-8', 'Chương VIII. Đại số tổ hợp', 2, 'Bài 24. Hoán vị, chỉnh hợp và tổ hợp', 'Hoán vị P_n = n!. Chỉnh hợp A_n^k = n!/(n-k)! (có thứ tự). Tổ hợp C_n^k = n!/[k!(n-k)!] (không thứ tự).', 'Chọn ban cán sự có chức danh dùng chỉnh hợp; chọn nhóm bạn dùng tổ hợp.', 'Số cách chọn 2 học sinh từ 10 học sinh đi trực nhật là:', ['20', '45', '90', '100'], 1, 'Không phân biệt thứ tự nên dùng tổ hợp: C₁₀² = (10·9)/2 = 45 cách.'),
      createStandardLesson(25, 'ch-8', 'Chương VIII. Đại số tổ hợp', 2, 'Bài 25. Nhị thức Newton', '(a + b)⁴ = a⁴ + 4a³b + 6a²b² + 4ab³ + b⁴; (a + b)⁵ có 6 số hạng.', 'Hệ số của số hạng thứ k+1 là C_n^k.', 'Hệ số của x² trong khai triển (x + 2)⁴ là:', ['4', '12', '24', '48'], 2, 'Số hạng chứa x² là C₄² · x² · 2² = 6 · 4 · x² = 24x².'),
    ],
  },
  {
    id: 'ch-9',
    roman: 'IX',
    title: 'CHƯƠNG IX. TÍNH XÁC SUẤT THEO ĐỊNH NGHĨA CỔ ĐIỂN',
    volume: 2,
    chapterQuizTitle: 'Bài tập cuối chương IX',
    lessons: [
      createStandardLesson(26, 'ch-9', 'Chương IX. Xác suất cổ điển', 2, 'Bài 26. Biến cố và định nghĩa cổ điển của xác suất', 'Xác suất P(A) = n(A) / n(Ω), luôn thỏa mãn 0 ≤ P(A) ≤ 1.', 'Biến cố đối Ā thỏa mãn P(Ā) = 1 - P(A).', 'Gieo một con xúc xắc cân đối. Xác suất xuất hiện mặt có số chấm chẵn là:', ['1/6', '1/3', '1/2', '2/3'], 2, 'Ω = {1..6} (n=6), A = {2, 4, 6} (n=3) ⇒ P(A) = 3/6 = 1/2.'),
      createStandardLesson(27, 'ch-9', 'Chương IX. Xác suất cổ điển', 2, 'Bài 27. Thực hành tính xác suất theo định nghĩa cổ điển', 'Kết hợp quy tắc đếm / tổ hợp để tính n(Ω) và n(A).', 'Với bài toán "có ít nhất 1", nên dùng biến cố đối để tính nhanh hơn.', 'Tung đồng xu cân đối 2 lần. Xác suất để có ít nhất một lần xuất hiện mặt sấp là:', ['1/4', '1/2', '3/4', '1'], 2, 'Biến cố đối là cả 2 lần đều ngửa (1/4) ⇒ P(ít nhất 1 sấp) = 1 - 1/4 = 3/4.'),
    ],
  },
];

function createStandardLesson(
  num: number,
  chapterId: string,
  chapterTitle: string,
  volume: 1 | 2,
  title: string,
  theory1: string,
  theory2: string,
  qPrompt: string,
  qOptions: string[],
  qCorrect: number,
  qExpl: string,
): MathLesson {
  const id = `toan10-b${num}`;
  return {
    id,
    number: num,
    title,
    chapterId,
    chapterTitle,
    volume,
    sections: buildStandardSections(id, [
      {
        title: 'Kiến thức trọng tâm cần nhớ',
        theory: [theory1, theory2],
        exampleTitle: 'Ghi nhớ nhanh công thức',
        exampleBody: `${theory1} Mẹo: Gạch chân từ khóa trong đề bài trước khi tính.`,
        prompt: qPrompt,
        options: qOptions,
        correctIndex: qCorrect,
        explanation: qExpl,
      },
      {
        title: 'Phương pháp giải dạng toán điển hình',
        theory: [
          'Bước 1: Xác định điều kiện xác định và dữ kiện giả thiết.',
          'Bước 2: Áp dụng đúng định lí / công thức trọng tâm của bài.',
          'Bước 3: Kiểm tra lại kết quả và loại nghiệm ngoại lai nếu có.',
        ],
        exampleTitle: 'Ví dụ minh họa mẫu',
        exampleBody: qExpl,
        prompt: `Khi giải bài tập thuộc ${title}, bước đầu tiên quan trọng nhất là gì?`,
        options: [
          'Đọc lướt rồi chọn đại đáp án',
          'Kiểm tra điều kiện xác định và tóm tắt giả thiết',
          'Bỏ qua đơn vị đo',
          'Chỉ nhớ kết quả số',
        ],
        correctIndex: 1,
        explanation: 'Kiểm tra điều kiện và tóm tắt đúng giả thiết giúp tránh 90% lỗi sai mất điểm.',
      },
    ]),
    exercises: buildExercises(num, id, [
      {
        prompt: qPrompt,
        hint: theory1,
        options: qOptions,
        correctIndex: qCorrect,
        solution: qExpl,
      },
      {
        prompt: `Câu vận dụng (${title}): Nhận định nào sau đây phù hợp với kiến thức trọng tâm của bài?`,
        hint: theory2,
        options: [
          theory2,
          'Không cần xét điều kiện khi biến đổi biểu thức.',
          'Mọi công thức chỉ áp dụng cho số âm.',
          'Không thể kiểm tra lại bằng cách thay số.',
        ],
        correctIndex: 0,
        solution: theory2,
      },
    ]),
  };
}

export const ALL_MATH10_LESSONS: MathLesson[] = MATH10_CHAPTERS.flatMap((c) => c.lessons);
export const TOTAL_MATH10_LESSONS = ALL_MATH10_LESSONS.length; // 27 lessons

export function buildChapterQuizQuestions(chapter: MathChapter): Question[] {
  const qs: Question[] = [];
  chapter.lessons.forEach((lesson) => {
    lesson.sections.forEach((sec, idx) => {
      if (idx === 0) {
        qs.push({
          id: `cq-${lesson.id}-${sec.id}`,
          subjectId: 'toan',
          topicId: chapter.id,
          prompt: `[${lesson.title}] ${sec.quickQuestion.prompt}`,
          options: sec.quickQuestion.options,
          correctIndex: sec.quickQuestion.correctIndex,
          explanation: sec.quickQuestion.explanation,
          memeHint: 'Mèo Kính Đen nhắc: nhớ lại kiến thức trọng tâm vừa ôn nhé!',
        });
      }
    });
    lesson.exercises.forEach((ex, idx) => {
      if (idx === 0) {
        qs.push({
          id: `cq-${lesson.id}-${ex.id}`,
          subjectId: 'toan',
          topicId: chapter.id,
          prompt: `[${ex.label}] ${ex.prompt}`,
          options: ex.options,
          correctIndex: ex.correctIndex,
          explanation: ex.solution,
          memeHint: ex.hint,
        });
      }
    });
  });
  return qs.slice(0, 6);
}
