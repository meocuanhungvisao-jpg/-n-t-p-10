import {
  Question,
  RealExamPaper,
  ShortAnswerQuestion,
  SubjectId,
  TrueFalseQuestion,
} from '../types/study';
import {QUESTION_BANK, SUBJECT_MAP} from './studyData';
import {TIN10_LESSONS} from './tin10Data';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShuffledMcqOptions(
  correct: string,
  distractors: string[],
): {options: string[]; correctIndex: number} {
  const uniqueWrongs: string[] = [];
  for (const d of distractors) {
    if (d !== correct && !uniqueWrongs.includes(d)) {
      uniqueWrongs.push(d);
    }
    if (uniqueWrongs.length === 3) break;
  }
  let guard = 1;
  while (uniqueWrongs.length < 3) {
    const candidate = `${correct} (${guard})`;
    if (candidate !== correct && !uniqueWrongs.includes(candidate)) {
      uniqueWrongs.push(candidate);
    }
    guard += 1;
  }
  const combined = shuffleArray([correct, ...uniqueWrongs]);
  return {
    options: combined,
    correctIndex: combined.indexOf(correct),
  };
}

function shuffleExistingQuestion(q: Question, suffix: string): Question {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const mixed = shuffleArray(indexed);
  return {
    ...q,
    id: `${q.id}-${suffix}`,
    options: mixed.map((x) => x.text),
    correctIndex: mixed.findIndex((x) => x.isCorrect),
  };
}

// =========================================================
// 1. PARAMETRIC ABCD QUESTION GENERATORS (FRESH EVERY CALL)
// =========================================================

function genToanDynamicQuestions(uid: string): Question[] {
  const list: Question[] = [];

  // Q1: Vi-et x1^2 + x2^2
  const s = randInt(4, 9);
  const maxP = Math.floor((s * s) / 4) - 1;
  const p = randInt(1, Math.max(1, maxP));
  const ans1 = s * s - 2 * p;
  const mcq1 = buildShuffledMcqOptions(String(ans1), [
    String(s * s),
    String(s * s + 2 * p),
    String(Math.abs(ans1 - 4)),
  ]);
  list.push({
    id: `dyn-toan-viet-${uid}-1`,
    subjectId: 'toan',
    topicId: 'toan-viet',
    prompt: `Cho phương trình x² - ${s}x + ${p} = 0 có hai nghiệm phân biệt x₁, x₂. Giá trị biểu thức P = x₁² + x₂² bằng:`,
    ...mcq1,
    explanation: `Theo Vi-ét: x₁ + x₂ = ${s}, x₁·x₂ = ${p}. Do đó x₁² + x₂² = ${s}² - 2·${p} = ${ans1}.`,
    memeHint: 'Nhớ công thức (x₁ + x₂)² - 2x₁x₂ nha!',
  });

  // Q2: AM-GM min value of x + k^2/x
  const k = randInt(2, 7);
  const k2 = k * k;
  const ans2 = 2 * k;
  const mcq2 = buildShuffledMcqOptions(String(ans2), [
    String(k),
    String(k2),
    String(ans2 + 2),
  ]);
  list.push({
    id: `dyn-toan-bdt-${uid}-2`,
    subjectId: 'toan',
    topicId: 'toan-bdt',
    prompt: `Với mọi số thực x > 0, giá trị nhỏ nhất của biểu thức A = x + ${k2}/x là:`,
    ...mcq2,
    explanation: `Áp dụng AM-GM cho hai số dương: x + ${k2}/x ≥ 2√(x · ${k2}/x) = 2·${k} = ${ans2}. Dấu "=" tại x = ${k}.`,
    memeHint: 'Cauchy 2 số dương phát một là ra!',
  });

  // Q3: Parabol vertex x_I or y_I
  const vx = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const c = randInt(2, 10);
  const bCoeff = -2 * vx;
  const vy = c - vx * vx;
  const bSign = bCoeff >= 0 ? `+ ${bCoeff}x` : `- ${Math.abs(bCoeff)}x`;
  const mcq3 = buildShuffledMcqOptions(`I(${vx}; ${vy})`, [
    `I(${-vx}; ${vy})`,
    `I(${vx}; ${c})`,
    `I(${bCoeff}; ${vy})`,
  ]);
  list.push({
    id: `dyn-toan-hamso-${uid}-3`,
    subjectId: 'toan',
    topicId: 'toan-viet',
    prompt: `Tọa độ đỉnh I của parabol (P): y = x² ${bSign} + ${c} là:`,
    ...mcq3,
    explanation: `Hoành độ đỉnh x = -b/(2a) = ${vx}. Thay vào hàm số được y = (${vx})² ${bCoeff >= 0 ? '+' : '-'} ${Math.abs(bCoeff)}·(${vx}) + ${c} = ${vy}.`,
    memeHint: 'Công thức đỉnh I(-b/2a ; -Δ/4a) nhé!',
  });

  // Q4: Set intersection A ∩ B
  const a1 = randInt(-5, -1);
  const a2 = randInt(2, 5);
  const b1 = randInt(a1 + 1, a2 - 1);
  const b2 = a2 + randInt(2, 4);
  const mcq4 = buildShuffledMcqOptions(`[${b1}; ${a2}]`, [
    `[${a1}; ${b2}]`,
    `[${a1}; ${b1})`,
    `(${a2}; ${b2}]`,
  ]);
  list.push({
    id: `dyn-toan-tap-${uid}-4`,
    subjectId: 'toan',
    topicId: 'toan-bdt',
    prompt: `Cho hai tập hợp A = [${a1}; ${a2}] và B = [${b1}; ${b2}]. Tập hợp A ∩ B là:`,
    ...mcq4,
    explanation: `Giao của [${a1}; ${a2}] và [${b1}; ${b2}] là phần chung nằm từ max(${a1}, ${b1}) = ${b1} đến min(${a2}, ${b2}) = ${a2}, tức [${b1}; ${a2}].`,
    memeHint: 'Vẽ trục số ra: phần nào bị gạch 2 lần hay giữ chung cả 2 thì lấy!',
  });

  // Q5: AM-GM max product a*b given a+b = 2m
  const halfSum = randInt(3, 9);
  const totalSum = 2 * halfSum;
  const maxProd = halfSum * halfSum;
  const mcq5 = buildShuffledMcqOptions(String(maxProd), [
    String(totalSum),
    String(maxProd - 2),
    String(totalSum * 2),
  ]);
  list.push({
    id: `dyn-toan-bdt-${uid}-5`,
    subjectId: 'toan',
    topicId: 'toan-bdt',
    prompt: `Cho hai số dương a, b thỏa mãn a + b = ${totalSum}. Giá trị lớn nhất của tích P = a · b bằng:`,
    ...mcq5,
    explanation: `Theo AM-GM: ab ≤ ((a + b)/2)² = (${totalSum}/2)² = ${halfSum}² = ${maxProd}. Đạt được khi a = b = ${halfSum}.`,
    memeHint: 'Tổng không đổi thì tích lớn nhất khi hai số bằng nhau!',
  });

  return list;
}

function genLyDynamicQuestions(uid: string): Question[] {
  const list: Question[] = [];

  // Q1: Parallel resistors + Ohm's law
  const basePairs: Array<[number, number, number]> = [
    [6, 12, 4],
    [4, 12, 3],
    [10, 15, 6],
    [6, 3, 2],
    [12, 24, 8],
    [15, 30, 10],
  ];
  const [r1, r2, req] = pick(basePairs);
  const current = randInt(2, 5);
  const uVolt = req * current;
  const mcq1 = buildShuffledMcqOptions(`${current} A`, [
    `${current + 1} A`,
    `${Math.max(1, current - 1)} A`,
    `${uVolt} A`,
  ]);
  list.push({
    id: `dyn-ly-dien-${uid}-1`,
    subjectId: 'ly',
    topicId: 'ly-dien',
    prompt: `Hai điện trở R₁ = ${r1} Ω và R₂ = ${r2} Ω mắc song song vào hiệu điện thế U = ${uVolt} V. Cường độ dòng điện mạch chính là:`,
    ...mcq1,
    explanation: `Điện trở tương đương R_tđ = (${r1}·${r2})/(${r1}+${r2}) = ${req} Ω. Cường độ dòng điện I = U / R_tđ = ${uVolt} / ${req} = ${current} A.`,
    memeHint: 'Tích chia tổng ra R tương đương rồi lấy U chia R_tđ!',
  });

  // Q2: Max power on variable resistor
  const r0 = pick([4, 6, 8, 10, 12, 16]);
  const uSrc = r0 * randInt(2, 4);
  const pMax = (uSrc * uSrc) / (4 * r0);
  const mcq2 = buildShuffledMcqOptions(`${pMax} W`, [
    `${pMax * 2} W`,
    `${pMax / 2} W`,
    `${uSrc} W`,
  ]);
  list.push({
    id: `dyn-ly-dien-${uid}-2`,
    subjectId: 'ly',
    topicId: 'ly-dien',
    prompt: `Đoạn mạch gồm điện trở R₀ = ${r0} Ω nối tiếp biến trở R mắc vào nguồn U = ${uSrc} V không đổi. Công suất cực đại trên biến trở R đạt được bằng:`,
    ...mcq2,
    explanation: `Công suất trên R đạt cực đại khi R = R₀ = ${r0} Ω, khi đó P_max = U² / (4R₀) = ${uSrc}² / (4·${r0}) = ${pMax} W.`,
    memeHint: 'Nhớ công thức thần thánh P_max = U² / (4R₀) nhé!',
  });

  // Q3: Converging lens 1/f = 1/d + 1/d'
  const lensCases: Array<[number, number, number]> = [
    [10, 15, 30],
    [12, 20, 30],
    [15, 30, 30],
    [20, 30, 60],
    [20, 60, 30],
    [12, 24, 24],
  ];
  const [f, d, dp] = pick(lensCases);
  const mcq3 = buildShuffledMcqOptions(`${dp} cm`, [
    `${d} cm`,
    `${f} cm`,
    `${dp + 15} cm`,
  ]);
  list.push({
    id: `dyn-ly-quang-${uid}-3`,
    subjectId: 'ly',
    topicId: 'ly-quang',
    prompt: `Vật sáng AB đặt vuông góc trục chính của thấu kính hội tụ tiêu cự f = ${f} cm, cách thấu kính d = ${d} cm. Khoảng cách từ ảnh đến thấu kính là:`,
    ...mcq3,
    explanation: `Từ 1/f = 1/d + 1/d' ⇒ d' = (d·f)/(d - f) = (${d}·${f})/(${d} - ${f}) = ${dp} cm.`,
    memeHint: 'Dùng nhanh d\' = d·f / (d - f) cho thấu kính hội tụ tạo ảnh thật!',
  });

  // Q4: Newton's 2nd law & displacement
  const mass = randInt(2, 6);
  const accel = randInt(2, 5);
  const timeSec = randInt(3, 6);
  const force = mass * accel;
  const dist = 0.5 * accel * timeSec * timeSec;
  const mcq4 = buildShuffledMcqOptions(`${dist} m`, [
    `${force} m`,
    `${accel * timeSec} m`,
    `${dist * 2} m`,
  ]);
  list.push({
    id: `dyn-ly-co-${uid}-4`,
    subjectId: 'ly',
    topicId: 'ly-dien',
    prompt: `Một vật khối lượng m = ${mass} kg bắt đầu chuyển động nhanh dần đều từ trạng thái đứng yên dưới tác dụng của hợp lực không đổi F = ${force} N. Sau ${timeSec} giây, quãng đường vật đi được là:`,
    ...mcq4,
    explanation: `Gia tốc a = F/m = ${force}/${mass} = ${accel} m/s². Quãng đường s = ½at² = 0,5 · ${accel} · ${timeSec}² = ${dist} m.`,
    memeHint: 'Tìm a = F/m trước rồi thế vào s = ½at² nha!',
  });

  return list;
}

