import React from 'react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { getThemeWorld } from '../constants/themeWorlds';
import { MapId } from '../types/game';
import { CarSprite } from './CarSprite';

const SNOWFLAKES = [
  { left: '5%', delay: '0s', duration: '6.2s', size: 7 },
  { left: '12%', delay: '1.4s', duration: '7.4s', size: 5 },
  { left: '19%', delay: '0.6s', duration: '5.8s', size: 8 },
  { left: '28%', delay: '2.5s', duration: '6.9s', size: 6 },
  { left: '36%', delay: '1.1s', duration: '7.8s', size: 5 },
  { left: '45%', delay: '0.2s', duration: '6.1s', size: 9 },
  { left: '54%', delay: '2.9s', duration: '6.8s', size: 6 },
  { left: '63%', delay: '1.7s', duration: '5.7s', size: 7 },
  { left: '72%', delay: '0.8s', duration: '7.1s', size: 6 },
  { left: '81%', delay: '2.2s', duration: '6.4s', size: 8 },
  { left: '89%', delay: '0.4s', duration: '5.9s', size: 5 },
  { left: '95%', delay: '1.9s', duration: '6.6s', size: 7 },
];

const JUNGLE_LEAVES = [
  { left: '8%', delay: '0s', duration: '8.5s', color: '#4ADE80' },
  { left: '24%', delay: '2.1s', duration: '9.2s', color: '#A3E635' },
  { left: '44%', delay: '0.9s', duration: '7.9s', color: '#22C55E' },
  { left: '66%', delay: '3.2s', duration: '8.8s', color: '#FDE047' },
  { left: '84%', delay: '1.5s', duration: '9.4s', color: '#4ADE80' },
];

const OCEAN_BUBBLES = [
  { left: '8%', delay: '0s', duration: '6.5s', size: 12 },
  { left: '20%', delay: '1.6s', duration: '7.2s', size: 8 },
  { left: '34%', delay: '0.7s', duration: '5.9s', size: 14 },
  { left: '52%', delay: '2.4s', duration: '6.8s', size: 10 },
  { left: '68%', delay: '1.1s', duration: '7.4s', size: 13 },
  { left: '83%', delay: '2.9s', duration: '6.1s', size: 9 },
  { left: '93%', delay: '0.4s', duration: '6.9s', size: 11 },
];

/**
 * Full-screen atmospheric particles tailored per map world (GPU transform/opacity only).
 */
