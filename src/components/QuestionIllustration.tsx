import React from 'react';

interface QuestionIllustrationProps {
  imageKey?: string | null;
  className?: string;
}

export const QuestionIllustration: React.FC<QuestionIllustrationProps> = ({
  imageKey,
  className = 'w-14 h-14 md:w-20 md:h-20',
}) => {
  if (!imageKey) return null;

  const renderArtwork = () => {
    switch (imageKey) {
      case 'elephant':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#E0F2FE" />
            <ellipse cx="32" cy="54" rx="18" ry="24" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
            <ellipse cx="86" cy="54" rx="18" ry="24" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
            <circle cx="59" cy="58" r="25" fill="#CBD5E1" stroke="#334155" strokeWidth="3" />
            <path d="M54 64 Q54 95 72 92 Q78 90 74 82 Q66 84 64 64 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="3" />
            <circle cx="49" cy="52" r="3.5" fill="#0F172A" />
            <circle cx="69" cy="52" r="3.5" fill="#0F172A" />
          </svg>
        );
      case 'cat':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF3C7" />
            <polygon points="32,50 38,22 54,40" fill="#FB923C" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="88,50 82,22 66,40" fill="#FB923C" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="60" cy="64" r="28" fill="#FDBA74" stroke="#334155" strokeWidth="3" />
            <circle cx="49" cy="60" r="3.5" fill="#0F172A" />
            <circle cx="71" cy="60" r="3.5" fill="#0F172A" />
            <polygon points="56,67 64,67 60,72" fill="#F43F5E" />
            <path d="M52 75 Q60 81 68 75" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="25" y1="65" x2="42" y2="67" stroke="#334155" strokeWidth="2" />
            <line x1="25" y1="73" x2="42" y2="71" stroke="#334155" strokeWidth="2" />
            <line x1="95" y1="65" x2="78" y2="67" stroke="#334155" strokeWidth="2" />
            <line x1="95" y1="73" x2="78" y2="71" stroke="#334155" strokeWidth="2" />
          </svg>
        );
      case 'fish':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#CFFAFE" />
            <polygon points="22,42 42,60 22,78" fill="#F97316" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="64" cy="60" rx="30" ry="21" fill="#FB923C" stroke="#1E293B" strokeWidth="3" />
            <circle cx="78" cy="54" r="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <circle cx="79" cy="54" r="2" fill="#0F172A" />
            <path d="M56 46 Q62 60 56 74" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="96" cy="36" r="4" fill="#FFFFFF" opacity="0.8" />
            <circle cx="102" cy="25" r="3" fill="#FFFFFF" opacity="0.8" />
          </svg>
        );
      case 'bee':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF9C3" />
            <ellipse cx="48" cy="38" rx="12" ry="18" transform="rotate(-20 48 38)" fill="#E0F2FE" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="70" cy="38" rx="12" ry="18" transform="rotate(20 70 38)" fill="#E0F2FE" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="60" cy="66" rx="26" ry="20" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
            <line x1="50" y1="47" x2="50" y2="85" stroke="#1E293B" strokeWidth="6" />
            <line x1="64" y1="47" x2="64" y2="85" stroke="#1E293B" strokeWidth="6" />
            <circle cx="76" cy="62" r="3.5" fill="#1E293B" />
          </svg>
        );
      case 'banana':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#ECFCCB" />
            <path d="M32 76 Q58 96 88 52 Q92 42 84 36 Q78 58 38 66 Q28 68 32 76 Z" fill="#FACC15" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
            <rect x="82" y="30" width="6" height="8" rx="2" fill="#78350F" />
          </svg>
        );
      case 'sun':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#38BDF8" />
            <circle cx="60" cy="60" r="24" fill="#FACC15" stroke="#F59E0B" strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="22"
                x2="60"
                y2="30"
                stroke="#FDE047"
                strokeWidth="5"
                strokeLinecap="round"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
          </svg>
        );
      case 'tree':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#DCFCE7" />
            <rect x="52" y="68" width="16" height="32" rx="3" fill="#92400E" stroke="#334155" strokeWidth="2.5" />
            <circle cx="60" cy="48" r="24" fill="#22C55E" stroke="#166534" strokeWidth="3" />
            <circle cx="42" cy="58" r="16" fill="#4ADE80" stroke="#166534" strokeWidth="2.5" />
            <circle cx="78" cy="58" r="16" fill="#4ADE80" stroke="#166534" strokeWidth="2.5" />
          </svg>
        );
      case 'carrot':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF3C7" />
            <path d="M54 34 Q46 18 58 20 Q60 12 66 22 Q74 18 66 34 Z" fill="#22C55E" stroke="#166534" strokeWidth="2.5" />
            <path d="M44 38 Q60 32 76 38 L60 96 Z" fill="#F97316" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
            <line x1="52" y1="52" x2="62" y2="52" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="56" y1="68" x2="64" y2="68" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        );
      case 'dog':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#DBEAFE" />
            <ellipse cx="32" cy="58" rx="11" ry="22" transform="rotate(14 32 58)" fill="#92400E" stroke="#1E293B" strokeWidth="3" />
            <ellipse cx="88" cy="58" rx="11" ry="22" transform="rotate(-14 88 58)" fill="#92400E" stroke="#1E293B" strokeWidth="3" />
            <circle cx="60" cy="60" r="26" fill="#D97706" stroke="#1E293B" strokeWidth="3" />
            <ellipse cx="60" cy="70" rx="14" ry="11" fill="#FDE68A" />
            <circle cx="50" cy="53" r="3.5" fill="#0F172A" />
            <circle cx="70" cy="53" r="3.5" fill="#0F172A" />
            <ellipse cx="60" cy="65" rx="6" ry="4" fill="#0F172A" />
          </svg>
        );
      case 'clock':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#EDE9FE" />
            <circle cx="60" cy="60" r="36" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
            <circle cx="60" cy="60" r="4" fill="#EF4444" />
            <line x1="60" y1="60" x2="60" y2="36" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="60" x2="78" y2="60" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      case 'umbrella':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#E0E7FF" />
            <path d="M24 58 A36 32 0 0 1 96 58 Z" fill="#EC4899" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
            <path d="M60 58 L60 88 Q60 96 52 96 Q46 96 46 90" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case 'apple':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF2F2" />
            <path d="M60 32 L64 20" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="70" cy="24" rx="10" ry="5" transform="rotate(-20 70 24)" fill="#22C55E" stroke="#166534" strokeWidth="2" />
            <path d="M60 36 C40 30 28 48 32 70 C36 90 52 96 60 90 C68 96 84 90 88 70 C92 48 80 30 60 36 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
            <path d="M44 48 Q40 58 43 66" fill="none" stroke="#FCA5A5" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      case 'icecream':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FCE7F3" />
            <polygon points="42,58 78,58 60,102" fill="#F59E0B" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="48" cy="48" r="14" fill="#F472B6" stroke="#334155" strokeWidth="2.5" />
            <circle cx="72" cy="48" r="14" fill="#60A5FA" stroke="#334155" strokeWidth="2.5" />
            <circle cx="60" cy="36" r="15" fill="#FEF08A" stroke="#334155" strokeWidth="2.5" />
            <circle cx="60" cy="20" r="5" fill="#EF4444" />
          </svg>
        );
      case 'watermelon':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#ECFCCB" />
            <path d="M22 52 A38 38 0 0 0 98 52 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3" />
            <path d="M28 52 A32 32 0 0 0 92 52 Z" fill="#EF4444" />
            <circle cx="46" cy="62" r="2.5" fill="#0F172A" />
            <circle cx="60" cy="70" r="2.5" fill="#0F172A" />
            <circle cx="74" cy="62" r="2.5" fill="#0F172A" />
          </svg>
        );
      case 'cake':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF3C7" />
            <rect x="30" y="56" width="60" height="34" rx="6" fill="#F472B6" stroke="#831843" strokeWidth="3" />
            <path d="M30 62 Q40 72 50 62 Q60 72 70 62 Q80 72 90 62 L90 56 L30 56 Z" fill="#FFFFFF" />
            <rect x="46" y="34" width="6" height="22" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />
            <rect x="68" y="34" width="6" height="22" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
            <path d="M49 24 Q53 30 49 34 Q45 30 49 24 Z" fill="#F97316" />
            <path d="M71 24 Q75 30 71 34 Q67 30 71 24 Z" fill="#F97316" />
          </svg>
        );
      case 'pencil':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#E0F2FE" />
            <g transform="rotate(-35 60 60)">
              <rect x="24" y="50" width="58" height="20" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
              <rect x="16" y="50" width="10" height="20" rx="2" fill="#F472B6" stroke="#1E293B" strokeWidth="3" />
              <polygon points="82,50 102,60 82,70" fill="#FDE68A" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
              <polygon points="94,56 102,60 94,64" fill="#1E293B" />
            </g>
          </svg>
        );
      case 'backpack':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#DCFCE7" />
            <path d="M48 30 A12 10 0 0 1 72 30" fill="none" stroke="#1E293B" strokeWidth="4" />
            <rect x="34" y="32" width="52" height="60" rx="14" fill="#2563EB" stroke="#1E293B" strokeWidth="3" />
            <rect x="42" y="58" width="36" height="24" rx="6" fill="#60A5FA" stroke="#1E293B" strokeWidth="2.5" />
          </svg>
        );
      case 'book':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF9C3" />
            <rect x="30" y="28" width="60" height="66" rx="6" fill="#EF4444" stroke="#1E293B" strokeWidth="3" />
            <rect x="38" y="28" width="48" height="58" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="48" y1="46" x2="76" y2="46" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="48" y1="58" x2="76" y2="58" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="48" y1="70" x2="66" y2="70" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'moon':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#1E1B4B" />
            <path d="M68 28 A30 30 0 1 0 90 78 A22 22 0 1 1 68 28 Z" fill="#FDE047" />
            <circle cx="82" cy="40" r="3" fill="#FFFFFF" />
            <circle cx="34" cy="36" r="2.5" fill="#FFFFFF" />
            <circle cx="86" cy="60" r="2" fill="#FFFFFF" />
          </svg>
        );
      case 'bicycle':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#E0F2FE" />
            <circle cx="34" cy="74" r="16" fill="none" stroke="#1E293B" strokeWidth="4" />
            <circle cx="86" cy="74" r="16" fill="none" stroke="#1E293B" strokeWidth="4" />
            <path d="M34 74 L56 74 L74 48 L48 48 Z" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinejoin="round" />
            <line x1="74" y1="48" x2="86" y2="74" stroke="#EF4444" strokeWidth="4" />
            <line x1="44" y1="42" x2="54" y2="42" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <line x1="70" y1="42" x2="80" y2="42" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case 'plane':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#BAE6FD" />
            <path d="M20 62 L94 50 L102 58 L88 66 L32 70 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="52,58 72,32 82,34 68,58" fill="#2563EB" stroke="#1E293B" strokeWidth="2.5" />
            <polygon points="24,62 20,44 32,46 36,62" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
          </svg>
        );
      case 'guitar':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF3C7" />
            <g transform="rotate(-35 60 60)">
              <circle cx="44" cy="60" r="18" fill="#D97706" stroke="#1E293B" strokeWidth="3" />
              <circle cx="60" cy="60" r="14" fill="#D97706" stroke="#1E293B" strokeWidth="3" />
              <circle cx="52" cy="60" r="6" fill="#1E293B" />
              <rect x="68" y="56" width="32" height="8" fill="#78350F" stroke="#1E293B" strokeWidth="2.5" />
            </g>
          </svg>
        );
      case 'bus':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#E0E7FF" />
            <rect x="20" y="38" width="80" height="42" rx="8" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
            <rect x="28" y="45" width="18" height="14" rx="2" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
            <rect x="51" y="45" width="18" height="14" rx="2" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
            <rect x="74" y="45" width="18" height="14" rx="2" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
            <circle cx="38" cy="82" r="8" fill="#1E293B" />
            <circle cx="82" cy="82" r="8" fill="#1E293B" />
          </svg>
        );
      case 'rainbow':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#E0F2FE" />
            <path d="M22 76 A38 38 0 0 1 98 76" fill="none" stroke="#EF4444" strokeWidth="6" />
            <path d="M28 76 A32 32 0 0 1 92 76" fill="none" stroke="#F97316" strokeWidth="6" />
            <path d="M34 76 A26 26 0 0 1 86 76" fill="none" stroke="#FACC15" strokeWidth="6" />
            <path d="M40 76 A20 20 0 0 1 80 76" fill="none" stroke="#22C55E" strokeWidth="6" />
            <path d="M46 76 A14 14 0 0 1 74 76" fill="none" stroke="#3B82F6" strokeWidth="6" />
            <circle cx="28" cy="78" r="10" fill="#FFFFFF" />
            <circle cx="92" cy="78" r="10" fill="#FFFFFF" />
          </svg>
        );
      case 'pizza':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <circle cx="60" cy="60" r="54" fill="#FEF2F2" />
            <polygon points="60,24 94,88 26,88" fill="#FDE047" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
            <path d="M24 84 Q60 94 96 84" fill="none" stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
            <circle cx="58" cy="54" r="6" fill="#EF4444" />
            <circle cx="48" cy="72" r="6" fill="#EF4444" />
            <circle cx="70" cy="70" r="6" fill="#EF4444" />
          </svg>
        );
      default:
        return null;
    }
  };

  const art = renderArtwork();
  if (!art) return null;

  return (
    <div
      className={`${className} shrink-0 rounded-xl bg-slate-50 border border-slate-200 p-1 shadow-inner flex items-center justify-center`}
    >
      {art}
    </div>
  );
};