function genHoaDynamicQuestions(uid: string): Question[] {
  const list: Question[] = [];

  // Q1: Metal + HCl -> H2
  const metals: Array<{sym: string; name: string; M: number}> = [
    {sym: 'Mg', name: 'magie (Mg = 24)', M: 24},
    {sym: 'Fe', name: 'sắt (Fe = 56)', M: 56},
    {sym: 'Zn', name: 'kẽm (Zn = 65)', M: 65},
  ];
  const mInfo = pick(metals);
  const mol = pick([0.1, 0.2, 0.3, 0.4]);
  const mass = Number((mol * mInfo.M).toFixed(1));
  const vol = (mol * 24.79).toFixed(2).replace('.', ',');
  const wrong1 = (mol * 0.5 * 24.79).toFixed(2).replace('.', ',');
  const wrong2 = (mol * 2 * 24.79).toFixed(2).replace('.', ',');
  const wrong3 = (mol * 22.4).toFixed(2).replace('.', ',');
  const mcq1 = buildShuffledMcqOptions(`${vol} lít`, [
    `${wrong1} lít`,
    `${wrong2} lít`,
    `${wrong3} lít`,
  ]);
  list.push({
    id: `dyn-hoa-voco-${uid}-1`,
    subjectId: 'hoa',
    topicId: 'hoa-voco',
    prompt: `Cho ${String(mass).replace('.', ',')} gam ${mInfo.name} tác dụng hoàn toàn với dung dịch HCl dư. Thể tích khí H₂ thu được ở điều kiện chuẩn (24,79 lít/mol) là:`,
    ...mcq1,
    explanation: `n(${mInfo.sym}) = ${mass} / ${mInfo.M} = ${mol} mol. Theo PTHH tỉ lệ 1:1 ⇒ n(H₂) = ${mol} mol ⇒ V = ${mol} · 24,79 = ${vol} lít.`,
    memeHint: 'Đổi số mol kim loại trước rồi nhân 24,79 nhé!',
  });

  // Q2: Atomic structure 2Z + N
  const atoms = [
    {name: 'Cacbon', sym: 'C', Z: 6, N: 6},
    {name: 'Oxi', sym: 'O', Z: 8, N: 8},
    {name: 'Natri', sym: 'Na', Z: 11, N: 12},
    {name: 'Nhôm', sym: 'Al', Z: 13, N: 14},
    {name: 'Clo', sym: 'Cl', Z: 17, N: 18},
    {name: 'Canxi', sym: 'Ca', Z: 20, N: 20},
  ];
  const at = pick(atoms);
  const totalParticles = 2 * at.Z + at.N;
  const diffCharged = 2 * at.Z - at.N;
  const massNum = at.Z + at.N;
  const mcq2 = buildShuffledMcqOptions(String(massNum), [
    String(at.Z),
    String(at.N),
    String(massNum + 2),
  ]);
  list.push({
    id: `dyn-hoa-ngtu-${uid}-2`,
    subjectId: 'hoa',
    topicId: 'hoa-voco',
    prompt: `Nguyên tử nguyên tố ${at.name} (${at.sym}) có tổng số hạt cơ bản (p, n, e) là ${totalParticles}, trong đó số hạt mang điện nhiều hơn số hạt không mang điện là ${diffCharged}. Số khối A của nguyên tử là:`,
    ...mcq2,
    explanation: `Ta có 2Z + N = ${totalParticles} và 2Z - N = ${diffCharged} ⇒ Z = ${at.Z}, N = ${at.N}. Số khối A = Z + N = ${massNum}.`,
    memeHint: 'Giải hệ 2Z + N và 2Z - N trong 5 giây là ra Z và N!',
  });

  // Q3: Combustion of Alkane
  const nAlk = pick([0.1, 0.2, 0.3]);
  const cCount = randInt(2, 4);
  const nCO2 = Number((nAlk * cCount).toFixed(1));
  const nH2O = Number((nAlk * (cCount + 1)).toFixed(1));
  const formulas = ['', 'CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀'];
  const ansFormula = formulas[cCount];
  const mcq3 = buildShuffledMcqOptions(
    ansFormula,
    formulas.filter((f, i) => i >= 1 && f !== ansFormula),
  );
  list.push({
    id: `dyn-hoa-huuco-${uid}-3`,
    subjectId: 'hoa',
    topicId: 'hoa-huuco',
    prompt: `Đốt cháy hoàn toàn một ankan X thu được ${String(nCO2).replace('.', ',')} mol CO₂ và ${String(nH2O).replace('.', ',')} mol H₂O. Công thức phân tử của X là:`,
    ...mcq3,
    explanation: `Số mol ankan = n(H₂O) - n(CO₂) = ${nH2O} - ${nCO2} = ${nAlk} mol. Số nguyên tử C = n(CO₂) / n(X) = ${nCO2} / ${nAlk} = ${cCount} ⇒ ${ansFormula}.`,
    memeHint: 'Ankan đốt cháy luôn có n(X) = n(H₂O) - n(CO₂)!',
  });

  // Q4: Molarity CM = n / V
  const nSol = pick([0.4, 0.6, 0.8, 1.2]);
  const vSol = pick([0.2, 0.4, 0.5]);
  const cm = Number((nSol / vSol).toFixed(1));
  const mcq4 = buildShuffledMcqOptions(`${String(cm).replace('.', ',')} M`, [
    `${String(cm * 2).replace('.', ',')} M`,
    `${String(Number((cm / 2).toFixed(2))).replace('.', ',')} M`,
    `${String(nSol).replace('.', ',')} M`,
  ]);
  list.push({
    id: `dyn-hoa-dd-${uid}-4`,
    subjectId: 'hoa',
    topicId: 'hoa-voco',
    prompt: `Hòa tan hoàn toàn ${String(nSol).replace('.', ',')} mol NaOH vào nước để thu được ${Math.round(vSol * 1000)} ml dung dịch. Nồng độ mol (C_M) của dung dịch thu được là:`,
    ...mcq4,
    explanation: `Đổi ${Math.round(vSol * 1000)} ml = ${vSol} lít. C_M = n / V = ${nSol} / ${vSol} = ${cm} M.`,
    memeHint: 'Nhớ đổi ml sang lít trước khi chia nha!',
  });

  return list;
}