export const WorldAmbientParticles: React.FC<{ mapId: MapId | string }> = ({ mapId }) => {
  const world = getThemeWorld(mapId);

  if (world.id === 'christmas') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4]" aria-hidden="true">
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="absolute -top-4 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)] animate-snow-fall"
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

  if (world.id === 'jungle') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4]" aria-hidden="true">
        {JUNGLE_LEAVES.map((leaf, i) => (
          <span
            key={i}
            className="absolute -top-6 w-4 h-2.5 rounded-full animate-leaf-float shadow-xs"
            style={{
              left: leaf.left,
              backgroundColor: leaf.color,
              borderRadius: '80% 0 80% 0',
              animationDelay: leaf.delay,
              animationDuration: leaf.duration,
            }}
          />
        ))}
      </div>
    );
  }

  if (world.id === 'halloween') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4]" aria-hidden="true">
        {/* Drifting low purple fog bands */}
        <div
          className="absolute bottom-8 -left-16 right-0 h-24 rounded-full blur-2xl bg-purple-400/20 animate-fog-drift"
        />
        <div
          className="absolute bottom-20 left-1/4 w-2/3 h-20 rounded-full blur-2xl bg-orange-400/15 animate-fog-drift"
          style={{ animationDelay: '-4s' }}
        />
        {/* Glowing firefly embers */}
        {[
          { left: '14%', top: '28%', delay: '0s' },
          { left: '34%', top: '62%', delay: '0.7s' },
          { left: '58%', top: '22%', delay: '1.3s' },
          { left: '78%', top: '54%', delay: '0.4s' },
          { left: '90%', top: '34%', delay: '1.1s' },
        ].map((glow, idx) => (
          <span
            key={idx}
            className="absolute w-2.5 h-2.5 rounded-full bg-orange-300 shadow-[0_0_12px_#FB923C] animate-light-twinkle"
            style={{ left: glow.left, top: glow.top, animationDelay: glow.delay }}
          />
        ))}
      </div>
    );
  }

  if (world.id === 'space') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4]" aria-hidden="true">
        {/* Shooting meteors */}
        {[
          { top: '8%', delay: '0s', duration: '4.6s' },
          { top: '26%', delay: '2.2s', duration: '5.4s' },
          { top: '48%', delay: '1.1s', duration: '6.2s' },
        ].map((m, idx) => (
          <span
            key={idx}
            className="absolute left-0 h-1 w-28 rounded-full bg-gradient-to-r from-transparent via-sky-300 to-white animate-meteor-shoot"
            style={{ top: m.top, animationDelay: m.delay, animationDuration: m.duration }}
          />
        ))}
        {/* Twinkling stars */}
        {[
          { left: '9%', top: '16%', delay: '0s' },
          { left: '24%', top: '38%', delay: '0.6s' },
          { left: '46%', top: '12%', delay: '1.2s' },
          { left: '68%', top: '28%', delay: '0.3s' },
          { left: '84%', top: '18%', delay: '0.9s' },
          { left: '91%', top: '66%', delay: '1.5s' },
        ].map((st, idx) => (
          <span
            key={idx}
            className="absolute w-2 h-2 rounded-full bg-yellow-200 shadow-[0_0_8px_#BAE6FD] animate-light-twinkle"
            style={{ left: st.left, top: st.top, animationDelay: st.delay }}
          />
        ))}
      </div>
    );
  }

  if (world.id === 'ocean') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4]" aria-hidden="true">
        {OCEAN_BUBBLES.map((b, idx) => (
          <span
            key={idx}
            className="absolute bottom-6 rounded-full border-2 border-white/75 bg-cyan-200/30 animate-bubble-rise"
            style={{
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDelay: b.delay,
              animationDuration: b.duration,
            }}
          />
        ))}
      </div>
    );
  }

  // Classic Racing: Speed streaks & stadium confetti sparkles
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4] opacity-35" aria-hidden="true">
      <div
        className="absolute top-[16%] left-0 h-1.5 w-44 rounded-full bg-white/80 animate-speed-streak"
        style={{ animationDuration: '4.1s', animationDelay: '0s' }}
      />
      <div
        className="absolute top-[40%] left-0 h-1 w-56 rounded-full bg-yellow-300/85 animate-speed-streak"
        style={{ animationDuration: '5.3s', animationDelay: '1.2s' }}
      />
      <div
        className="absolute top-[68%] left-0 h-1.5 w-40 rounded-full bg-sky-200/75 animate-speed-streak"
        style={{ animationDuration: '4.7s', animationDelay: '2.1s' }}
      />
    </div>
  );
};

/**
 * Rich multi-element vector world panorama layer tailored per map (used for full-screen horizon & spotlight dioramas).
 */
