import React from 'react';
import { MapId } from '../types/game';

interface SceneryProps {
  mapId: MapId | string;
}

const SNOWFLAKES = [
  { left: '6%', delay: '0s', duration: '5.5s', size: 6 },
  { left: '14%', delay: '1.8s', duration: '6.8s', size: 5 },
  { left: '23%', delay: '0.7s', duration: '5.2s', size: 7 },
  { left: '34%', delay: '2.4s', duration: '6.2s', size: 5 },
  { left: '43%', delay: '1.1s', duration: '7.0s', size: 6 },
  { left: '54%', delay: '0.3s', duration: '5.8s', size: 8 },
  { left: '63%', delay: '2.9s', duration: '6.4s', size: 5 },
  { left: '72%', delay: '1.5s', duration: '5.6s', size: 7 },
  { left: '83%', delay: '0.9s', duration: '6.6s', size: 6 },
  { left: '92%', delay: '2.1s', duration: '5.9s', size: 5 },
];

export const AmbientMapParticles: React.FC<SceneryProps> = ({ mapId }) => {
  if (mapId === 'christmas') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-20" aria-hidden="true">
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="absolute -top-3 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)] animate-snow-fall"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>
    );
  }

  if (mapId === 'space') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-20" aria-hidden="true">
        {[
          { left: '12%', top: '18%', delay: '0s' },
          { left: '28%', top: '76%', delay: '0.6s' },
          { left: '49%', top: '14%', delay: '1.1s' },
          { left: '67%', top: '82%', delay: '0.3s' },
          { left: '85%', top: '20%', delay: '0.9s' },
        ].map((st, idx) => (
          <span
            key={idx}
            className="absolute w-1.5 h-1.5 rounded-full bg-sky-200 animate-light-twinkle"
            style={{ left: st.left, top: st.top, animationDelay: st.delay }}
          />
        ))}
      </div>
    );
  }

  if (mapId === 'ocean') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-20" aria-hidden="true">
        {['10%', '26%', '46%', '68%', '88%'].map((left, idx) => (
          <span
            key={idx}
            className="absolute bottom-2 w-2.5 h-2.5 rounded-full border border-white/80 bg-cyan-200/40 animate-float-slow"
            style={{ left, animationDelay: `${idx * 0.4}s` }}
          />
        ))}
      </div>
    );
  }

  return null;
};

/**
 * Crisp original cartoon SVG diorama strip placed along the racing track edges.
 * Rotated 180deg on the top side so top-seated players see upright cottages, trees & snowmen.
 */