function genSinhDynamicQuestions(uid: string): Question[] {
  const list: Question[] = [];

  // Q1: DNA length & H-bonds -> G
  const totalNu = pick([1800, 2400, 3000, 3600]);
  const lengthAng = (totalNu / 2) * 3.4;
  const gCount = pick([300, 450, 600, 750, 900]).valueOf();
  const safeG = gCount < totalNu / 2 ? gCount : Math.floor(totalNu / 4);
  const hBonds = totalNu + safeG;
  const aCount = totalNu / 2 - safeG;
  const mcq1 = buildShuffledMcqOptions(String(safeG), [
    String(aCount),
    String(safeG + 150),
    String(totalNu / 2),
  ]);
  list.push({
    id: `dyn-sinh-adn-${uid}-1`,
    subjectId: 'sinh',
    topicId: 'sinh-adn',
    prompt: `Một gen có chiều dài ${lengthAng} Å và có ${hBonds} liên kết hiđrô. Số nuclêôtit loại G của gen này là:`,
    ...mcq1,
    explanation: `Tổng số nu N = 2L / 3,4 = ${totalNu}. Ta có H = N + G ⇒ G = ${hBonds} - ${totalNu} = ${safeG}.`,
    memeHint: 'H = N + G ⇒ G = H - N quá nhanh luôn!',
  });

  // Q2: DNA replication k times
  const nuBase = pick([1200, 1800, 2400, 3000]);
  const kTimes = randInt(2, 4);
  const mult = Math.pow(2, kTimes) - 1;
  const nuEnv = nuBase * mult;
  const mcq2 = buildShuffledMcqOptions(String(nuEnv), [
    String(nuBase * Math.pow(2, kTimes)),
    String(nuBase * kTimes),
    String(nuBase * (mult - 1)),
  ]);
  list.push({
    id: `dyn-sinh-rep-${uid}-2`,
    subjectId: 'sinh',
    topicId: 'sinh-adn',
    prompt: `Một gen có ${nuBase} nuclêôtit nhân đôi liên tiếp ${kTimes} lần. Tổng số nuclêôtit tự do môi trường nội bào cần cung cấp là:`,
    ...mcq2,
    explanation: `N_mt = N · (2ᵏ - 1) = ${nuBase} · (2^${kTimes} - 1) = ${nuBase} · ${mult} = ${nuEnv} nuclêôtit.`,
    memeHint: 'Nhớ công thức N · (2ᵏ - 1), đừng quên trừ 1 nhé!',
  });

  // Q3: %A -> %G
  const pctA = pick([15, 20, 30, 35]);
  const pctG = 50 - pctA;
  const mcq3 = buildShuffledMcqOptions(`${pctG}%`, [
    `${pctA}%`,
    `${100 - pctA}%`,
    `${50 + pctA}%`,
  ]);
  list.push({
    id: `dyn-sinh-pct-${uid}-3`,
    subjectId: 'sinh',
    topicId: 'sinh-adn',
    prompt: `Trong một phân tử ADN mạch kép, nuclêôtit loại A chiếm ${pctA}% tổng số nuclêôtit. Tỉ lệ phần trăm nuclêôtit loại G bằng:`,
    ...mcq3,
    explanation: `Theo nguyên tắc bổ sung trên ADN mạch kép: %A + %G = 50% ⇒ %G = 50% - ${pctA}% = ${pctG}%.`,
    memeHint: '%A + %G luôn bằng 50% đó nha!',
  });

  // Q4: Mitosis cell count
  const startCells = randInt(2, 5);
  const divTimes = randInt(3, 5);
  const totalCells = startCells * Math.pow(2, divTimes);
  const mcq4 = buildShuffledMcqOptions(String(totalCells), [
    String(Math.pow(2, divTimes)),
    String(startCells * divTimes * 2),
    String(totalCells / 2),
  ]);
  list.push({
    id: `dyn-sinh-np-${uid}-4`,
    subjectId: 'sinh',
    topicId: 'sinh-menden',
    prompt: `Có ${startCells} tế bào sinh dưỡng cùng nguyên phân liên tiếp ${divTimes} đợt với tốc độ như nhau. Tổng số tế bào con tạo thành là:`,
    ...mcq4,
    explanation: `Số tế bào con = a · 2ᵏ = ${startCells} · 2^${divTimes} = ${totalCells} tế bào.`,
    memeHint: 'Nhân với số tế bào ban đầu a nữa nha: a · 2ᵏ!',
  });

  return list;
}

export function genTinUpTo17DynamicQuestions(uid: string): Question[] {
  const list: Question[] = [];

  // Q1: Python integer division // and modulo %
  const a1 = randInt(13, 38);
  const b1 = pick([3, 4, 5, 6, 7]);
  const safeA1 = a1 % b1 === 0 ? a1 + 2 : a1;
  const divInt = Math.floor(safeA1 / b1);
  const modInt = safeA1 % b1;
  const askMod = Math.random() > 0.5;
  if (askMod) {
    const mcq = buildShuffledMcqOptions(String(modInt), [
      String(divInt),
      String(b1),
      String(safeA1 - divInt),
    ]);
    list.push({
      id: `dyn-tin-mod-${uid}-1`,
      subjectId: 'tin',
      topicId: 'tin10-b17',
      prompt: `Cho hai lệnh gán ` + '`a = ' + safeA1 + '`, `b = ' + b1 + '`, `r = a % b`. Giá trị của biến `r` là:',
      ...mcq,
      explanation: `Toán tử \`%\` chia lấy phần dư: ${safeA1} chia ${b1} được ${divInt} dư ${modInt}. Vậy \`r = ${modInt}\`.`,
      memeHint: 'Dấu `%` trong Python là lấy số dư nha!',
    });
  } else {
    const mcq = buildShuffledMcqOptions(String(divInt), [
      String(modInt),
      (safeA1 / b1).toFixed(2),
      String(divInt + 1),
    ]);
    list.push({
      id: `dyn-tin-div-${uid}-1`,
      subjectId: 'tin',
      topicId: 'tin10-b17',
      prompt: `Cho đoạn lệnh Python: ` + '`a = ' + safeA1 + '`, `b = ' + b1 + '`, `k = a // b`. Giá trị của `k` là:',
      ...mcq,
      explanation: `Toán tử \`//\` là chia lấy phần nguyên: ${safeA1} // ${b1} = ${divInt}.`,
      memeHint: 'Hai gạch chéo `//` là chia lấy nguyên!',
    });
  }

  // Q2: Variable reassignment chain
  const x0 = randInt(2, 7);
  const d1 = randInt(2, 6);
  const mult = randInt(2, 3);
  const xFinal = (x0 + d1) * mult;
  const mcq2 = buildShuffledMcqOptions(String(xFinal), [
    String(x0 + d1),
    String(x0 * mult + d1),
    String(xFinal + d1),
  ]);
  list.push({
    id: `dyn-tin-assign-${uid}-2`,
    subjectId: 'tin',
    topicId: 'tin10-b17',
    prompt: `Sau khi thực hiện lần lượt các lệnh: \`x = ${x0}\`, \`x = x + ${d1}\`, \`x = x * ${mult}\`, giá trị cuối cùng của biến \`x\` là:`,
    ...mcq2,
    explanation: `Ban đầu x = ${x0}. Sau lệnh 2: x = ${x0} + ${d1} = ${x0 + d1}. Sau lệnh 3: x = ${x0 + d1} * ${mult} = ${xFinal}.`,
    memeHint: 'Tính vế phải trước rồi cập nhật biến ở vế trái theo từng dòng!',
  });

  // Q3: Simultaneous assignment x, y = y + k, x * 2
  const initX = randInt(3, 8);
  const initY = randInt(2, 7);
  const addK = randInt(1, 4);
  const newX = initY + addK;
  const newY = initX * 2;
  const mcq3 = buildShuffledMcqOptions(`${newX} và ${newY}`, [
    `${initX} và ${initY}`,
    `${newX} và ${newX * 2}`,
    `${initY} và ${initX}`,
  ]);
  list.push({
    id: `dyn-tin-swap-${uid}-3`,
    subjectId: 'tin',
    topicId: 'tin10-b17',
    prompt: `Cho \`x = ${initX}\`, \`y = ${initY}\`, sau đó chạy lệnh gán đồng thời \`x, y = y + ${addK}, x * 2\`. Giá trị mới của \`x\` và \`y\` lần lượt là:`,
    ...mcq3,
    explanation: `Python tính cả hai biểu thức vế phải với giá trị cũ cùng lúc: y + ${addK} = ${newX}, x * 2 = ${newY}. Vậy x = ${newX}, y = ${newY}.`,
    memeHint: 'Gán đồng thời dùng giá trị CŨ của cả x và y cho vế phải nhé!',
  });

  // Q4: String vs number concatenation
  const s1 = randInt(2, 6);
  const s2 = randInt(3, 8);
  const mcq4 = buildShuffledMcqOptions(`"${s1}${s2}"`, [
    String(s1 + s2),
    `"${s1 + s2}"`,
    `${s1 * s2}`,
  ]);
  list.push({
    id: `dyn-tin-str-${uid}-4`,
    subjectId: 'tin',
    topicId: 'tin10-b17',
    prompt: `Cho \`a = "${s1}"\` và \`b = "${s2}"\`. Khi thực hiện lệnh \`c = a + b\`, giá trị của \`c\` là:`,
    ...mcq4,
    explanation: `Vì "${s1}" và "${s2}" nằm trong dấu ngoặc kép nên chúng là xâu kí tự (str). Phép \`+\` sẽ nối hai xâu thành "${s1}${s2}".`,
    memeHint: 'Có ngoặc kép là xâu (str), cộng vào là ghép chữ chứ không cộng số học!',
  });

  // Q5: Valid variable name check
  const validPool = ['diem_tin', '_tong_so', 'hoc_sinh10', 'maSo1', 'ket_qua', 'soLuong'];
  const invalidPool = ['10_tin', 'ho ten', 'if', 'while', 'diem-toan', '2bien', 'for', 'ten@lop'];
  const validName = pick(validPool);
  const invalid3 = shuffleArray(invalidPool).slice(0, 3);
  const mcq5 = buildShuffledMcqOptions(validName, invalid3);
  list.push({
    id: `dyn-tin-name-${uid}-5`,
    subjectId: 'tin',
    topicId: 'tin10-b17',
    prompt: 'Trong Python, tên biến nào sau đây HỢP LỆ theo đúng quy tắc đặt tên ở Bài 17?',
    ...mcq5,
    explanation: `\`${validName}\` chỉ gồm chữ cái, chữ số, dấu gạch dưới \`_\`, không bắt đầu bằng số và không trùng từ khóa.`,
    memeHint: 'Không số đứng đầu, không dấu cách, không từ khóa, không kí tự đặc biệt!',
  });

  // Q6: Power operator in Bài 16
  const base = randInt(2, 4);
  const exp = randInt(2, 3);
  const plus = randInt(1, 5);
  const powAns = Math.pow(base, exp) + plus;
  const mcq6 = buildShuffledMcqOptions(String(powAns), [
    String(base * exp + plus),
    String(Math.pow(base, exp)),
    String(Math.pow(base, exp + 1)),
  ]);
  list.push({
    id: `dyn-tin-pow-${uid}-6`,
    subjectId: 'tin',
    topicId: 'tin10-b16',
    prompt: `Trong chế độ tương tác của Python (Bài 16), khi gõ biểu thức \`${base} ** ${exp} + ${plus}\` sẽ trả về kết quả:`,
    ...mcq6,
    explanation: `Phép lũy thừa \`**\` ưu tiên cao hơn phép cộng: ${base}^${exp} = ${Math.pow(base, exp)}, cộng thêm ${plus} được ${powAns}.`,
    memeHint: 'Toán tử `**` là lũy thừa trong Python nhé!',
  });

  return list;
}