export const WorldEnvironmentArt: React.FC<{
  mapId: MapId | string;
  compact?: boolean;
  className?: string;
}> = ({ mapId, compact = false, className = '' }) => {
  const world = getThemeWorld(mapId);

  if (world.id === 'christmas') {
    return (
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-full block select-none pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="worldXmasGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <rect width="1200" height="220" fill="url(#worldXmasGlow)" />
        {/* Warm moon */}
        <circle cx="980" cy="48" r="28" fill="#FEF9C3" opacity="0.92" />
        {/* Alpine snow peaks */}
        <path d="M0 220 L0 125 L160 55 L320 128 L510 46 L700 132 L890 62 L1060 120 L1200 72 L1200 220 Z" fill="#1E3A8A" opacity="0.55" />
        <path d="M0 220 L0 155 Q180 112 360 152 T760 144 T1200 148 L1200 220 Z" fill="#E0F2FE" opacity="0.92" />
        <path d="M0 220 L0 182 Q240 162 490 184 T950 174 L1200 182 L1200 220 Z" fill="#FFFFFF" />

        {/* String of warm festive bulbs */}
        <path
          d="M0 22 Q120 44 240 22 T480 22 T720 22 T960 22 T1200 22"
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.5"
        />
        {[60, 140, 220, 300, 380, 460, 540, 620, 700, 780, 860, 940, 1020, 1100, 1170].map((cx, idx) => {
          const colors = ['#FDE047', '#EF4444', '#22C55E', '#38BDF8'];
          const col = colors[idx % colors.length];
          return (
            <g key={cx} className="animate-light-twinkle" style={{ animationDelay: `${(idx % 4) * 0.3}s` }}>
              <circle cx={cx} cy={31} r="8" fill={col} opacity="0.3" />
              <circle cx={cx} cy={31} r="4.5" fill={col} stroke="#0F172A" strokeWidth="1" />
            </g>
          );
        })}

        {/* Cozy Christmas cottages with snow roofs */}
        <g transform="translate(150,96)">
          <rect x="64" y="6" width="12" height="22" fill="#991B1B" stroke="#0F172A" strokeWidth="2" />
          <rect x="8" y="34" width="78" height="54" rx="4" fill="#FEF3C7" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="-2,36 47,4 96,36" fill="#DC2626" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M2 35 Q25 20 47 8 Q69 20 92 35" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          <rect x="18" y="46" width="18" height="18" rx="3" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
          <rect x="58" y="46" width="18" height="18" rx="3" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
          <rect x="40" y="56" width="14" height="32" rx="2" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
        </g>

        <g transform="translate(860,94)">
          <rect x="10" y="34" width="84" height="56" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="0,36 52,2 104,36" fill="#15803D" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M4 35 Q28 19 52 6 Q76 19 100 35" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          <rect x="20" y="48" width="18" height="18" rx="3" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
          <rect x="66" y="48" width="18" height="18" rx="3" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
          <rect x="44" y="56" width="16" height="34" rx="2" fill="#B91C1C" stroke="#0F172A" strokeWidth="2" />
        </g>

        {/* Decorated Christmas Trees */}
        {[58, 285, 765, 1085].map((x, idx) => (
          <g key={x} transform={`translate(${x},${idx % 2 === 0 ? 84 : 94})`}>
            <rect x="22" y="76" width="12" height="22" fill="#78350F" />
            <polygon points="28,12 6,48 50,48" fill="#15803D" stroke="#064E3B" strokeWidth="2" />
            <polygon points="28,30 0,78 56,78" fill="#16A34A" stroke="#064E3B" strokeWidth="2" />
            <polygon points="28,2 31,10 39,10 33,15 35,22 28,17 21,22 23,15 17,10 25,10" fill="#FDE047" />
            <circle cx="20" cy="40" r="3.5" fill="#EF4444" />
            <circle cx="36" cy="54" r="3.5" fill="#FDE047" />
            <circle cx="17" cy="64" r="3.5" fill="#38BDF8" />
          </g>
        ))}

        {/* Cheerful Snowman & Gift Boxes + Candy Canes */}
        <g transform="translate(385,116)">
          <circle cx="22" cy="54" r="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <circle cx="22" cy="30" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <rect x="11" y="10" width="22" height="11" rx="2" fill="#1E293B" />
          <rect x="7" y="19" width="30" height="4" rx="2" fill="#1E293B" />
          <rect x="12" y="40" width="20" height="6" rx="2" fill="#DC2626" />
          <polygon points="22,29 36,32 22,35" fill="#F97316" />
          <circle cx="18" cy="27" r="1.8" fill="#0F172A" />
          <circle cx="26" cy="27" r="1.8" fill="#0F172A" />
        </g>

        {!compact && (
          <g transform="translate(520,126)">
            {/* Reindeer silhouette */}
            <ellipse cx="40" cy="42" rx="22" ry="12" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
            <rect x="52" y="18" width="12" height="22" rx="5" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
            <circle cx="62" cy="18" r="9" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
            <circle cx="71" cy="19" r="3.8" fill="#EF4444" stroke="#0F172A" strokeWidth="1.2" />
            <path d="M56 10 L50 0 M56 10 L62 1 M53 5 L47 6" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="25" y1="50" x2="23" y2="66" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <line x1="52" y1="50" x2="54" y2="66" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        <g transform="translate(655,148)">
          <rect x="0" y="8" width="26" height="24" rx="3" fill="#DC2626" stroke="#0F172A" strokeWidth="2" />
          <rect x="10" y="8" width="6" height="24" fill="#FDE047" />
          <rect x="0" y="17" width="26" height="6" fill="#FDE047" />
          <rect x="32" y="14" width="22" height="18" rx="3" fill="#16A34A" stroke="#0F172A" strokeWidth="2" />
          <rect x="40" y="14" width="6" height="18" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  if (world.id === 'jungle') {
    return (
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-full block select-none pointer-events-none ${className}`}
        aria-hidden="true"
      >
        {/* Distant emerald hills & waterfall cliff */}
        <path d="M0 220 L0 110 Q180 50 380 110 T760 95 L1200 108 L1200 220 Z" fill="#14532D" opacity="0.7" />
        {/* Animated cascading waterfall */}
        <g transform="translate(520,52)">
          <path d="M0 168 L18 10 L132 10 L150 168 Z" fill="#15803D" />
          <rect x="40" y="14" width="70" height="152" rx="8" fill="#38BDF8" opacity="0.88" />
          <rect x="52" y="18" width="12" height="140" rx="6" fill="#BAE6FD" opacity="0.75" className="animate-pulse" />
          <rect x="82" y="18" width="14" height="140" rx="6" fill="#E0F2FE" opacity="0.8" />
          <ellipse cx="75" cy="160" rx="56" ry="12" fill="#E0F2FE" opacity="0.9" />
        </g>

        {/* Rainforest canopy & hanging vines */}
        <path d="M0 0 L1200 0 L1200 26 Q1050 48 900 24 T600 28 T300 22 T0 28 Z" fill="#166534" />
        {[120, 290, 470, 740, 920, 1090].map((vx, i) => (
          <path
            key={vx}
            d={`M${vx} 12 Q${vx + (i % 2 === 0 ? 14 : -14)} 52 ${vx + 4} 92`}
            fill="none"
            stroke="#4ADE80"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}

        {/* Giant Jungle Palm Trees */}
        {[70, 250, 820, 1050].map((x) => (
          <g key={x} transform={`translate(${x},48)`}>
            <path d="M24 166 Q30 105 22 48 L36 48 Q44 105 38 166 Z" fill="#78350F" stroke="#451A03" strokeWidth="2" />
            <path d="M28 52 Q-18 32 -28 60 Q4 58 28 52 Z" fill="#16A34A" stroke="#064E3B" strokeWidth="2" />
            <path d="M28 52 Q74 32 84 60 Q52 58 28 52 Z" fill="#16A34A" stroke="#064E3B" strokeWidth="2" />
            <path d="M28 52 Q-4 14 -20 34 Q8 42 28 52 Z" fill="#22C55E" stroke="#064E3B" strokeWidth="2" />
            <path d="M28 52 Q60 14 76 34 Q48 42 28 52 Z" fill="#22C55E" stroke="#064E3B" strokeWidth="2" />
          </g>
        ))}

        {/* Colorful Jungle Toucan & Flowers */}
        <g transform="translate(365,118)" className="animate-float-slow">
          <ellipse cx="18" cy="24" rx="12" ry="15" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="18" cy="14" r="8" fill="#FEF08A" />
          <path d="M24 10 Q44 8 44 18 L24 18 Z" fill="#F97316" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="20" cy="13" r="2" fill="#0F172A" />
        </g>

        {/* Wooden Suspension Bridge Railings */}
        <path d="M0 198 L1200 198" stroke="#92400E" strokeWidth="14" />
        {[40, 140, 240, 340, 440, 540, 640, 740, 840, 940, 1040, 1140].map((px) => (
          <rect key={px} x={px} y="168" width="12" height="44" rx="3" fill="#B45309" stroke="#451A03" strokeWidth="2" />
        ))}
        <path d="M0 174 Q300 184 600 174 T1200 174" fill="none" stroke="#FDE68A" strokeWidth="3.5" />
      </svg>
    );
  }

  if (world.id === 'halloween') {
    return (
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-full block select-none pointer-events-none ${className}`}
        aria-hidden="true"
      >
        {/* Glowing Full Moon */}
        <circle cx="600" cy="64" r="46" fill="#FEF08A" opacity="0.92" />
        <circle cx="600" cy="64" r="62" fill="#FEF08A" opacity="0.18" />

        {/* Purple hills */}
        <path d="M0 220 L0 142 Q220 96 430 142 T860 128 L1200 140 L1200 220 Z" fill="#3B0764" opacity="0.85" />
        <path d="M0 220 L0 170 Q280 145 580 172 T1200 168 L1200 220 Z" fill="#1E1B4B" />

        {/* Friendly Haunted Castle */}
        <g transform="translate(475,54)">
          <rect x="28" y="48" width="194" height="96" fill="#312E81" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="10" y="24" width="44" height="120" fill="#4338CA" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="4,24 32,-6 60,24" fill="#1E1B4B" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="196" y="24" width="44" height="120" fill="#4338CA" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="190,24 218,-6 246,24" fill="#1E1B4B" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="96" y="14" width="58" height="130" fill="#3730A3" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="88,14 125,-18 162,14" fill="#1E1B4B" stroke="#0F172A" strokeWidth="2.5" />
          {/* Warm glowing castle windows */}
          <rect x="24" y="46" width="16" height="24" rx="8" fill="#FDE047" />
          <rect x="210" y="46" width="16" height="24" rx="8" fill="#FDE047" />
          <rect x="115" y="44" width="20" height="28" rx="10" fill="#FB923C" />
          <path d="M105 144 L105 106 A20 20 0 0 1 145 106 L145 144 Z" fill="#0F172A" />
        </g>

        {/* Cartoon Friendly Ghosts */}
        {[245, 920].map((gx, idx) => (
          <g key={gx} transform={`translate(${gx},84)`} className="animate-float-slow" style={{ animationDelay: `${idx * 0.9}s` }}>
            <path
              d="M16 44 L16 20 A16 16 0 0 1 48 20 L48 44 Q42 38 36 44 Q30 38 24 44 Z"
              fill="#FFFFFF"
              opacity="0.92"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <circle cx="27" cy="21" r="2.6" fill="#0F172A" />
            <circle cx="37" cy="21" r="2.6" fill="#0F172A" />
            <ellipse cx="32" cy="28" rx="3.2" ry="2.2" fill="#F97316" />
          </g>
        ))}

        {/* Gliding Bats */}
        {[175, 360, 795, 1025].map((bx, i) => (
          <g key={bx} transform={`translate(${bx},${i % 2 === 0 ? 44 : 74})`} className="animate-bat-glide" style={{ animationDelay: `${i * 0.6}s` }}>
            <path d="M0 16 Q14 2 24 16 Q34 2 48 16 Q34 14 24 24 Q14 14 0 16 Z" fill="#0F172A" />
            <circle cx="21" cy="15" r="1.4" fill="#FDE047" />
            <circle cx="27" cy="15" r="1.4" fill="#FDE047" />
          </g>
        ))}

        {/* Glowing Jack-o'-lantern Pumpkins */}
        {[85, 325, 835, 1095].map((px) => (
          <g key={px} transform={`translate(${px},154)`}>
            <ellipse cx="24" cy="26" rx="22" ry="17" fill="#F97316" stroke="#0F172A" strokeWidth="2.5" />
            <rect x="20" y="4" width="8" height="9" rx="2" fill="#16A34A" stroke="#0F172A" strokeWidth="1.6" />
            <polygon points="13,22 19,16 21,24" fill="#FEF08A" />
            <polygon points="35,22 29,16 27,24" fill="#FEF08A" />
            <path d="M13 31 Q24 38 35 31" fill="none" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    );
  }

  if (world.id === 'space') {
    return (
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-full block select-none pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nebulaGlow" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="220" fill="url(#nebulaGlow)" />

        {/* Ringed Planet Left */}
        <g transform="translate(180,82)">
          <circle cx="0" cy="0" r="34" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M-24 -12 Q0 -2 24 -12" fill="none" stroke="#BAE6FD" strokeWidth="4" opacity="0.7" />
          <ellipse cx="0" cy="0" rx="64" ry="14" fill="none" stroke="#FDE047" strokeWidth="5.5" transform="rotate(-14)" />
        </g>

        {/* Cratered Purple Planet Right */}
        <g transform="translate(990,74)">
          <circle cx="0" cy="0" r="38" fill="#8B5CF6" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="-12" cy="-10" r="8" fill="#7C3AED" />
          <circle cx="15" cy="8" r="6" fill="#A78BFA" />
          <ellipse cx="0" cy="0" rx="58" ry="12" fill="none" stroke="#EC4899" strokeWidth="4" transform="rotate(14)" />
        </g>

        {/* Futuristic Space Station Horizon */}
        <g transform="translate(500,88)" className="animate-float-slow">
          <rect x="20" y="34" width="160" height="16" rx="8" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
          <rect x="78" y="14" width="44" height="44" rx="10" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="100" cy="36" r="10" fill="#FEF08A" />
          <rect x="0" y="20" width="28" height="44" rx="3" fill="#2563EB" stroke="#0F172A" strokeWidth="2" />
          <rect x="172" y="20" width="28" height="44" rx="3" fill="#2563EB" stroke="#0F172A" strokeWidth="2" />
        </g>

        {/* Moon Surface Terrain */}
        <path d="M0 220 L0 176 Q200 148 420 178 T840 168 L1200 178 L1200 220 Z" fill="#1E1B4B" opacity="0.9" />
      </svg>
    );
  }

  if (world.id === 'ocean') {
    return (
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-full block select-none pointer-events-none ${className}`}
        aria-hidden="true"
      >
        {/* Sunny Tropical Island on Horizon */}
        <g transform="translate(150,74)">
          <path d="M0 98 Q85 48 175 98 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <path d="M90 66 Q96 36 86 12" fill="none" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
          <path d="M86 14 Q52 4 44 24 Q68 24 86 14 Z" fill="#16A34A" />
          <path d="M86 14 Q120 4 128 24 Q104 24 86 14 Z" fill="#22C55E" />
        </g>

        {/* Distant Island Right */}
        <g transform="translate(910,84)">
          <path d="M0 86 Q75 44 150 86 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <path d="M72 54 Q76 28 68 8" fill="none" stroke="#92400E" strokeWidth="7" strokeLinecap="round" />
          <path d="M68 10 Q40 2 34 20 Q54 20 68 10 Z" fill="#16A34A" />
          <path d="M68 10 Q96 2 102 20 Q82 20 68 10 Z" fill="#22C55E" />
        </g>

        {/* Rolling Ocean Waves */}
        <g className="animate-wave-roll">
          <path d="M-40 220 L-40 160 Q80 135 200 160 T440 160 T680 160 T920 160 T1160 160 L1240 160 L1240 220 Z" fill="#0284C7" opacity="0.88" />
          <path d="M-40 220 L-40 182 Q90 164 220 182 T480 182 T740 182 T1000 182 L1240 182 L1240 220 Z" fill="#0369A1" />
        </g>

        {/* Coral Reefs */}
        {[85, 340, 620, 860, 1110].map((cx, idx) => (
          <g key={cx} transform={`translate(${cx},146)`}>
            <path
              d="M18 68 L18 20 M18 42 L2 24 M18 38 L34 22"
              stroke={idx % 2 === 0 ? '#FB7185' : '#F97316'}
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))}

        {/* Swimming Tropical Fish & Sea Turtle */}
        <g transform="translate(0,118)">
          <g className="animate-fish-swim" style={{ animationDuration: '16s' }}>
            <ellipse cx="22" cy="14" rx="16" ry="10" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
            <polygon points="8,14 -6,5 -6,23" fill="#F97316" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="29" cy="12" r="2.2" fill="#0F172A" />
          </g>
        </g>

        <g transform="translate(500,96)" className="animate-float-slow">
          {/* Friendly Sea Turtle */}
          <ellipse cx="28" cy="24" rx="20" ry="13" fill="#16A34A" stroke="#0F172A" strokeWidth="2" />
          <circle cx="50" cy="22" r="7" fill="#4ADE80" stroke="#0F172A" strokeWidth="2" />
          <circle cx="52" cy="20" r="1.8" fill="#0F172A" />
          <ellipse cx="22" cy="36" rx="7" ry="4" fill="#4ADE80" stroke="#0F172A" strokeWidth="1.5" />
        </g>
      </svg>
    );
  }

  // CLASSIC RACING: Cartoon Grand Prix Stadium, Grandstands, Spectators & Starting Gantry
  return (
    <svg
      viewBox="0 0 1200 220"
      preserveAspectRatio="xMidYMax slice"
      className={`w-full h-full block select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Stadium Floodlight Towers */}
      {[120, 1080].map((lx) => (
        <g key={lx} transform={`translate(${lx},24)`}>
          <rect x="-4" y="28" width="8" height="128" fill="#94A3B8" stroke="#0F172A" strokeWidth="2" />
          <rect x="-28" y="0" width="56" height="28" rx="6" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="-14" cy="14" r="5" fill="#FEF08A" className="animate-light-twinkle" />
          <circle cx="0" cy="14" r="5" fill="#FEF08A" className="animate-light-twinkle" style={{ animationDelay: '0.4s' }} />
          <circle cx="14" cy="14" r="5" fill="#FEF08A" className="animate-light-twinkle" style={{ animationDelay: '0.8s' }} />
        </g>
      ))}

      {/* Grandstands with Cheering Spectators */}
      {[190, 790].map((gx, gIdx) => (
        <g key={gx} transform={`translate(${gx},90)`}>
          <rect x="0" y="26" width="220" height="86" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="-10,26 110,0 230,26" fill={gIdx === 0 ? '#EF4444' : '#2563EB'} stroke="#0F172A" strokeWidth="2.5" />
          {/* Spectator Dots */}
          {[24, 52, 80, 108, 136, 164, 192].map((sx, sIdx) => (
            <g key={sx}>
              <circle
                cx={sx}
                cy="48"
                r="7"
                fill={['#FDE047', '#38BDF8', '#FB7185', '#4ADE80', '#FFFFFF'][sIdx % 5]}
              />
              <circle
                cx={sx + 10}
                cy="70"
                r="7"
                fill={['#FFFFFF', '#FDE047', '#FB7185', '#38BDF8', '#4ADE80'][(sIdx + 2) % 5]}
              />
            </g>
          ))}
        </g>
      ))}

      {/* Starting Lights Gantry Center */}
      <g transform="translate(475,56)">
        <rect x="0" y="40" width="14" height="106" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
        <rect x="236" y="40" width="14" height="106" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
        <rect x="-8" y="24" width="266" height="32" rx="6" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
        {[40, 82, 125, 168, 210].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy="40"
            r="8"
            fill={i < 3 ? '#EF4444' : '#22C55E'}
            className="animate-light-twinkle"
            style={{ animationDelay: `${i * 0.25}s` }}
          />
        ))}
      </g>

      {/* Lush Stadium Grass Berm */}
      <path d="M0 220 L0 184 L1200 184 L1200 220 Z" fill="#16A34A" />
    </svg>
  );
};

interface WorldShowcaseStageProps {
  mapId: MapId | string;
  heightClass?: string;
  showTrackLabel?: boolean;
  className?: string;
}

/**
 * Interactive multi-layered animated world diorama showcasing background artwork,
 * horizon landmarks, custom world track surface, and unique cruising vehicles.
 */
export const WorldShowcaseStage: React.FC<WorldShowcaseStageProps> = ({
  mapId,
  heightClass = 'h-48 sm:h-56',
  showTrackLabel = false,
  className = '',
}) => {
  const world = getThemeWorld(mapId);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border-4 shadow-2xl select-none ${heightClass} ${className}`}
      style={{ borderColor: world.cardBorder }}
    >
      {/* Layer 1: Bespoke High-Res Environment Artwork */}
      <img
        src={world.backgroundImage}
        alt={world.label}
        className="absolute inset-0 w-full h-full object-cover animate-world-drift"
        referrerPolicy="no-referrer"
      />
      <div
        className="absolute inset-0"
        style={{ background: world.overlayGradient }}
      />

      {/* Layer 2: World Vector Panorama Horizon */}
      <div className="absolute inset-x-0 top-0 bottom-16 overflow-hidden">
        <WorldEnvironmentArt mapId={world.id} compact />
      </div>

      {/* Layer 3: Theme Particles */}
      <WorldAmbientParticles mapId={world.id} />

      {/* Layer 4: Foreground World Track + Animated Map Vehicles */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 sm:h-22 border-t-4 overflow-hidden"
        style={{
          background: world.trackSurfaceCss,
          borderColor: world.ribbonColorA,
        }}
      >
        {/* Top Curb / Edge Strip */}
        <div
          className="h-2 w-full"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${world.ribbonColorA} 0px, ${world.ribbonColorA} 18px, ${world.ribbonColorB} 18px, ${world.ribbonColorB} 36px)`,
          }}
        />
        {/* Dashed Lane Line */}
        <div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed"
          style={{ borderColor: world.trackDividerColor }}
        />
        {/* Finish Line Checkered Gate */}
        <div className="absolute right-4 inset-y-0 w-3.5 checkered-strip opacity-95" />

        {/* Cruising Map-Themed Vehicles */}
        <div
          className="absolute top-2.5 left-0 animate-car-cruise"
          style={{ animationDuration: '4.4s', animationDelay: '0s' }}
        >
          <CarSprite
            styleId={world.showcaseVehicles[0]}
            colorHex={PLAYER_COLORS[0].hex}
            darkHex={PLAYER_COLORS[0].darkHex}
            lightHex={PLAYER_COLORS[0].lightHex}
            mapId={world.id}
            isMoving
            isNitro
            className="w-20 h-11 sm:w-22 sm:h-12"
          />
        </div>
        <div
          className="absolute bottom-2 left-0 animate-car-cruise"
          style={{ animationDuration: '5.5s', animationDelay: '-2.1s' }}
        >
          <CarSprite
            styleId={world.showcaseVehicles[1]}
            colorHex={PLAYER_COLORS[1].hex}
            darkHex={PLAYER_COLORS[1].darkHex}
            lightHex={PLAYER_COLORS[1].lightHex}
            mapId={world.id}
            isMoving
            className="w-18 h-10 sm:w-20 sm:h-11"
          />
        </div>
      </div>

      {/* Optional Track Badge Overlay */}
      {showTrackLabel && (
        <div className="absolute top-3 left-3 z-20 rounded-xl bg-slate-950/75 border border-white/25 px-3 py-1.5 backdrop-blur-xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-yellow-300">
            {world.worldSubtitle}
          </div>
          <div className="text-sm sm:text-base font-black text-white leading-tight">
            {world.label}
          </div>
        </div>
      )}
    </div>
  );
};
