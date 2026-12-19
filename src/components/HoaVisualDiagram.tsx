import React from 'react';
import {HoaVisualType} from '../types/study';

interface HoaVisualDiagramProps {
  type: HoaVisualType;
}

export const HoaVisualDiagram: React.FC<HoaVisualDiagramProps> = ({type}) => {
  switch (type) {
    case 'atomic_ratio':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex flex-col items-center">
          <svg viewBox="0 0 360 130" className="w-full max-w-sm h-auto" role="img" aria-label="Tỉ lệ đường kính nguyên tử và hạt nhân">
            <circle cx="95" cy="65" r="34" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="84" cy="54" r="9" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1" />
            <text x="84" y="57" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">+</text>
            <circle cx="104" cy="52" r="9" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
            <circle cx="95" cy="69" r="9" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1" />
            <text x="95" y="72" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">+</text>
            <circle cx="78" cy="73" r="9" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
            <circle cx="111" cy="73" r="9" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1" />
            <text x="111" y="76" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">+</text>
            <text x="95" y="114" textAnchor="middle" fontSize="11" fill="#2C1A11" fontWeight="700">Hạt nhân ~ 10⁻¹⁴ m</text>

            <path d="M135 65 L220 30 L220 100 Z" fill="#FDE68A" opacity="0.55" />
            <circle cx="255" cy="65" r="46" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="255" cy="65" r="4" fill="#DC2626" />
            <text x="255" y="122" textAnchor="middle" fontSize="11" fill="#2C1A11" fontWeight="700">Nguyên tử ~ 10⁻¹⁰ m</text>
          </svg>
        </div>
      );

    case 'neon_ms':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex flex-col items-center">
          <svg viewBox="0 0 360 150" className="w-full max-w-sm h-auto" role="img" aria-label="Phổ khối lượng MS của Neon">
            <line x1="55" y1="15" x2="55" y2="115" stroke="#2C1A11" strokeWidth="2" />
            <line x1="55" y1="115" x2="335" y2="115" stroke="#2C1A11" strokeWidth="2" />
            {/* Y grid labels */}
            {[0, 20, 40, 60, 80, 100].map((v) => {
              const y = 115 - v * 0.9;
              return (
                <g key={v}>
                  <line x1="51" y1={y} x2="55" y2={y} stroke="#2C1A11" strokeWidth="1.5" />
                  <text x="46" y={y + 3} textAnchor="end" fontSize="9" fill="#4E3B2F">{v}</text>
                </g>
              );
            })}
            {/* Bars: m/z = 20 (90.9%), 21 (0.3%), 22 (8.8%) */}
            <rect x="135" y={115 - 90.9 * 0.9} width="14" height={90.9 * 0.9} fill="#15803D" rx="2" />
            <text x="142" y={115 - 90.9 * 0.9 - 5} textAnchor="middle" fontSize="10" fill="#14532D" fontWeight="700">90,9%</text>
            <rect x="195" y={115 - 3} width="14" height="3" fill="#15803D" rx="1" />
            <text x="202" y="106" textAnchor="middle" fontSize="10" fill="#14532D" fontWeight="700">0,3%</text>
            <rect x="255" y={115 - 8.8 * 0.9} width="14" height={8.8 * 0.9} fill="#15803D" rx="2" />
            <text x="262" y={115 - 8.8 * 0.9 - 5} textAnchor="middle" fontSize="10" fill="#14532D" fontWeight="700">8,8%</text>
            {/* X labels */}
            {[19, 20, 21, 22, 23].map((mz, idx) => (
              <text key={mz} x={82 + idx * 60} y="130" textAnchor="middle" fontSize="10" fill="#2C1A11" fontWeight="600">{mz}</text>
            ))}
            <text x="195" y="145" textAnchor="middle" fontSize="10" fill="#4E3B2F" fontWeight="700">Tỉ số nguyên tử khối / điện tích (m/z)</text>
          </svg>
        </div>
      );

    case 'orbital_p4': {
      const renderBoxRow = (label: string, boxes: string[]) => (
        <div className="flex items-center gap-2 rounded-xl bg-white border border-[#E5D8B8] px-2.5 py-2">
          <span className="font-extrabold text-xs text-[#2C1A11] w-5">{label}.</span>
          <div className="flex items-center gap-1">
            {boxes.map((sym, i) => (
              <span
                key={i}
                className={`w-7 h-7 border border-[#3A2318] flex items-center justify-center font-mono text-xs font-extrabold ${
                  i === 2 ? 'ml-1.5' : ''
                } ${i < 2 ? 'bg-[#FAF4E1]' : 'bg-[#EFF6FF]'}`}
              >
                {sym}
              </span>
            ))}
          </div>
        </div>
      );
      return (
        <div className="my-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {renderBoxRow('A', ['↑↓', '↑↓', '↑↓', '↑↓', ''])}
          {renderBoxRow('B', ['↑↓', '↑↓', '↑↓', '↑', '↑'])}
          {renderBoxRow('C', ['↑↓', '↑↑', '↑↓', '↑', '↑'])}
          {renderBoxRow('D', ['↓↑', '↑↓', '↓', '↑', '↑'])}
        </div>
      );
    }

    case 'bohr_n7':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex justify-center">
          <svg viewBox="0 0 180 150" className="w-40 h-auto" role="img" aria-label="Mô hình nguyên tử nitrogen theo Rutherford-Bohr">
            <circle cx="90" cy="75" r="56" fill="none" stroke="#1D4ED8" strokeWidth="1.8" />
            <circle cx="90" cy="75" r="36" fill="none" stroke="#1D4ED8" strokeWidth="1.8" />
            <circle cx="90" cy="75" r="14" fill="#DC2626" />
            <text x="90" y="79" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="800">+7</text>
            {/* Inner shell: 2e */}
            <circle cx="90" cy="39" r="4" fill="#15803D" />
            <circle cx="90" cy="111" r="4" fill="#15803D" />
            {/* Outer shell: 5e */}
            <circle cx="90" cy="19" r="4" fill="#15803D" />
            <circle cx="143" cy="58" r="4" fill="#15803D" />
            <circle cx="123" cy="120" r="4" fill="#15803D" />
            <circle cx="57" cy="120" r="4" fill="#15803D" />
            <circle cx="37" cy="58" r="4" fill="#15803D" />
          </svg>
        </div>
      );

    case 'element_p15':
      return (
        <div className="my-2 flex justify-center">
          <div className="w-32 rounded-2xl bg-[#1E3A8A] text-white border-2 border-[#3A2318] p-3 text-center shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-bold tabular-nums opacity-95">
              <span>15</span>
              <span>30,974</span>
            </div>
            <p className="font-display font-extrabold text-4xl leading-none my-1">P</p>
            <p className="text-xs font-bold">Phosphorus</p>
            <p className="text-[10px] font-mono opacity-90 mt-0.5">[Ne] 3s²3p³</p>
          </div>
        </div>
      );

    case 'octet_missing':
      return (
        <div className="my-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs font-bold">
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8] mb-1">A</p>
            <p>H : N̈ : H</p>
            <p className="text-[10px] text-[#6C5749]">(NH₃: 8e ở N)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8] mb-1">B</p>
            <p>H : B : H</p>
            <p className="text-[10px] text-[#6C5749]">(BH₂: B có 4e)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8] mb-1">C</p>
            <p>Ö :: C :: Ö</p>
            <p className="text-[10px] text-[#6C5749]">(CO₂: đủ 8e)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8] mb-1">D</p>
            <p>:Cl̈ : Cl̈:</p>
            <p className="text-[10px] text-[#6C5749]">(Cl₂: đủ 8e)</p>
          </div>
        </div>
      );

    case 'bohr_k19':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex justify-center">
          <svg viewBox="0 0 210 190" className="w-44 h-auto" role="img" aria-label="Mô hình cấu tạo nguyên tử có 19p, 20n">
            <circle cx="105" cy="95" r="80" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
            <circle cx="105" cy="95" r="62" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
            <circle cx="105" cy="95" r="44" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
            <circle cx="105" cy="95" r="28" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
            <circle cx="105" cy="95" r="19" fill="#EF4444" />
            <text x="105" y="92" textAnchor="middle" fontSize="9.5" fill="#fff" fontWeight="800">19p</text>
            <text x="105" y="104" textAnchor="middle" fontSize="9.5" fill="#fff" fontWeight="800">20n</text>
            {/* Outer shell: 1e */}
            <circle cx="185" cy="95" r="4.5" fill="#F59E0B" stroke="#3A2318" strokeWidth="1" />
            <text x="105" y="185" textAnchor="middle" fontSize="10" fill="#4E3B2F" fontWeight="700">4 lớp e: 2 – 8 – 8 – 1</text>
          </svg>
        </div>
      );

    case 'cl2_electron':
      return (
        <div className="my-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs font-bold">
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">A</p>
            <p>:Cl̈ : Cl̈:</p>
            <p className="text-[10px] text-[#6C5749]">(1 cặp chung, mỗi Cl đủ 8e)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">B</p>
            <p>:Cl̈ :: Cl̈:</p>
            <p className="text-[10px] text-[#6C5749]">(2 cặp chung)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">C</p>
            <p>:Cl :: Cl:</p>
            <p className="text-[10px] text-[#6C5749]">(thiếu cặp riêng)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">D</p>
            <p>Cl : Cl</p>
            <p className="text-[10px] text-[#6C5749]">(sai số e riêng)</p>
          </div>
        </div>
      );

    case 'lewis_choice':
      return (
        <div className="my-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs font-bold">
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">A</p>
            <p>H : Cl̈ :</p>
            <p className="text-[10px] text-[#6C5749]">(CT electron)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">B</p>
            <p>Ö = Ö</p>
            <p className="text-[10px] text-[#6C5749]">(gạch nối + e riêng)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">C</p>
            <p>H–N(H)–H</p>
            <p className="text-[10px] text-[#6C5749]">(CTCT, thiếu cặp e)</p>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2">
            <p className="text-[#1D4ED8]">D</p>
            <p>O = C = O</p>
            <p className="text-[10px] text-[#6C5749]">(CTCT, thiếu cặp e)</p>
          </div>
        </div>
      );

    case 'sigma_overlap':
      return (
        <div className="my-2 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2 flex flex-col items-center">
            <span className="text-xs font-extrabold text-[#1D4ED8]">A. s – pᵧ (lệch trục)</span>
            <svg viewBox="0 0 110 60" className="w-24 h-12 mt-1">
              <circle cx="38" cy="34" r="14" fill="#CBD5E1" stroke="#334155" />
              <ellipse cx="64" cy="18" rx="9" ry="15" fill="#94A3B8" stroke="#334155" />
              <ellipse cx="64" cy="46" rx="9" ry="12" fill="#94A3B8" stroke="#334155" />
            </svg>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2 flex flex-col items-center">
            <span className="text-xs font-extrabold text-[#1D4ED8]">B. s – pₓ (dọc trục ngang)</span>
            <svg viewBox="0 0 120 60" className="w-28 h-12 mt-1">
              <line x1="8" y1="30" x2="112" y2="30" stroke="#94A3B8" strokeDasharray="3 3" />
              <circle cx="35" cy="30" r="14" fill="#CBD5E1" stroke="#334155" />
              <ellipse cx="66" cy="30" rx="16" ry="9" fill="#64748B" stroke="#1E293B" />
              <ellipse cx="96" cy="30" rx="14" ry="9" fill="#94A3B8" stroke="#334155" />
            </svg>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2 flex flex-col items-center">
            <span className="text-xs font-extrabold text-[#1D4ED8]">C. pᵧ – pᵧ (xen phủ bên)</span>
            <svg viewBox="0 0 110 60" className="w-24 h-12 mt-1">
              <ellipse cx="40" cy="18" rx="9" ry="14" fill="#93C5FD" stroke="#1E40AF" />
              <ellipse cx="40" cy="44" rx="9" ry="12" fill="#64748B" stroke="#1E293B" />
              <ellipse cx="68" cy="18" rx="9" ry="14" fill="#93C5FD" stroke="#1E40AF" />
              <ellipse cx="68" cy="44" rx="9" ry="12" fill="#64748B" stroke="#1E293B" />
            </svg>
          </div>
          <div className="rounded-xl bg-white border border-[#E5D8B8] p-2 flex flex-col items-center">
            <span className="text-xs font-extrabold text-[#1D4ED8]">D. pᵧ – pₓᵧ (chéo)</span>
            <svg viewBox="0 0 110 60" className="w-24 h-12 mt-1">
              <ellipse cx="38" cy="30" rx="8" ry="22" fill="#93C5FD" stroke="#1E40AF" />
              <ellipse cx="72" cy="30" rx="8" ry="22" transform="rotate(45 72 30)" fill="#94A3B8" stroke="#334155" />
              <ellipse cx="72" cy="30" rx="8" ry="22" transform="rotate(-45 72 30)" fill="#64748B" stroke="#1E293B" />
            </svg>
          </div>
        </div>
      );

    case 'na_to_na_plus':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex items-center justify-center gap-3 text-xs font-bold text-[#2C1A11]">
          <div className="text-center">
            <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
              <circle cx="40" cy="40" r="34" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="24" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="14" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="9" fill="#EF4444" />
              <text x="40" y="43" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="800">+11</text>
              <circle cx="74" cy="40" r="3.5" fill="#F59E0B" />
            </svg>
            <p>Na (2–8–1)</p>
          </div>
          <div className="text-center text-[#15803D]">
            <p className="text-[11px]">Nhường 1e</p>
            <p className="text-lg leading-none">→</p>
          </div>
          <div className="text-center">
            <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
              <circle cx="40" cy="40" r="24" fill="none" stroke="#15803D" strokeWidth="1.8" />
              <circle cx="40" cy="40" r="14" fill="none" stroke="#15803D" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="9" fill="#EF4444" />
              <text x="40" y="43" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="800">+11</text>
              <text x="68" y="18" fontSize="13" fill="#15803D" fontWeight="900">+</text>
            </svg>
            <p>Na⁺ (2–8)</p>
          </div>
        </div>
      );

    case 'nacl_model':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex items-center justify-center gap-5">
          <svg viewBox="0 0 110 100" className="w-24 h-20" role="img" aria-label="Mô hình tinh thể lập phương NaCl">
            <rect x="20" y="25" width="52" height="52" fill="none" stroke="#475569" strokeWidth="1.4" />
            <rect x="38" y="10" width="52" height="52" fill="none" stroke="#475569" strokeWidth="1.4" strokeDasharray="3 2" />
            <line x1="20" y1="25" x2="38" y2="10" stroke="#475569" strokeWidth="1.2" />
            <line x1="72" y1="25" x2="90" y2="10" stroke="#475569" strokeWidth="1.2" />
            <line x1="20" y1="77" x2="38" y2="62" stroke="#475569" strokeWidth="1.2" />
            <line x1="72" y1="77" x2="90" y2="62" stroke="#475569" strokeWidth="1.2" />
            <circle cx="20" cy="25" r="6" fill="#CBD5E1" stroke="#334155" />
            <circle cx="72" cy="25" r="4.5" fill="#1E293B" />
            <circle cx="46" cy="25" r="4.5" fill="#1E293B" />
            <circle cx="20" cy="77" r="4.5" fill="#1E293B" />
            <circle cx="72" cy="77" r="6" fill="#CBD5E1" stroke="#334155" />
            <circle cx="46" cy="51" r="4.5" fill="#1E293B" />
            <circle cx="90" cy="10" r="6" fill="#CBD5E1" stroke="#334155" />
            <circle cx="90" cy="62" r="4.5" fill="#1E293B" />
          </svg>
          <div className="text-xs space-y-1.5 text-[#2C1A11] font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-[#CBD5E1] border border-[#334155] inline-block" />
              <span>Ion Cl⁻ (anion)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#1E293B] inline-block ml-0.5" />
              <span>Ion Na⁺ (cation)</span>
            </div>
            <p className="text-[11px] text-[#6C5749]">Mạng tinh thể lập phương</p>
          </div>
        </div>
      );

    case 'ao_overlap_set':
      return (
        <div className="my-2 rounded-2xl bg-[#FAF6EC] border border-[#E5D8B8] p-3 flex flex-wrap items-center justify-around gap-3 text-[11px] font-bold text-[#4E3B2F]">
          <span>s–s (xen phủ trục σ)</span>
          <span>·</span>
          <span>s–p (xen phủ trục σ)</span>
          <span>·</span>
          <span>p–p dọc trục (σ)</span>
          <span>·</span>
          <span>p–p song song (xen phủ bên π)</span>
        </div>
      );

    default:
      return null;
  }
};