// =========================================================
// 2. EXPANDED PRACTICE QUESTION SETS + REFRESH
// =========================================================

export function generateFreshTopicQuestions(
  subjectId: SubjectId | 'mixed',
  topicId?: string,
  desiredCount = 10,
): Question[] {
  const uid = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  if (subjectId === 'mixed') {
    const pool = shuffleArray([
      ...genToanDynamicQuestions(uid),
      ...genLyDynamicQuestions(uid),
      ...genHoaDynamicQuestions(uid),
      ...genSinhDynamicQuestions(uid),
      ...genTinUpTo17DynamicQuestions(uid),
      ...QUESTION_BANK.map((q) => shuffleExistingQuestion(q, uid)),
    ]);
    return pool.slice(0, desiredCount);
  }

  let dynamicPool: Question[] = [];
  if (subjectId === 'toan') dynamicPool = genToanDynamicQuestions(uid);
  else if (subjectId === 'ly') dynamicPool = genLyDynamicQuestions(uid);
  else if (subjectId === 'hoa') dynamicPool = genHoaDynamicQuestions(uid);
  else if (subjectId === 'sinh') dynamicPool = genSinhDynamicQuestions(uid);
  else if (subjectId === 'tin') dynamicPool = genTinUpTo17DynamicQuestions(uid);

  const staticSubjectPool = QUESTION_BANK.filter((q) => q.subjectId === subjectId).map((q) =>
    shuffleExistingQuestion(q, uid),
  );
  const tinStaticPool =
    subjectId === 'tin'
      ? [...TIN10_LESSONS[0].questions, ...TIN10_LESSONS[1].questions].map((q) =>
          shuffleExistingQuestion(q, uid),
        )
      : [];

  // Prioritize topic-matching questions first, then fill up to desiredCount with subject questions
  const topicFiltered = topicId
    ? [...dynamicPool, ...staticSubjectPool, ...tinStaticPool].filter((q) => q.topicId === topicId)
    : [];
  const otherSubject = [...dynamicPool, ...staticSubjectPool, ...tinStaticPool].filter(
    (q) => !topicId || q.topicId !== topicId,
  );

  const combined = [
    ...shuffleArray(topicFiltered),
    ...shuffleArray(otherSubject),
  ];

  // Deduplicate by prompt
  const seen = new Set<string>();
  const finalPool: Question[] = [];
  for (const q of combined) {
    if (!seen.has(q.prompt)) {
      seen.add(q.prompt);
      finalPool.push(q);
    }
    if (finalPool.length >= desiredCount) break;
  }
  return finalPool;
}

export function generateFreshTinLessonQuestions(lessonNumber: number): Question[] {
  const uid = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const lesson = TIN10_LESSONS.find((l) => l.number === lessonNumber) ?? TIN10_LESSONS[1];
  const baseStatic = lesson.questions.map((q) => shuffleExistingQuestion(q, uid));
  const dynamicAll = genTinUpTo17DynamicQuestions(uid);
  const dynamicMatching = dynamicAll.filter((q) => q.topicId === lesson.id);
  const dynamicExtra = dynamicAll.filter((q) => q.topicId !== lesson.id);

  // Put lesson-specific fresh dynamic + shuffled static questions (10-12 questions)
  return shuffleArray([...dynamicMatching, ...baseStatic, ...dynamicExtra]).slice(0, 10);
}

// =========================================================
// 3. PART II (TRUE / FALSE) & PART III (SHORT ANSWER) GENERATORS
// =========================================================