export const TrackScenicEdge: React.FC<{ mapId: MapId | string; rotated?: boolean }> = ({
  mapId,
  rotated = false,
}) => {
  const wrapperClass = `w-full h-7 sm:h-9 [@media(max-height:760px)]:h-5 overflow-hidden relative shrink-0 select-none pointer-events-none ${
    rotated ? 'rotate-180' : ''
  }`;

  if (mapId === 'christmas') {
    return (
      <div className={wrapperClass} aria-hidden="true">
        {/* Winter alpine sky backdrop + soft snow ridge */}
        <svg
          viewBox="0 0 1200 72"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id={`xmasSky-${rotated ? 't' : 'b'}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>
          <rect width="1200" height="72" fill={`url(#xmasSky-${rotated ? 't' : 'b'})`} />
          {/* Distant snow hills */}
          <path
            d="M0 72 L0 44 Q130 18 270 42 T560 36 T880 42 T1200 32 L1200 72 Z"
            fill="#E0F2FE"
          />
          <path
            d="M0 72 L0 54 Q180 42 360 54 T740 50 T1040 56 L1200 48 L1200 72 Z"
            fill="#FFFFFF"
          />

          {/* Warm golden string lights across entire span */}
          <path
            d="M0 12 Q100 26 200 12 T400 12 T600 12 T800 12 T1000 12 T1200 12"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2"
          />
          {[35, 95, 165, 235, 305, 365, 435, 505, 565, 635, 705, 765, 835, 905, 965, 1035, 1105, 1165].map(
            (cx, i) => {
              const bulbColors = ['#FDE047', '#F59E0B', '#EF4444', '#22C55E', '#FDE047'];
              const col = bulbColors[i % bulbColors.length];
              return (
                <g key={cx} className="animate-light-twinkle" style={{ animationDelay: `${(i % 5) * 0.3}s` }}>
                  <circle cx={cx} cy={17} r="6" fill={col} opacity="0.28" />
                  <circle cx={cx} cy={17} r="3.4" fill={col} stroke="#78350F" strokeWidth="0.8" />
                </g>
              );
            }
          )}

          {/* Left Christmas Tree Cluster */}
          <g transform="translate(42,10)">
            <rect x="16" y="46" width="8" height="12" fill="#78350F" />
            <polygon points="20,6 4,32 36,32" fill="#15803D" stroke="#064E3B" strokeWidth="1.5" />
            <polygon points="20,18 1,48 39,48" fill="#16A34A" stroke="#064E3B" strokeWidth="1.5" />
            <polygon points="20,1 22,6 27,6 23,9 24,14 20,11 16,14 17,9 13,6 18,6" fill="#FDE047" />
            <circle cx="15" cy="27" r="2.4" fill="#EF4444" />
            <circle cx="25" cy="36" r="2.4" fill="#FDE047" />
            <circle cx="12" cy="42" r="2.4" fill="#38BDF8" />
          </g>

          {/* Snowman */}
          <g transform="translate(122,18)">
            <circle cx="16" cy="38" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
            <circle cx="16" cy="23" r="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
            <rect x="9" y="11" width="14" height="7" rx="1.5" fill="#1E293B" />
            <rect x="6" y="16" width="20" height="3" rx="1.5" fill="#1E293B" />
            <rect x="10" y="29" width="12" height="4" rx="2" fill="#DC2626" />
            <polygon points="16,22 25,24 16,26" fill="#F97316" />
            <circle cx="13.5" cy="21" r="1.2" fill="#0F172A" />
            <circle cx="18.5" cy="21" r="1.2" fill="#0F172A" />
          </g>

          {/* Christmas Village Cottage 1 */}
          <g transform="translate(215,12)">
            <rect x="48" y="4" width="9" height="14" fill="#991B1B" stroke="#0F172A" strokeWidth="1.4" />
            <rect x="10" y="24" width="56" height="34" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.8" />
            <polygon points="2,26 38,4 74,26" fill="#DC2626" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M4 25 Q20 14 38 6 Q56 14 72 25" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            <rect x="18" y="33" width="14" height="13" rx="2" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
            <rect x="44" y="33" width="14" height="13" rx="2" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
            <rect x="33" y="40" width="10" height="18" rx="1.5" fill="#92400E" stroke="#0F172A" strokeWidth="1.4" />
          </g>

          {/* Gift Boxes */}
          <g transform="translate(320,36)">
            <rect x="0" y="6" width="20" height="18" rx="2" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="8" y="6" width="4" height="18" fill="#FDE047" />
            <rect x="0" y="13" width="20" height="4" fill="#FDE047" />
            <rect x="24" y="10" width="16" height="14" rx="2" fill="#16A34A" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="30" y="10" width="4" height="14" fill="#FFFFFF" />
            <rect x="24" y="15" width="16" height="3.5" fill="#FFFFFF" />
          </g>

          {/* Center Village Church / Clockhouse & Pine Trees */}
          <g transform="translate(460,8)">
            <polygon points="0,34 18,8 36,34" fill="#15803D" stroke="#064E3B" strokeWidth="1.5" />
            <polygon points="-2,50 18,22 38,50" fill="#16A34A" stroke="#064E3B" strokeWidth="1.5" />
            <circle cx="18" cy="24" r="2.5" fill="#FDE047" />
            <circle cx="11" cy="40" r="2.5" fill="#EF4444" />
            <circle cx="25" cy="42" r="2.5" fill="#38BDF8" />
          </g>

          <g transform="translate(555,6)">
            <rect x="16" y="24" width="64" height="40" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.8" />
            <polygon points="8,26 48,4 88,26" fill="#B91C1C" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M10 25 Q30 13 48 6 Q66 13 86 25" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
            <rect x="24" y="34" width="14" height="14" rx="2" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
            <rect x="58" y="34" width="14" height="14" rx="2" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
            <circle cx="48" cy="18" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
            <rect x="42" y="42" width="12" height="22" rx="2" fill="#78350F" stroke="#0F172A" strokeWidth="1.4" />
          </g>

          {/* Right Snowman + Gifts + Cottage + Trees */}
          <g transform="translate(705,18)">
            <circle cx="16" cy="38" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
            <circle cx="16" cy="23" r="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
            <rect x="9" y="11" width="14" height="7" rx="1.5" fill="#1E293B" />
            <rect x="6" y="16" width="20" height="3" rx="1.5" fill="#1E293B" />
            <rect x="10" y="29" width="12" height="4" rx="2" fill="#16A34A" />
            <polygon points="16,22 25,24 16,26" fill="#F97316" />
          </g>

          <g transform="translate(795,12)">
            <rect x="10" y="24" width="56" height="34" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
            <polygon points="2,26 38,4 74,26" fill="#16A34A" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M4 25 Q20 14 38 6 Q56 14 72 25" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            <rect x="18" y="33" width="13" height="12" rx="2" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
            <rect x="45" y="33" width="13" height="12" rx="2" fill="#FDE047" stroke="#78350F" strokeWidth="1.5" />
            <rect x="33" y="40" width="10" height="18" rx="1.5" fill="#B91C1C" stroke="#0F172A" strokeWidth="1.4" />
          </g>

          <g transform="translate(920,36)">
            <rect x="0" y="6" width="20" height="18" rx="2" fill="#2563EB" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="8" y="6" width="4" height="18" fill="#FFFFFF" />
            <rect x="0" y="13" width="20" height="4" fill="#FFFFFF" />
            <rect x="24" y="10" width="16" height="14" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="30" y="10" width="4" height="14" fill="#DC2626" />
          </g>

          <g transform="translate(1030,8)">
            <rect x="16" y="48" width="8" height="12" fill="#78350F" />
            <polygon points="20,6 3,34 37,34" fill="#15803D" stroke="#064E3B" strokeWidth="1.5" />
            <polygon points="20,20 0,50 40,50" fill="#16A34A" stroke="#064E3B" strokeWidth="1.5" />
            <polygon points="20,1 22,6 27,6 23,9 24,14 20,11 16,14 17,9 13,6 18,6" fill="#FDE047" />
            <circle cx="15" cy="28" r="2.4" fill="#FDE047" />
            <circle cx="25" cy="40" r="2.4" fill="#EF4444" />
          </g>

          <g transform="translate(1110,14)">
            <polygon points="18,4 4,32 32,32" fill="#15803D" stroke="#064E3B" strokeWidth="1.5" />
            <polygon points="18,16 1,46 35,46" fill="#16A34A" stroke="#064E3B" strokeWidth="1.5" />
            <circle cx="18" cy="26" r="2.4" fill="#38BDF8" />
            <circle cx="12" cy="38" r="2.4" fill="#FDE047" />
          </g>
        </svg>
      </div>
    );
  }

  if (mapId === 'halloween') {
    return (
      <div className={wrapperClass} aria-hidden="true">
        <svg viewBox="0 0 1200 72" preserveAspectRatio="xMidYMax slice" className="w-full h-full block">
          <rect width="1200" height="72" fill="#2E1065" />
          <circle cx="600" cy="30" r="22" fill="#FEF08A" opacity="0.92" />
          <path d="M0 72 L0 48 Q200 30 420 48 T840 44 T1200 48 L1200 72 Z" fill="#4C1D95" />
          {[80, 260, 460, 740, 940, 1120].map((x) => (
            <g key={x} transform={`translate(${x},36)`}>
              <ellipse cx="14" cy="18" rx="13" ry="10" fill="#F97316" stroke="#0F172A" strokeWidth="1.8" />
              <rect x="12" y="4" width="4" height="6" fill="#16A34A" />
              <polygon points="8,16 12,13 13,18" fill="#FEF08A" />
              <polygon points="20,16 16,13 15,18" fill="#FEF08A" />
            </g>
          ))}
          {[170, 360, 840, 1030].map((x) => (
            <g key={x} transform={`translate(${x},16)`}>
              <path d="M0 14 Q10 4 18 14 Q26 4 36 14 Q26 12 18 19 Q10 12 0 14 Z" fill="#0F172A" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (mapId === 'jungle') {
    return (
      <div className={wrapperClass} aria-hidden="true">
        <svg viewBox="0 0 1200 72" preserveAspectRatio="xMidYMax slice" className="w-full h-full block">
          <rect width="1200" height="72" fill="#86EFAC" />
          <path d="M0 72 L0 42 Q180 18 360 40 T720 36 T1080 42 L1200 32 L1200 72 Z" fill="#22C55E" />
          {[60, 240, 440, 660, 880, 1080].map((x) => (
            <g key={x} transform={`translate(${x},10)`}>
              <rect x="14" y="24" width="7" height="36" fill="#92400E" />
              <path d="M18 24 Q-4 12 -10 26 Q6 26 18 24 Z" fill="#15803D" />
              <path d="M18 24 Q40 12 46 26 Q30 26 18 24 Z" fill="#15803D" />
              <path d="M18 24 Q6 2 -2 12 Q10 18 18 24 Z" fill="#16A34A" />
              <path d="M18 24 Q30 2 38 12 Q26 18 18 24 Z" fill="#16A34A" />
            </g>
          ))}
          {[150, 550, 960].map((x) => (
            <circle key={x} cx={x} cy="52" r="5" fill="#F43F5E" stroke="#FFF" strokeWidth="1.5" />
          ))}
        </svg>
      </div>
    );
  }

  if (mapId === 'space') {
    return (
      <div className={wrapperClass} aria-hidden="true">
        <svg viewBox="0 0 1200 72" preserveAspectRatio="xMidYMax slice" className="w-full h-full block">
          <rect width="1200" height="72" fill="#0F172A" />
          <g transform="translate(170,32)">
            <circle cx="0" cy="0" r="16" fill="#38BDF8" />
            <ellipse cx="0" cy="0" rx="28" ry="6" fill="none" stroke="#FDE047" strokeWidth="3" transform="rotate(-14)" />
          </g>
          <circle cx="600" cy="34" r="18" fill="#A855F7" />
          <circle cx="606" cy="28" r="5" fill="#C084FC" />
          <g transform="translate(1010,34)">
            <circle cx="0" cy="0" r="14" fill="#F43F5E" />
            <ellipse cx="0" cy="0" rx="24" ry="5" fill="none" stroke="#38BDF8" strokeWidth="2.5" transform="rotate(12)" />
          </g>
          {[60, 320, 440, 760, 880, 1140].map((x, idx) => (
            <circle key={x} cx={x} cy={idx % 2 === 0 ? 20 : 48} r="2.5" fill="#FDE047" />
          ))}
        </svg>
      </div>
    );
  }

  if (mapId === 'ocean') {
    return (
      <div className={wrapperClass} aria-hidden="true">
        <svg viewBox="0 0 1200 72" preserveAspectRatio="xMidYMax slice" className="w-full h-full block">
          <rect width="1200" height="72" fill="#38BDF8" />
          <path d="M0 72 L0 48 Q120 34 240 48 T480 48 T720 48 T960 48 T1200 48 L1200 72 Z" fill="#FDE68A" />
          {[90, 310, 540, 780, 1020].map((x, i) => (
            <g key={x} transform={`translate(${x},22)`}>
              <path
                d="M12 36 L12 12 M12 24 L2 14 M12 22 L22 14"
                stroke={i % 2 === 0 ? '#FB7185' : '#F97316'}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ))}
          {[200, 420, 680, 910, 1130].map((x) => (
            <g key={x} transform={`translate(${x},24)`}>
              <ellipse cx="14" cy="10" rx="10" ry="6" fill="#FACC15" stroke="#0F172A" strokeWidth="1.2" />
              <polygon points="4,10 -2,5 -2,15" fill="#F97316" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Classic Racing Grand Prix Grandstands & Pennants
  return (
    <div className={wrapperClass} aria-hidden="true">
      <svg viewBox="0 0 1200 72" preserveAspectRatio="xMidYMax slice" className="w-full h-full block">
        <rect width="1200" height="72" fill="#7DD3FC" />
        <path d="M0 72 L0 44 L1200 44 L1200 72 Z" fill="#4ADE80" />
        {[80, 320, 560, 800, 1040].map((x, i) => (
          <g key={x} transform={`translate(${x},16)`}>
            <rect x="0" y="16" width="84" height="24" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <polygon points="0,16 42,2 84,16" fill={i % 2 === 0 ? '#EF4444' : '#2563EB'} stroke="#0F172A" strokeWidth="1.5" />
            <rect x="12" y="22" width="60" height="6" fill="#CBD5E1" />
          </g>
        ))}
      </svg>
    </div>
  );
};
