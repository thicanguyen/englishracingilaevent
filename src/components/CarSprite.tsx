import React from 'react';
import { CarStyleId, MapId } from '../types/game';

interface CarSpriteProps {
  styleId: CarStyleId;
  colorHex: string;
  darkHex: string;
  lightHex: string;
  mapId?: MapId | string;
  isMoving?: boolean;
  isNitro?: boolean;
  className?: string;
}

export const CarSprite: React.FC<CarSpriteProps> = ({
  styleId,
  colorHex,
  darkHex,
  lightHex,
  mapId = 'classic',
  isMoving = false,
  isNitro = false,
  className = 'w-16 h-10',
}) => {
  const isChristmas = mapId === 'christmas';

  const renderParticleTrail = () => {
    if (!isMoving && !isNitro) return null;

    if (isChristmas) {
      return (
        <div className="absolute -left-7 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
          {/* Snow puffs */}
          <span className="w-3 h-3 rounded-full bg-white/95 border border-sky-200 animate-trail-puff shadow-xs" />
          <span className="w-2.5 h-2.5 rounded-full bg-sky-100/90 animate-trail-puff-alt -ml-1.5" />
          {isNitro && (
            <svg viewBox="0 0 46 28" className="w-9 h-6 -ml-1 animate-pulse">
              <path d="M44 14 L10 3 L18 11 L2 14 L18 17 L10 25 Z" fill="#38BDF8" />
              <path d="M44 14 L18 7 L24 13 L12 14 L24 15 L18 21 Z" fill="#FDE047" />
              <path d="M44 14 L28 10 L30 14 L28 18 Z" fill="#FFFFFF" />
              <circle cx="8" cy="7" r="2" fill="#FFFFFF" />
              <circle cx="6" cy="21" r="2.2" fill="#FDE047" />
            </svg>
          )}
        </div>
      );
    }

    if (mapId === 'ocean') {
      return (
        <div className="absolute -left-6 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-100/90 border border-cyan-300 animate-trail-puff" />
          <span className="w-2 h-2 rounded-full bg-white/85 border border-sky-300 animate-trail-puff-alt -ml-1" />
          {isNitro && (
            <svg viewBox="0 0 42 26" className="w-8 h-6 -ml-1 animate-pulse">
              <path d="M40 13 L8 4 L16 11 L2 13 L16 15 L8 22 Z" fill="#22D3EE" />
              <path d="M40 13 L18 8 L22 13 L18 18 Z" fill="#FFFFFF" />
            </svg>
          )}
        </div>
      );
    }

    return (
      <div className="absolute -left-6 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
        <span
          className="w-2.5 h-2.5 rounded-full animate-trail-puff"
          style={{
            backgroundColor:
              mapId === 'halloween'
                ? '#F97316'
                : mapId === 'space'
                ? '#38BDF8'
                : mapId === 'jungle'
                ? '#86EFAC'
                : '#F1F5F9',
          }}
        />
        <span
          className="w-2 h-2 rounded-full animate-trail-puff-alt -ml-1"
          style={{
            backgroundColor:
              mapId === 'halloween'
                ? '#A855F7'
                : mapId === 'space'
                ? '#F472B6'
                : mapId === 'jungle'
                ? '#FDE047'
                : '#CBD5E1',
          }}
        />
        {isNitro && (
          <svg viewBox="0 0 42 26" className="w-8 h-6 -ml-1 animate-pulse">
            <path
              d="M40 13 L8 3 L16 11 L2 13 L16 15 L8 23 Z"
              fill={mapId === 'space' ? '#38BDF8' : mapId === 'halloween' ? '#A855F7' : '#FB923C'}
            />
            <path d="M40 13 L16 7 L22 13 L16 19 Z" fill="#FDE047" />
            <path d="M40 13 L26 10 L28 13 L26 16 Z" fill="#FFFFFF" />
          </svg>
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative inline-flex items-center select-none ${
        isMoving ? 'animate-car-launch' : ''
      } ${className}`}
    >
      {renderParticleTrail()}

      <svg
        viewBox="0 0 118 64"
        className="w-full h-full overflow-visible"
        style={{ filter: 'drop-shadow(0 3px 3px rgba(15,23,42,0.38))' }}
      >
        {/* Ground shadow */}
        <ellipse cx="57" cy="56" rx="45" ry="5" fill="rgba(15,23,42,0.28)" />

        {/* CAR BODY BY STYLE */}
        {styleId === 'kart' && (
          <g>
            <path
              d="M12 22 L22 22 L20 34 L10 34 Z"
              fill={darkHex}
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <rect
              x="6"
              y="18"
              width="16"
              height="5"
              rx="2"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <path
              d="M16 34 Q20 23 41 23 L67 25 Q94 27 101 37 Q103 45 92 46 L18 46 Q12 46 16 34 Z"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M39 26 L84 30 L80 36 L35 33 Z" fill={lightHex} opacity="0.9" />
            {/* Driver helmet */}
            <circle cx="53" cy="21" r="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
            <path d="M53 11 A10 10 0 0 1 63 21 L54 21 Z" fill="#0F172A" />
            <path d="M45 17 L61 17" stroke={colorHex} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {styleId === 'formula' && (
          <g>
            <path
              d="M10 16 L22 16 L22 38 L12 38 Z"
              fill={darkHex}
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M16 36 L32 24 L70 25 L105 38 Q107 44 96 45 L16 45 Z"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M92 40 L108 40 L106 46 L90 46 Z"
              fill={lightHex}
              stroke="#0F172A"
              strokeWidth="2.2"
            />
            <ellipse cx="53" cy="26" rx="11" ry="5" fill="#1E293B" />
            <circle cx="54" cy="22" r="8" fill={lightHex} stroke="#0F172A" strokeWidth="2.5" />
            <rect x="54" y="18" width="8" height="4" rx="1.5" fill="#0F172A" />
          </g>
        )}

        {styleId === 'monster' && (
          <g>
            <path
              d="M14 29 L20 13 L63 13 L75 23 L98 25 L100 39 L14 39 Z"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M27 16 L59 16 L68 24 L27 24 Z"
              fill="#E0F2FE"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M36 29 L47 29 L43 33 L53 33 L39 39 L43 34 L33 34 Z" fill="#FDE047" />
            <path
              d="M98 29 L105 29 L105 39 L98 39"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {styleId === 'rocket' && (
          <g>
            <path
              d="M18 24 L32 11 L40 25 Z"
              fill={darkHex}
              stroke="#0F172A"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M14 36 Q14 23 44 22 L82 24 Q105 29 106 36 Q105 43 82 45 L18 45 Q12 45 14 36 Z"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M47 22 Q59 10 73 23 Z" fill="#BAE6FD" stroke="#0F172A" strokeWidth="2.4" />
            <path
              d="M86 25 Q105 29 106 36 Q105 42 86 44 Z"
              fill="#FDE047"
              stroke="#0F172A"
              strokeWidth="2.4"
            />
          </g>
        )}

        {styleId === 'dino' && (
          <g>
            <path
              d="M22 25 L27 13 L34 24 L41 12 L47 24 L54 14 L59 25 Z"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M14 36 Q18 24 44 24 L77 25 Q100 27 102 37 Q102 45 89 45 L18 45 Z"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="81" cy="31" r="4.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <circle cx="82.5" cy="31" r="2" fill="#0F172A" />
            <path
              d="M87 40 L90 44 L93 40 L96 44 L99 40"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.5"
            />
          </g>
        )}

        {styleId === 'cyber' && (
          <g>
            <path
              d="M10 40 L24 20 L59 18 L104 34 L100 44 L14 44 Z"
              fill={colorHex}
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M36 21 L63 20 L80 31 L38 31 Z"
              fill="#38BDF8"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M18 37 L96 38" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* MAP-CUSTOMIZED VEHICLE TRANSFORMATIONS & ACCESSORIES */}
        {isChristmas && (
          <g>
            {/* Golden Santa Sleigh curved runners underneath */}
            <path
              d="M14 52 L98 52 Q112 52 114 40"
              fill="none"
              stroke="#FACC15"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <line x1="34" y1="45" x2="34" y2="52" stroke="#FACC15" strokeWidth="3" />
            <line x1="78" y1="45" x2="78" y2="52" stroke="#FACC15" strokeWidth="3" />
            {/* Golden sleigh headlamp + warm glow */}
            <circle cx="101" cy="37" r="3.4" fill="#FDE047" stroke="#0F172A" strokeWidth="1.5" />
            <path d="M104 34 L117 30 L117 44 L104 40 Z" fill="#FEF08A" opacity="0.45" />
            {/* Festive Santa Hat perched on cockpit */}
            <path
              d="M42 13 Q52 1 65 8 L58 14 Z"
              fill="#DC2626"
              stroke="#0F172A"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect
              x="41"
              y="11"
              width="19"
              height="4.5"
              rx="2.2"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.4"
            />
            <circle cx="66" cy="8" r="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
            {/* Holly leaves & berries on car side */}
            <ellipse cx="69" cy="35" rx="4.5" ry="2.2" transform="rotate(-20 69 35)" fill="#16A34A" stroke="#0F172A" strokeWidth="1" />
            <ellipse cx="75" cy="35" rx="4.5" ry="2.2" transform="rotate(20 75 35)" fill="#16A34A" stroke="#0F172A" strokeWidth="1" />
            <circle cx="72" cy="36" r="2.2" fill="#DC2626" stroke="#FFFFFF" strokeWidth="0.8" />
          </g>
        )}

        {mapId === 'halloween' && (
          <g>
            {/* Friendly Spooky Bat Wing Rear Spoiler */}
            <path
              d="M8 28 Q2 12 18 16 Q22 22 20 30 Z"
              fill="#1E1B4B"
              stroke="#F97316"
              strokeWidth="1.4"
            />
            {/* Witch Hat */}
            <path d="M44 13 L53 1 L61 13 Z" fill="#581C87" stroke="#0F172A" strokeWidth="1.5" />
            <ellipse cx="52.5" cy="13" rx="11" ry="2.6" fill="#7E22CE" stroke="#0F172A" strokeWidth="1.4" />
            {/* Glowing Pumpkin Emblem */}
            <circle cx="71" cy="35" r="5" fill="#F97316" stroke="#0F172A" strokeWidth="1.4" />
            <polygon points="69,34 70.5,32.5 71.5,34.5" fill="#FEF08A" />
            <polygon points="73,34 71.5,32.5 70.5,34.5" fill="#FEF08A" />
          </g>
        )}

        {mapId === 'jungle' && (
          <g>
            {/* Rugged Off-Road Safari Roll-Cage & Canopy */}
            <path
              d="M34 25 L41 11 L65 11 L71 25"
              fill="none"
              stroke="#FDE68A"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Explorer safari brim & tropical leaf */}
            <ellipse cx="53" cy="12" rx="12" ry="3" fill="#FEF08A" stroke="#0F172A" strokeWidth="1.4" />
            <path d="M46 11 Q53 3 60 11 Z" fill="#D97706" stroke="#0F172A" strokeWidth="1.4" />
            <path d="M67 35 Q76 29 82 36 Q75 41 67 35 Z" fill="#22C55E" stroke="#0F172A" strokeWidth="1.2" />
          </g>
        )}

        {mapId === 'ocean' && (
          <g>
            {/* Hydro Speedboat Wake Hull Trim */}
            <path
              d="M12 46 Q56 54 106 42"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Turquoise shark fin & yellow snorkel */}
            <path d="M26 22 Q20 11 32 14 L36 23 Z" fill="#22D3EE" stroke="#0F172A" strokeWidth="1.5" />
            <path d="M58 14 L58 7 L64 7" fill="none" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {mapId === 'space' && (
          <g>
            {/* Futuristic Starship Wing & Thruster Glow */}
            <ellipse cx="10" cy="36" rx="5" ry="7" fill="#38BDF8" opacity="0.85" />
            <path d="M14 31 L1 21 L8 37 Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.4" />
            {/* Bubble Space Helmet Dome */}
            <circle cx="53" cy="18" r="11" fill="#BAE6FD" opacity="0.35" stroke="#38BDF8" strokeWidth="1.5" />
            <polygon points="73,31 74.6,34.5 78.5,35 75.5,37.5 76.2,41 73,39.2 69.8,41 70.5,37.5 67.5,35 71.4,34.5" fill="#FDE047" stroke="#0F172A" strokeWidth="1" />
          </g>
        )}

        {mapId === 'classic' && (
          <g>
            {/* Grand Prix gold star emblem, check stripe & bright headlight */}
            <circle cx="101" cy="37" r="3.2" fill="#FEF08A" stroke="#0F172A" strokeWidth="1.4" />
            <circle cx="72" cy="35" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="72" cy="35" r="2.2" fill={darkHex} />
          </g>
        )}

        {/* ROTATING WHEELS (Hidden or Sleighed cleanly in Ocean hydro mode / Sleigh mode keeps wheels visible for arcade bounce) */}
        {styleId === 'monster' ? (
          <>
            <g className={isMoving ? 'animate-wheel-spin' : ''}>
              <circle cx="30" cy="44" r="13" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
              <circle cx="30" cy="44" r="6.5" fill="#E2E8F0" />
              <line x1="24" y1="44" x2="36" y2="44" stroke="#475569" strokeWidth="2" />
              <line x1="30" y1="38" x2="30" y2="50" stroke="#475569" strokeWidth="2" />
              <circle cx="30" cy="44" r="2.6" fill={colorHex} />
            </g>
            <g className={isMoving ? 'animate-wheel-spin' : ''}>
              <circle cx="84" cy="44" r="13" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
              <circle cx="84" cy="44" r="6.5" fill="#E2E8F0" />
              <line x1="78" y1="44" x2="90" y2="44" stroke="#475569" strokeWidth="2" />
              <line x1="84" y1="38" x2="84" y2="50" stroke="#475569" strokeWidth="2" />
              <circle cx="84" cy="44" r="2.6" fill={colorHex} />
            </g>
          </>
        ) : (
          <>
            <g className={isMoving ? 'animate-wheel-spin' : ''}>
              <circle cx="29" cy="46" r="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
              <circle cx="29" cy="46" r="5" fill="#E2E8F0" />
              <line x1="24.5" y1="46" x2="33.5" y2="46" stroke="#64748B" strokeWidth="1.8" />
              <line x1="29" y1="41.5" x2="29" y2="50.5" stroke="#64748B" strokeWidth="1.8" />
              <circle cx="29" cy="46" r="2.2" fill={colorHex} />
            </g>
            <g className={isMoving ? 'animate-wheel-spin' : ''}>
              <circle cx="84" cy="46" r="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
              <circle cx="84" cy="46" r="5" fill="#E2E8F0" />
              <line x1="79.5" y1="46" x2="88.5" y2="46" stroke="#64748B" strokeWidth="1.8" />
              <line x1="84" y1="41.5" x2="84" y2="50.5" stroke="#64748B" strokeWidth="1.8" />
              <circle cx="84" cy="46" r="2.2" fill={colorHex} />
            </g>
          </>
        )}
      </svg>
    </div>
  );
};