function genTrueFalsePool(subjectId: SubjectId | 'mixed', uid: string): TrueFalseQuestion[] {
  const pool: TrueFalseQuestion[] = [];

  if (subjectId === 'mixed' || subjectId === 'toan') {
    const s = randInt(5, 8);
    const p = randInt(1, Math.floor((s * s) / 4) - 1);
    const sumSq = s * s - 2 * p;
    const isDeltaPos = s * s - 4 * p > 0;
    const wrongSumSq = sumSq + 2;
    pool.push({
      id: `tf-toan-1-${uid}`,
      subjectId: 'toan',
      prompt: `Cho phương trình bậc hai x² - ${s}x + ${p} = 0 có hai nghiệm x₁, x₂. Xét tính đúng sai của các khẳng định sau:`,
      statements: [
        {
          key: 'a',
          text: `Biệt thức Δ của phương trình dương nên phương trình có hai nghiệm phân biệt.`,
          isTrue: isDeltaPos,
          explanation: `Δ = ${s}² - 4·${p} = ${s * s - 4 * p} > 0 nên có 2 nghiệm phân biệt.`,
        },
        {
          key: 'b',
          text: `Tổng hai nghiệm x₁ + x₂ = -${s}.`,
          isTrue: false,
          explanation: `Theo Vi-ét: x₁ + x₂ = -b/a = -(-${s})/1 = ${s}, không phải -${s}.`,
        },
        {
          key: 'c',
          text: `Tích hai nghiệm x₁ · x₂ = ${p}.`,
          isTrue: true,
          explanation: `Theo hệ thức Vi-ét: x₁ · x₂ = c/a = ${p}.`,
        },
        {
          key: 'd',
          text: `Giá trị biểu thức x₁² + x₂² bằng ${wrongSumSq}.`,
          isTrue: false,
          explanation: `x₁² + x₂² = (x₁ + x₂)² - 2x₁x₂ = ${s}² - 2·${p} = ${sumSq} ≠ ${wrongSumSq}.`,
        },
      ],
    });

    const aSet1 = randInt(-3, 0);
    const aSet2 = randInt(3, 6);
    const bSet1 = randInt(1, 2);
    const bSet2 = aSet2 + 3;
    pool.push({
      id: `tf-toan-2-${uid}`,
      subjectId: 'toan',
      prompt: `Cho hai tập hợp số thực A = [${aSet1}; ${aSet2}] và B = (${bSet1}; ${bSet2}]. Xét tính đúng sai các phát biểu sau:`,
      statements: [
        {
          key: 'a',
          text: `Phần tử x = ${bSet1} thuộc cả tập hợp A và tập hợp B.`,
          isTrue: false,
          explanation: `B = (${bSet1}; ${bSet2}] dùng ngoặc tròn tại ${bSet1}, nên ${bSet1} ∉ B.`,
        },
        {
          key: 'b',
          text: `Giao của hai tập hợp là A ∩ B = (${bSet1}; ${aSet2}].`,
          isTrue: true,
          explanation: `Phần chung của [${aSet1}; ${aSet2}] và (${bSet1}; ${bSet2}] là (${bSet1}; ${aSet2}].`,
        },
        {
          key: 'c',
          text: `Hợp của hai tập hợp là A ∪ B = [${aSet1}; ${bSet2}].`,
          isTrue: true,
          explanation: `Vì khoảng giao khác rỗng nên hợp kéo dài từ ${aSet1} đến ${bSet2}: [${aSet1}; ${bSet2}].`,
        },
        {
          key: 'd',
          text: `Tập hiệu B \\ A là khoảng (${aSet2}; ${bSet2}).`,
          isTrue: false,
          explanation: `Vì ${bSet2} ∈ B nhưng ${bSet2} ∉ A nên ${bSet2} vẫn thuộc B \\ A, tức B \\ A = (${aSet2}; ${bSet2}].`,
        },
      ],
    });

    const vx = pick([2, 3, 4]);
    const cP = randInt(3, 9);
    const vy = cP - vx * vx;
    pool.push({
      id: `tf-toan-3-${uid}`,
      subjectId: 'toan',
      prompt: `Cho hàm số bậc hai (P): y = x² - ${2 * vx}x + ${cP}. Xét tính đúng sai của các khẳng định sau:`,
      statements: [
        {
          key: 'a',
          text: `Parabol (P) có bề lõm hướng lên trên (hệ số a > 0).`,
          isTrue: true,
          explanation: `Hệ số a = 1 > 0 nên bề lõm quay lên trên.`,
        },
        {
          key: 'b',
          text: `Trục đối xứng của parabol (P) là đường thẳng x = ${vx}.`,
          isTrue: true,
          explanation: `x = -b/(2a) = ${2 * vx} / 2 = ${vx}.`,
        },
        {
          key: 'c',
          text: `Tung độ đỉnh của parabol (P) bằng ${vy + 4}.`,
          isTrue: false,
          explanation: `Thay x = ${vx} vào hàm số: y = ${vx}² - ${2 * vx}·${vx} + ${cP} = ${vy}.`,
        },
        {
          key: 'd',
          text: `Hàm số đồng biến trên khoảng (${vx}; +∞).`,
          isTrue: true,
          explanation: `Với a > 0, hàm số bậc hai đồng biến khi x > -b/(2a) = ${vx}.`,
        },
      ],
    });
  }

  if (subjectId === 'mixed' || subjectId === 'ly') {
    const r1 = pick([6, 12]);
    const r2 = r1 === 6 ? 12 : 24;
    const req = (r1 * r2) / (r1 + r2);
    const iMain = randInt(2, 4);
    const uVal = req * iMain;
    const pTotal = uVal * iMain;
    pool.push({
      id: `tf-ly-1-${uid}`,
      subjectId: 'ly',
      prompt: `Mắc song song hai điện trở R₁ = ${r1} Ω và R₂ = ${r2} Ω vào nguồn hiệu điện thế không đổi U = ${uVal} V. Xét các nhận định sau:`,
      statements: [
        {
          key: 'a',
          text: `Điện trở tương đương của đoạn mạch là ${req} Ω.`,
          isTrue: true,
          explanation: `R_tđ = (${r1}·${r2})/(${r1}+${r2}) = ${req} Ω.`,
        },
        {
          key: 'b',
          text: `Cường độ dòng điện chạy qua điện trở R₁ lớn hơn cường độ dòng điện qua R₂.`,
          isTrue: true,
          explanation: `Hai điện trở mắc song song có cùng U, nên R₁ < R₂ suy ra I₁ = U/R₁ > I₂ = U/R₂.`,
        },
        {
          key: 'c',
          text: `Cường độ dòng điện trong mạch chính bằng ${iMain + 2} A.`,
          isTrue: false,
          explanation: `I = U / R_tđ = ${uVal} / ${req} = ${iMain} A.`,
        },
        {
          key: 'd',
          text: `Tổng công suất tỏa nhiệt của cả đoạn mạch bằng ${pTotal} W.`,
          isTrue: true,
          explanation: `P = U · I = ${uVal} · ${iMain} = ${pTotal} W.`,
        },
      ],
    });

    const fLens = pick([15, 20]);
    const dLens = fLens === 15 ? 30 : 30;
    const dpLens = (dLens * fLens) / (dLens - fLens);
    const mag = Number((dpLens / dLens).toFixed(1));
    pool.push({
      id: `tf-ly-2-${uid}`,
      subjectId: 'ly',
      prompt: `Một vật sáng AB đặt vuông góc với trục chính của thấu kính hội tụ tiêu cự f = ${fLens} cm, cách thấu kính d = ${dLens} cm. Xét các khẳng định sau:`,
      statements: [
        {
          key: 'a',
          text: `Ảnh A'B' thu được là ảnh thật, ngược chiều với vật.`,
          isTrue: true,
          explanation: `Vì d = ${dLens} > f = ${fLens} nên thấu kính hội tụ cho ảnh thật ngược chiều.`,
        },
        {
          key: 'b',
          text: `Khoảng cách từ ảnh A'B' đến thấu kính bằng ${dpLens} cm.`,
          isTrue: true,
          explanation: `1/f = 1/d + 1/d' ⇒ d' = ${dpLens} cm.`,
        },
        {
          key: 'c',
          text: `Độ cao ảnh nhỏ hơn độ cao vật.`,
          isTrue: false,
          explanation: `Vì d' = ${dpLens} ≥ d = ${dLens} nên k = d'/d = ${mag} ≥ 1 (ảnh lớn hơn hoặc bằng vật).`,
        },
        {
          key: 'd',
          text: `Nếu dịch vật vào trong khoảng tiêu cự (d < ${fLens} cm) thì ảnh thu được là ảnh ảo lớn hơn vật.`,
          isTrue: true,
          explanation: `Thấu kính hội tụ cho ảnh ảo cùng chiều lớn hơn vật khi 0 < d < f.`,
        },
      ],
    });

    const mObj = randInt(2, 5);
    const aObj = randInt(2, 4);
    const fObj = mObj * aObj;
    pool.push({
      id: `tf-ly-3-${uid}`,
      subjectId: 'ly',
      prompt: `Một vật khối lượng m = ${mObj} kg chịu hợp lực không đổi F = ${fObj} N bắt đầu chuyển động từ trạng thái đứng yên. Xét các phát biểu sau:`,
      statements: [
        {
          key: 'a',
          text: `Gia tốc chuyển động của vật bằng ${aObj} m/s².`,
          isTrue: true,
          explanation: `Theo định luật II Newton: a = F/m = ${fObj}/${mObj} = ${aObj} m/s².`,
        },
        {
          key: 'b',
          text: `Sau 2 giây kể từ lúc bắt đầu chuyển động, vận tốc của vật đạt ${2 * aObj} m/s.`,
          isTrue: true,
          explanation: `v = v₀ + at = 0 + ${aObj}·2 = ${2 * aObj} m/s.`,
        },
        {
          key: 'c',
          text: `Quãng đường vật đi được trong 2 giây đầu tiên là ${4 * aObj} m.`,
          isTrue: false,
          explanation: `s = ½at² = 0,5 · ${aObj} · 2² = ${2 * aObj} m ≠ ${4 * aObj} m.`,
        },
        {
          key: 'd',
          text: `Động năng của vật tại thời điểm t = 2 s bằng ${0.5 * mObj * Math.pow(2 * aObj, 2)} J.`,
          isTrue: true,
          explanation: `W_đ = ½mv² = 0,5 · ${mObj} · ${2 * aObj}² = ${0.5 * mObj * Math.pow(2 * aObj, 2)} J.`,
        },
      ],
    });
  }

  if (subjectId === 'mixed' || subjectId === 'hoa') {
    const nFe = pick([0.1, 0.2]);
    const mFe = Number((nFe * 56).toFixed(1));
    const vH2 = (nFe * 24.79).toFixed(2).replace('.', ',');
    const mSalt = Number((nFe * 127).toFixed(1));
    pool.push({
      id: `tf-hoa-1-${uid}`,
      subjectId: 'hoa',
      prompt: `Cho ${String(mFe).replace('.', ',')} gam kim loại sắt (Fe = 56) tác dụng hoàn toàn với lượng dư dung dịch HCl (M(FeCl₂) = 127). Xét các phát biểu sau:`,
      statements: [
        {
          key: 'a',
          text: `Số mol sắt đã phản ứng là ${String(nFe).replace('.', ',')} mol.`,
          isTrue: true,
          explanation: `n(Fe) = ${mFe} / 56 = ${nFe} mol.`,
        },
        {
          key: 'b',
          text: `Sản phẩm muối thu được sau phản ứng là sắt(III) clorua (FeCl₃).`,
          isTrue: false,
          explanation: `Sắt tác dụng với dung dịch HCl chỉ tạo muối sắt(II) clorua (FeCl₂).`,
        },
        {
          key: 'c',
          text: `Thể tích khí H₂ sinh ra ở đkc (24,79 L/mol) bằng ${vH2} lít.`,
          isTrue: true,
          explanation: `n(H₂) = n(Fe) = ${nFe} mol ⇒ V = ${nFe} · 24,79 = ${vH2} lít.`,
        },
        {
          key: 'd',
          text: `Khối lượng muối khan thu được sau khi cô cạn là ${String(mSalt + 10).replace('.', ',')} gam.`,
          isTrue: false,
          explanation: `m(FeCl₂) = ${nFe} · 127 = ${mSalt} gam.`,
        },
      ],
    });

    const zNum = pick([11, 12, 13, 17]);
    const nNum = zNum === 11 ? 12 : zNum === 12 ? 12 : zNum === 13 ? 14 : 18;
    const sumPart = 2 * zNum + nNum;
    const massNum = zNum + nNum;
    pool.push({
      id: `tf-hoa-2-${uid}`,
      subjectId: 'hoa',
      prompt: `Nguyên tử nguyên tố X có tổng số hạt p, n, e bằng ${sumPart}, trong đó số hạt không mang điện là ${nNum}. Xét các phát biểu sau:`,
      statements: [
        {
          key: 'a',
          text: `Số hiệu nguyên tử Z của X bằng ${zNum}.`,
          isTrue: true,
          explanation: `2Z + N = ${sumPart} ⇒ 2Z = ${sumPart - nNum} ⇒ Z = ${zNum}.`,
        },
        {
          key: 'b',
          text: `Số khối A của nguyên tử X là ${massNum + 1}.`,
          isTrue: false,
          explanation: `Số khối A = Z + N = ${zNum} + ${nNum} = ${massNum}.`,
        },
        {
          key: 'c',
          text: `Số electron ở vỏ nguyên tử X đúng bằng ${zNum}.`,
          isTrue: true,
          explanation: `Nguyên tử trung hòa về điện nên số electron = số proton = Z = ${zNum}.`,
        },
        {
          key: 'd',
          text: `Điện tích hạt nhân của X là +${zNum}.`,
          isTrue: true,
          explanation: `Hạt nhân mang Z proton nên có điện tích hạt nhân là +${zNum}.`,
        },
      ],
    });

    const cIdx = pick([2, 3]);
    const molAnkan = 0.2;
    const mCO2 = Number((molAnkan * cIdx).toFixed(1));
    const mH2O = Number((molAnkan * (cIdx + 1)).toFixed(1));
    pool.push({
      id: `tf-hoa-3-${uid}`,
      subjectId: 'hoa',
      prompt: `Đốt cháy hoàn toàn hiđrocacbon X thu được ${String(mCO2).replace('.', ',')} mol CO₂ và ${String(mH2O).replace('.', ',')} mol H₂O. Xét các nhận định sau:`,
      statements: [
        {
          key: 'a',
          text: `Hiđrocacbon X thuộc dãy đồng đẳng ankan.`,
          isTrue: true,
          explanation: `Vì n(H₂O) > n(CO₂) nên X là ankan.`,
        },
        {
          key: 'b',
          text: `Số mol của X đem đốt cháy bằng 0,2 mol.`,
          isTrue: true,
          explanation: `n(X) = n(H₂O) - n(CO₂) = ${mH2O} - ${mCO2} = 0,2 mol.`,
        },
        {
          key: 'c',
          text: `Phân tử X có chứa một liên kết đôi C=C.`,
          isTrue: false,
          explanation: `Ankan là hiđrocacbon no mạch hở chỉ chứa toàn liên kết đơn C-C và C-H.`,
        },
        {
          key: 'd',
          text: `Số nguyên tử cacbon trong một phân tử X bằng ${cIdx}.`,
          isTrue: true,
          explanation: `Số C = n(CO₂)/n(X) = ${mCO2} / 0,2 = ${cIdx}.`,
        },
      ],
    });
  }

  if (subjectId === 'mixed' || subjectId === 'sinh') {
    const totalNu = pick([2400, 3000]);
    const gNum = totalNu === 2400 ? 480 : 600;
    const aNum = totalNu / 2 - gNum;
    const lenA = (totalNu / 2) * 3.4;
    const hNum = 2 * aNum + 3 * gNum;
    pool.push({
      id: `tf-sinh-1-${uid}`,
      subjectId: 'sinh',
      prompt: `Một đoạn phân tử ADN mạch kép có tổng số ${totalNu} nuclêôtit, trong đó số nuclêôtit loại G bằng ${gNum}. Xét các kết luận sau:`,
      statements: [
        {
          key: 'a',
          text: `Chiều dài của đoạn ADN này là ${lenA} Å.`,
          isTrue: true,
          explanation: `L = (N/2) · 3,4 = (${totalNu}/2) · 3,4 = ${lenA} Å.`,
        },
        {
          key: 'b',
          text: `Số nuclêôtit loại A của đoạn ADN là ${aNum}.`,
          isTrue: true,
          explanation: `A + G = N/2 = ${totalNu / 2} ⇒ A = ${totalNu / 2} - ${gNum} = ${aNum}.`,
        },
        {
          key: 'c',
          text: `Tổng số liên kết hiđrô giữa hai mạch là ${hNum + 200}.`,
          isTrue: false,
          explanation: `H = 2A + 3G = N + G = ${totalNu} + ${gNum} = ${hNum} liên kết.`,
        },
        {
          key: 'd',
          text: `Nếu gen nhân đôi 2 lần liên tiếp thì môi trường cần cung cấp ${totalNu * 3} nuclêôtit.`,
          isTrue: true,
          explanation: `N_mt = N · (2² - 1) = ${totalNu} · 3 = ${totalNu * 3}.`,
        },
      ],
    });

    const pctA = pick([15, 20, 30]);
    const pctG = 50 - pctA;
    pool.push({
      id: `tf-sinh-2-${uid}`,
      subjectId: 'sinh',
      prompt: `Trên một phân tử ADN mạch kép, nuclêôtit loại A chiếm ${pctA}% tổng số nuclêôtit của gen. Xét các phát biểu sau:`,
      statements: [
        {
          key: 'a',
          text: `Tỉ lệ phần trăm nuclêôtit loại T bằng ${pctA}%.`,
          isTrue: true,
          explanation: `Theo nguyên tắc bổ sung: A = T ⇒ %T = %A = ${pctA}%.`,
        },
        {
          key: 'b',
          text: `Tỉ lệ phần trăm nuclêôtit loại G bằng ${pctG}%.`,
          isTrue: true,
          explanation: `%A + %G = 50% ⇒ %G = 50% - ${pctA}% = ${pctG}%.`,
        },
        {
          key: 'c',
          text: `Tổng tỉ lệ %A + %T + %G luôn bằng 50%.`,
          isTrue: false,
          explanation: `%A + %T + %G = ${2 * pctA + pctG}% ≠ 50%.`,
        },
        {
          key: 'd',
          text: `Nếu gen này phiên mã 1 lần sẽ tổng hợp được 1 phân tử mARN mạch đơn.`,
          isTrue: true,
          explanation: `Mỗi lần phiên mã tạo ra 1 phân tử ARN mạch đơn từ mạch khuôn 3'→5' của gen.`,
        },
      ],
    });

    const cellStart = randInt(2, 4);
    const cellDiv = 3;
    pool.push({
      id: `tf-sinh-3-${uid}`,
      subjectId: 'sinh',
      prompt: `Có ${cellStart} tế bào sinh dưỡng (2n = 8) cùng tiến hành nguyên phân liên tiếp ${cellDiv} lần. Xét các nhận định sau:`,
      statements: [
        {
          key: 'a',
          text: `Tổng số tế bào con tạo thành sau ${cellDiv} lần nguyên phân là ${cellStart * 8}.`,
          isTrue: true,
          explanation: `Số tế bào con = ${cellStart} · 2³ = ${cellStart * 8}.`,
        },
        {
          key: 'b',
          text: `Mỗi tế bào con sinh ra có bộ NST là n = 4.`,
          isTrue: false,
          explanation: `Nguyên phân giữ nguyên bộ NST 2n = 8 cho các tế bào con.`,
        },
        {
          key: 'c',
          text: `Tổng số NST có trong tất cả các tế bào con ở thế hệ cuối cùng là ${cellStart * 8 * 8}.`,
          isTrue: true,
          explanation: `${cellStart * 8} tế bào × 8 NST = ${cellStart * 8 * 8} NST.`,
        },
        {
          key: 'd',
          text: `Các tế bào con tạo ra đều có kiểu gen giống nhau và giống tế bào mẹ ban đầu.`,
          isTrue: true,
          explanation: `Nguyên phân bình thường tạo ra các tế bào con có vật chất di truyền giống hệt mẹ.`,
        },
      ],
    });
  }

  if (subjectId === 'mixed' || subjectId === 'tin') {
    const vInit = randInt(4, 9);
    const vAdd = randInt(2, 5);
    const vNext = vInit + vAdd;
    pool.push({
      id: `tf-tin-1-${uid}`,
      subjectId: 'tin',
      prompt: `Xét đoạn lệnh Python (Bài 17 - Biến và lệnh gán):\n  a = ${vInit}\n  b = "10"\n  a = a + ${vAdd}\nHãy xác định tính Đúng/Sai của các nhận định sau:`,
      statements: [
        {
          key: 'a',
          text: `Sau khi chạy hết 3 dòng lệnh, giá trị của biến \`a\` bằng ${vNext}.`,
          isTrue: true,
          explanation: `Dòng 1 gán a = ${vInit}, dòng 3 cập nhật a = ${vInit} + ${vAdd} = ${vNext}.`,
        },
        {
          key: 'b',
          text: `Biến \`b\` có kiểu dữ liệu là số nguyên (int).`,
          isTrue: false,
          explanation: `Vì "10" đặt trong dấu ngoặc kép nên \`b\` có kiểu xâu kí tự (str).`,
        },
        {
          key: 'c',
          text: `Nếu đặt tên biến là \`10a = ${vInit}\` thì Python báo lỗi cú pháp.`,
          isTrue: true,
          explanation: `Tên biến trong Python không được phép bắt đầu bằng chữ số.`,
        },
        {
          key: 'd',
          text: `Trong Python, lệnh \`a == ${vNext}\` là lệnh gán giá trị mới cho \`a\`.`,
          isTrue: false,
          explanation: `Hai dấu \`==\` là phép so sánh bằng (trả về True/False), còn một dấu \`=\` mới là lệnh gán.`,
        },
      ],
    });

    const pX = randInt(3, 8);
    const pY = randInt(2, 6);
    pool.push({
      id: `tf-tin-2-${uid}`,
      subjectId: 'tin',
      prompt: `Cho đoạn lệnh Python: \`x = ${pX}\`, \`y = ${pY}\`, \`x, y = y, x + y\`. Xét các phát biểu sau (kiến thức tới Bài 17):`,
      statements: [
        {
          key: 'a',
          text: `Python cho phép gán đồng thời nhiều biến trên cùng một dòng lệnh.`,
          isTrue: true,
          explanation: `Cú pháp \`x, y = ...\` là lệnh gán đồng thời hợp lệ trong Python.`,
        },
        {
          key: 'b',
          text: `Giá trị mới của \`x\` sau khi chạy xong là ${pY}.`,
          isTrue: true,
          explanation: `x nhận giá trị cũ của y là ${pY}.`,
        },
        {
          key: 'c',
          text: `Giá trị mới của \`y\` sau khi chạy xong là ${pY + pY}.`,
          isTrue: false,
          explanation: `Vế phải dùng giá trị cũ của cả x và y: x + y = ${pX} + ${pY} = ${pX + pY}.`,
        },
        {
          key: 'd',
          text: `Tên biến \`_tong\` hoặc \`tong_2\` đều hợp lệ trong Python.`,
          isTrue: true,
          explanation: `Tên biến bắt đầu bằng dấu gạch dưới \`_\` hoặc chữ cái đều hoàn toàn hợp lệ.`,
        },
      ],
    });

    const pBase = randInt(2, 3);
    const pExp = 3;
    const pPlus = randInt(2, 6);
    pool.push({
      id: `tf-tin-3-${uid}`,
      subjectId: 'tin',
      prompt: `Xét kiến thức Python Bài 16 – Bài 17 với biểu thức \`k = ${pBase} ** ${pExp} + ${pPlus}\`:`,
      statements: [
        {
          key: 'a',
          text: `Python là ngôn ngữ lập trình bậc cao và phân biệt chữ hoa, chữ thường.`,
          isTrue: true,
          explanation: `Python là ngôn ngữ bậc cao; \`k\` và \`K\` là hai biến khác nhau.`,
        },
        {
          key: 'b',
          text: `Toán tử \`**\` dùng để thực hiện phép nhân hai số.`,
          isTrue: false,
          explanation: `\`*\` là phép nhân, còn \`**\` là phép lũy thừa.`,
        },
        {
          key: 'c',
          text: `Giá trị của biến \`k\` sau lệnh trên bằng ${Math.pow(pBase, pExp) + pPlus}.`,
          isTrue: true,
          explanation: `${pBase}^${pExp} + ${pPlus} = ${Math.pow(pBase, pExp)} + ${pPlus} = ${Math.pow(pBase, pExp) + pPlus}.`,
        },
        {
          key: 'd',
          text: `Kí tự \`#\` dùng để viết chú thích (comment) trong chương trình Python.`,
          isTrue: true,
          explanation: `Nội dung sau dấu \`#\` trên dòng là chú thích giúp giải thích code.`,
        },
      ],
    });
  }

  return pool;
}

function genShortAnswerPool(subjectId: SubjectId | 'mixed', uid: string): ShortAnswerQuestion[] {
  const pool: ShortAnswerQuestion[] = [];

  if (subjectId === 'mixed' || subjectId === 'toan') {
    const s = randInt(5, 10);
    const p = randInt(1, Math.floor((s * s) / 4) - 1);
    const ans = s * s - 2 * p;
    pool.push({
      id: `sa-toan-1-${uid}`,
      subjectId: 'toan',
      prompt: `Cho phương trình x² - ${s}x + ${p} = 0 có hai nghiệm x₁, x₂. Tính giá trị biểu thức P = x₁² + x₂².`,
      acceptedAnswers: [String(ans)],
      displayAnswer: String(ans),
      explanation: `x₁ + x₂ = ${s}, x₁·x₂ = ${p} ⇒ x₁² + x₂² = ${s}² - 2·${p} = ${ans}.`,
    });

    const k = randInt(2, 8);
    pool.push({
      id: `sa-toan-2-${uid}`,
      subjectId: 'toan',
      prompt: `Tìm giá trị nhỏ nhất của biểu thức A = x + ${k * k}/x với x > 0.`,
      acceptedAnswers: [String(2 * k)],
      displayAnswer: String(2 * k),
      explanation: `Theo bất đẳng thức AM-GM: x + ${k * k}/x ≥ 2√(${k * k}) = ${2 * k}.`,
    });

    const vX = randInt(2, 6);
    const cPar = randInt(4, 15);
    const minPar = cPar - vX * vX;
    pool.push({
      id: `sa-toan-3-${uid}`,
      subjectId: 'toan',
      prompt: `Tìm giá trị nhỏ nhất của hàm số bậc hai y = x² - ${2 * vX}x + ${cPar} trên tập số thực ℝ.`,
      acceptedAnswers: [String(minPar)],
      displayAnswer: String(minPar),
      explanation: `Đỉnh parabol có hoành độ x = ${vX}. Giá trị nhỏ nhất y_min = ${vX}² - ${2 * vX}·${vX} + ${cPar} = ${minPar}.`,
    });

    const low = randInt(-3, 0);
    const high = randInt(3, 6);
    const countInt = high - low + 1;
    pool.push({
      id: `sa-toan-4-${uid}`,
      subjectId: 'toan',
      prompt: `Tập hợp A = [${low}; ${high}] có bao nhiêu phần tử là số nguyên?`,
      acceptedAnswers: [String(countInt)],
      displayAnswer: String(countInt),
      explanation: `Số nguyên trong đoạn [${low}; ${high}] gồm từ ${low} đến ${high}, có ${high} - (${low}) + 1 = ${countInt} số.`,
    });
  }

  if (subjectId === 'mixed' || subjectId === 'ly') {
    const r0 = pick([5, 6, 8, 10, 12, 15]);
    const u = r0 * randInt(2, 4);
    const pMax = (u * u) / (4 * r0);
    pool.push({
      id: `sa-ly-1-${uid}`,
      subjectId: 'ly',
      prompt: `Đặt hiệu điện thế U = ${u} V vào đoạn mạch gồm điện trở R₀ = ${r0} Ω nối tiếp biến trở R. Tính công suất cực đại có thể đạt được trên biến trở R (đơn vị W).`,
      acceptedAnswers: [String(pMax)],
      displayAnswer: `${pMax}`,
      unit: 'W',
      explanation: `Công suất trên biến trở đạt cực đại khi R = R₀ = ${r0} Ω: P_max = U²/(4R₀) = ${u}²/(4·${r0}) = ${pMax} W.`,
    });

    const r1 = 6;
    const r2 = 12;
    const iVal = randInt(2, 6);
    const uVal = 4 * iVal;
    pool.push({
      id: `sa-ly-2-${uid}`,
      subjectId: 'ly',
      prompt: `Mắc song song R₁ = ${r1} Ω và R₂ = ${r2} Ω vào hiệu điện thế U = ${uVal} V. Cường độ dòng điện mạch chính bằng bao nhiêu Ampe?`,
      acceptedAnswers: [String(iVal)],
      displayAnswer: String(iVal),
      unit: 'A',
      explanation: `R_tđ = (6·12)/(6+12) = 4 Ω ⇒ I = ${uVal} / 4 = ${iVal} A.`,
    });

    const lensF = 20;
    const lensD = 30;
    pool.push({
      id: `sa-ly-3-${uid}`,
      subjectId: 'ly',
      prompt: `Vật sáng đặt cách thấu kính hội tụ tiêu cự f = ${lensF} cm một khoảng d = ${lensD} cm. Ảnh thật cách thấu kính bao nhiêu cm?`,
      acceptedAnswers: ['60'],
      displayAnswer: '60',
      unit: 'cm',
      explanation: `1/d' = 1/20 - 1/30 = 1/60 ⇒ d' = 60 cm.`,
    });

    const aAcc = randInt(2, 4);
    const tRun = randInt(3, 5);
    const sDist = 0.5 * aAcc * tRun * tRun;
    pool.push({
      id: `sa-ly-4-${uid}`,
      subjectId: 'ly',
      prompt: `Một xe bắt đầu chuyển động thẳng nhanh dần đều từ trạng thái đứng yên với gia tốc a = ${aAcc} m/s². Sau ${tRun} giây xe đi được quãng đường bao nhiêu mét?`,
      acceptedAnswers: [String(sDist), String(sDist).replace('.', ',')],
      displayAnswer: String(sDist).replace('.', ','),
      unit: 'm',
      explanation: `s = ½at² = 0,5 · ${aAcc} · ${tRun}² = ${String(sDist).replace('.', ',')} m.`,
    });
  }

  if (subjectId === 'mixed' || subjectId === 'hoa') {
    const nMol = pick([0.1, 0.2, 0.3, 0.5]);
    const mMg = Number((nMol * 24).toFixed(1));
    const mSalt = Number((nMol * 95).toFixed(1));
    pool.push({
      id: `sa-hoa-1-${uid}`,
      subjectId: 'hoa',
      prompt: `Cho ${String(mMg).replace('.', ',')} gam Mg (M = 24) tan hết trong dung dịch HCl dư. Cô cạn dung dịch sau phản ứng thu được bao nhiêu gam muối khan MgCl₂ (M = 95)?`,
      acceptedAnswers: [String(mSalt), String(mSalt).replace('.', ',')],
      displayAnswer: String(mSalt).replace('.', ','),
      unit: 'gam',
      explanation: `n(Mg) = ${mMg}/24 = ${nMol} mol ⇒ n(MgCl₂) = ${nMol} mol ⇒ m = ${nMol} · 95 = ${String(mSalt).replace('.', ',')} gam.`,
    });

    const zVal = pick([6, 8, 11, 12, 13, 17, 20]);
    const nVal = zVal === 11 ? 12 : zVal === 13 ? 14 : zVal === 17 ? 18 : zVal;
    const totalP = 2 * zVal + nVal;
    const diffP = 2 * zVal - nVal;
    pool.push({
      id: `sa-hoa-2-${uid}`,
      subjectId: 'hoa',
      prompt: `Một nguyên tử X có tổng số hạt proton, nơtron, electron là ${totalP}, số hạt mang điện nhiều hơn số hạt không mang điện là ${diffP}. Tính số khối A của nguyên tử X.`,
      acceptedAnswers: [String(zVal + nVal)],
      displayAnswer: String(zVal + nVal),
      explanation: `2Z + N = ${totalP} và 2Z - N = ${diffP} ⇒ Z = ${zVal}, N = ${nVal} ⇒ A = Z + N = ${zVal + nVal}.`,
    });

    const nCm = pick([0.3, 0.5, 0.6, 0.8]);
    const vCm = pick([0.2, 0.25, 0.5]);
    const ansCm = Number((nCm / vCm).toFixed(1));
    pool.push({
      id: `sa-hoa-3-${uid}`,
      subjectId: 'hoa',
      prompt: `Hòa tan ${String(nCm).replace('.', ',')} mol KCl vào nước thu được ${Math.round(vCm * 1000)} ml dung dịch. Tính nồng độ mol (M) của dung dịch KCl.`,
      acceptedAnswers: [String(ansCm), String(ansCm).replace('.', ',')],
      displayAnswer: String(ansCm).replace('.', ','),
      unit: 'M',
      explanation: `V = ${vCm} lít ⇒ C_M = ${nCm} / ${vCm} = ${String(ansCm).replace('.', ',')} M.`,
    });

    const nC = randInt(2, 5);
    const nMolAlk = 0.2;
    const co2M = Number((nMolAlk * nC).toFixed(1));
    const h2oM = Number((nMolAlk * (nC + 1)).toFixed(1));
    pool.push({
      id: `sa-hoa-4-${uid}`,
      subjectId: 'hoa',
      prompt: `Đốt cháy hoàn toàn một ankan X thu được ${String(co2M).replace('.', ',')} mol CO₂ và ${String(h2oM).replace('.', ',')} mol H₂O. Số nguyên tử cacbon trong phân tử X là bao nhiêu?`,
      acceptedAnswers: [String(nC)],
      displayAnswer: String(nC),
      explanation: `n(X) = n(H₂O) - n(CO₂) = ${h2oM} - ${co2M} = 0,2 mol ⇒ Số C = ${co2M} / 0,2 = ${nC}.`,
    });
  }

  if (subjectId === 'mixed' || subjectId === 'sinh') {
    const nBase = pick([1800, 2400, 3000]);
    const k = randInt(2, 3);
    const res = nBase * (Math.pow(2, k) - 1);
    pool.push({
      id: `sa-sinh-1-${uid}`,
      subjectId: 'sinh',
      prompt: `Một gen có ${nBase} nuclêôtit tiến hành nhân đôi liên tiếp ${k} lần. Tính tổng số nuclêôtit tự do môi trường nội bào đã cung cấp.`,
      acceptedAnswers: [String(res)],
      displayAnswer: String(res),
      unit: 'nuclêôtit',
      explanation: `N_mt = N · (2ᵏ - 1) = ${nBase} · (2^${k} - 1) = ${res}.`,
    });

    const lenGen = pick([3060, 4080, 5100]);
    const totNu = (2 * lenGen) / 3.4;
    const gNu = randInt(2, 4) * 150;
    const hVal = totNu + gNu;
    pool.push({
      id: `sa-sinh-2-${uid}`,
      subjectId: 'sinh',
      prompt: `Một đoạn ADN có chiều dài ${lenGen} Å và có ${hVal} liên kết hiđrô. Tính số nuclêôtit loại G của đoạn ADN này.`,
      acceptedAnswers: [String(gNu)],
      displayAnswer: String(gNu),
      unit: 'nuclêôtit',
      explanation: `N = 2·${lenGen}/3,4 = ${totNu}. G = H - N = ${hVal} - ${totNu} = ${gNu}.`,
    });

    const aCell = randInt(2, 5);
    const kDiv = randInt(3, 4);
    const ansCells = aCell * Math.pow(2, kDiv);
    pool.push({
      id: `sa-sinh-3-${uid}`,
      subjectId: 'sinh',
      prompt: `Cho ${aCell} tế bào nguyên phân liên tiếp ${kDiv} lần với tốc độ bằng nhau. Tổng số tế bào con tạo thành là bao nhiêu?`,
      acceptedAnswers: [String(ansCells)],
      displayAnswer: String(ansCells),
      unit: 'tế bào',
      explanation: `Số tế bào con = ${aCell} · 2^${kDiv} = ${ansCells}.`,
    });

    const pctA = pick([12, 18, 22, 34]);
    const pctG = 50 - pctA;
    pool.push({
      id: `sa-sinh-4-${uid}`,
      subjectId: 'sinh',
      prompt: `Trên phân tử ADN mạch kép, loại A chiếm ${pctA}% tổng số nuclêôtit. Loại G chiếm bao nhiêu phần trăm? (chỉ điền số)`,
      acceptedAnswers: [String(pctG), `${pctG}%`],
      displayAnswer: String(pctG),
      unit: '%',
      explanation: `%A + %G = 50% ⇒ %G = 50 - ${pctA} = ${pctG}%.`,
    });
  }

  if (subjectId === 'mixed' || subjectId === 'tin') {
    const x0 = randInt(3, 9);
    const y0 = randInt(2, 6);
    const k = randInt(2, 5);
    const ans1 = (x0 + y0) * k;
    pool.push({
      id: `sa-tin-1-${uid}`,
      subjectId: 'tin',
      prompt: `Chạy đoạn lệnh Python sau (Bài 17):\n  x = ${x0}\n  y = ${y0}\n  x = x + y\n  z = x * ${k}\nGiá trị của biến \`z\` là bao nhiêu?`,
      acceptedAnswers: [String(ans1)],
      displayAnswer: String(ans1),
      explanation: `x mới = ${x0} + ${y0} = ${x0 + y0}. Sau đó z = ${x0 + y0} * ${k} = ${ans1}.`,
    });

    const nA = randInt(17, 45);
    const nB = pick([4, 5, 6, 7]);
    const safeA = nA % nB === 0 ? nA + 3 : nA;
    const ans2 = Math.floor(safeA / nB) + (safeA % nB);
    pool.push({
      id: `sa-tin-2-${uid}`,
      subjectId: 'tin',
      prompt: `Cho \`a = ${safeA}\`, \`b = ${nB}\`, \`kq = (a // b) + (a % b)\`. Giá trị của \`kq\` bằng bao nhiêu?`,
      acceptedAnswers: [String(ans2)],
      displayAnswer: String(ans2),
      explanation: `${safeA} // ${nB} = ${Math.floor(safeA / nB)} và ${safeA} % ${nB} = ${safeA % nB}. Tổng kq = ${ans2}.`,
    });

    const sBase = randInt(2, 4);
    const sExp = randInt(2, 3);
    const sSub = randInt(1, 5);
    const ans3 = Math.pow(sBase, sExp) - sSub;
    pool.push({
      id: `sa-tin-3-${uid}`,
      subjectId: 'tin',
      prompt: `Trong Python (Bài 16–17), cho lệnh \`res = ${sBase} ** ${sExp} - ${sSub}\`. Giá trị của \`res\` bằng bao nhiêu?`,
      acceptedAnswers: [String(ans3)],
      displayAnswer: String(ans3),
      explanation: `${sBase} ** ${sExp} = ${Math.pow(sBase, sExp)}, trừ ${sSub} được ${ans3}.`,
    });

    const p1 = randInt(4, 9);
    const p2 = randInt(2, 5);
    const ans4 = p2 * 2;
    pool.push({
      id: `sa-tin-4-${uid}`,
      subjectId: 'tin',
      prompt: `Cho \`a = ${p1}\`, \`b = ${p2}\`, thực hiện lệnh \`a, b = b * 2, a + 1\`. Giá trị mới của \`a\` là bao nhiêu?`,
      acceptedAnswers: [String(ans4)],
      displayAnswer: String(ans4),
      explanation: `Gán đồng thời tính vế phải với giá trị cũ: \`a\` nhận \`b * 2 = ${p2} * 2 = ${ans4}\`.`,
    });
  }

  return pool;
}

export function generateRealMockExam(subjectId: SubjectId | 'mixed'): RealExamPaper {
  const uid = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const examCode = String(randInt(101, 999));

  const title =
    subjectId === 'mixed'
      ? 'Đề thi thử Tổ hợp Chuyên 10 (5 môn)'
      : subjectId === 'tin'
        ? 'Đề thi thử Tin học 10 (Tới Bài 17)'
        : `Đề thi thử ${SUBJECT_MAP[subjectId].fullName}`;

  const part1 = generateFreshTopicQuestions(subjectId, undefined, subjectId === 'mixed' ? 10 : 8);

  // Ensure enough Part II questions (at least 3 for single subject, 4 for mixed)
  let tfPool = genTrueFalsePool(subjectId, uid);
  if (tfPool.length < (subjectId === 'mixed' ? 4 : 3)) {
    const extraUid = `${uid}-ex`;
    tfPool = [...tfPool, ...genTrueFalsePool(subjectId, extraUid)];
  }
  const part2 = shuffleArray(tfPool).slice(0, subjectId === 'mixed' ? 4 : 3);

  // Ensure enough Part III questions (4 for single subject, 5 for mixed)
  let saPool = genShortAnswerPool(subjectId, uid);
  let tries = 0;
  while (saPool.length < (subjectId === 'mixed' ? 5 : 4) && tries < 6) {
    tries += 1;
    saPool = [...saPool, ...genShortAnswerPool(subjectId, `${uid}-sa-${tries}`)];
  }
  // Deduplicate prompts
  const seenSa = new Set<string>();
  const uniqueSa: ShortAnswerQuestion[] = [];
  for (const item of shuffleArray(saPool)) {
    if (!seenSa.has(item.prompt)) {
      seenSa.add(item.prompt);
      uniqueSa.push(item);
    }
    if (uniqueSa.length >= (subjectId === 'mixed' ? 5 : 4)) break;
  }

  return {
    examCode,
    title,
    subjectId,
    durationSeconds: subjectId === 'mixed' ? 1500 : 900,
    part1,
    part2,
    part3: uniqueSa,
  };
}
