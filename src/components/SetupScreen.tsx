import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Award,
  Check,
  Crown,
  Flame,
  Gauge,
  Home,
  Music,
  Play,
  Shield,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLAYER_COLORS, CAR_STYLES } from '../constants/gameConfig';
import { getThemeWorld } from '../constants/themeWorlds';
import {
  AudioPreferences,
  Difficulty,
  EventBranding,
  EventRecord,
  MatchSettings,
  PlayerConfig,
  QuestionCount,
  RacingMap,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { CarSprite } from './CarSprite';
import { ThemeBackdrop } from './ThemeBackdrop';
import { WorldShowcaseStage } from './WorldSceneLayers';

interface SetupScreenProps {
  settings: MatchSettings;
  branding: EventBranding;
  maps: RacingMap[];
  events: EventRecord[];
  audioPrefs: AudioPreferences;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onUpdateSettings: (next: MatchSettings) => void;
  onSelectEvent: (ev: EventRecord) => void;
  onBackToMenu: () => void;
  onOpenAdmin: () => void;
  onStartRace: () => void;
}

const STEP_LABELS = ['Players', 'Challenge', 'Track', 'Racers'];

const DIFFICULTY_OPTIONS: {
  id: Difficulty;
  title: string;
  subtitle: string;
  desc: string;
  levelBars: number;
  cardClass: string;
  selectedClass: string;
  badgeClass: string;
  icon: 'rookie' | 'pro' | 'champion';
}[] = [
  {
    id: 'easy',
    title: 'Easy — Rookie',
    subtitle: 'Ages 6–9',
    desc: 'Basic English',
    levelBars: 1,
    cardClass: 'from-emerald-600/90 to-green-800/95 border-emerald-300/70',
    selectedClass: 'ring-4 ring-yellow-300 shadow-[0_10px_0_#14532D] scale-[1.02] border-white',
    badgeClass: 'bg-emerald-300 text-emerald-950',
    icon: 'rookie',
  },
  {
    id: 'medium',
    title: 'Medium — Pro Racer',
    subtitle: 'Ages 9–12',
    desc: 'Everyday English and grammar',
    levelBars: 2,
    cardClass: 'from-orange-500/95 to-amber-700/95 border-orange-200/75',
    selectedClass: 'ring-4 ring-yellow-300 shadow-[0_10px_0_#9A3412] scale-[1.02] border-white',
    badgeClass: 'bg-amber-200 text-amber-950',
    icon: 'pro',
  },
  {
    id: 'hard',
    title: 'Hard — Champion',
    subtitle: 'Ages 12–15',
    desc: 'Advanced English',
    levelBars: 3,
    cardClass: 'from-purple-600/95 to-fuchsia-800/95 border-purple-200/75',
    selectedClass: 'ring-4 ring-yellow-300 shadow-[0_10px_0_#581C87] scale-[1.02] border-white',
    badgeClass: 'bg-purple-200 text-purple-950',
    icon: 'champion',
  },
];

const PLAYER_MODE_CARDS: {
  count: 2 | 3 | 4;
  label: string;
  seatingText: string;
  gradient: string;
  shadowHex: string;
}[] = [
  {
    count: 2,
    label: 'Head-to-Head',
    seatingText: '1 Top vs 1 Bottom',
    gradient: 'from-sky-500 to-blue-700',
    shadowHex: '#1E3A8A',
  },
  {
    count: 3,
    label: 'Triple Challenge',
    seatingText: '1 Top vs 2 Bottom',
    gradient: 'from-emerald-500 to-teal-700',
    shadowHex: '#115E59',
  },
  {
    count: 4,
    label: 'Grand Prix',
    seatingText: '2 Top vs 2 Bottom',
    gradient: 'from-rose-500 to-red-700',
    shadowHex: '#991B1B',
  },
];

const SeatingDiagram: React.FC<{ count: 2 | 3 | 4; reversed3P?: boolean }> = ({
  count,
  reversed3P = false,
}) => {
  const topDots =
    count === 2 ? [PLAYER_COLORS[0]] : count === 3 ? (reversed3P ? [PLAYER_COLORS[0], PLAYER_COLORS[1]] : [PLAYER_COLORS[0]]) : [PLAYER_COLORS[0], PLAYER_COLORS[1]];
  const bottomDots =
    count === 2
      ? [PLAYER_COLORS[1]]
      : count === 3
      ? reversed3P
        ? [PLAYER_COLORS[2]]
        : [PLAYER_COLORS[1], PLAYER_COLORS[2]]
      : [PLAYER_COLORS[2], PLAYER_COLORS[3]];

  return (
    <div className="w-full max-w-[170px] mx-auto rounded-2xl bg-slate-950/65 border border-white/25 px-3 py-2 flex flex-col items-center gap-1.5">
      <div className="flex items-center justify-center gap-2">
        {topDots.map((c, idx) => (
          <span
            key={c.id}
            style={{ backgroundColor: c.hex }}
            className="w-5 h-5 rounded-md border border-white text-[10px] font-black text-white flex items-center justify-center rotate-180"
          >
            {idx + 1}
          </span>
        ))}
      </div>
      <div className="w-full h-3.5 rounded-md bg-slate-700 border border-white/30 flex items-center justify-center">
        <span className="text-[8px] font-black uppercase tracking-wider text-white/80">
          iPad Arena
        </span>
      </div>
      <div className="flex items-center justify-center gap-2">
        {bottomDots.map((c, idx) => (
          <span
            key={c.id}
            style={{ backgroundColor: c.hex }}
            className="w-5 h-5 rounded-md border border-white text-[10px] font-black text-white flex items-center justify-center"
          >
            {topDots.length + idx + 1}
          </span>
        ))}
      </div>
    </div>
  );
};

export const SetupScreen: React.FC<SetupScreenProps> = ({
  settings,
  branding,
  maps,
  events,
  audioPrefs,
  onToggleMusic,
  onToggleSfx,
  onUpdateSettings,
  onSelectEvent,
  onBackToMenu,
  onOpenAdmin,
  onStartRace,
}) => {
  const [step, setStep] = useState<number>(1);
  const activeMaps = maps.filter((m) => m.is_active);
  const activePlayers = settings.players.slice(0, settings.playerCount);
  const selectedMap =
    activeMaps.find((m) => m.id === settings.mapId) || activeMaps[0] || maps[0];
  const theme = getThemeWorld(settings.mapId);

  const handlePlayerCountChange = (count: 2 | 3 | 4) => {
    soundEngine.playSelectMode();
    const nextPlayers = settings.players.map((p, idx) => {
      if (count === 2) {
        return { ...p, seatingSide: idx === 0 ? ('top' as const) : ('bottom' as const) };
      }
      if (count === 3) {
        if (settings.reverse3PlayerSeating) {
          return { ...p, seatingSide: idx < 2 ? ('top' as const) : ('bottom' as const) };
        }
        return { ...p, seatingSide: idx === 0 ? ('top' as const) : ('bottom' as const) };
      }
      return { ...p, seatingSide: idx < 2 ? ('top' as const) : ('bottom' as const) };
    });
    onUpdateSettings({
      ...settings,
      playerCount: count,
      players: nextPlayers,
    });
  };

  const handleReverse3PlayerSeating = () => {
    soundEngine.playTapConfirm();
    const nextRev = !settings.reverse3PlayerSeating;
    const nextPlayers = settings.players.map((p, idx) => ({
      ...p,
      seatingSide: nextRev
        ? idx < 2
          ? ('top' as const)
          : ('bottom' as const)
        : idx === 0
        ? ('top' as const)
        : ('bottom' as const),
    }));
    onUpdateSettings({
      ...settings,
      reverse3PlayerSeating: nextRev,
      players: nextPlayers,
    });
  };

  const handleTogglePlayerSide = (index: number) => {
    soundEngine.playTapConfirm();
    const updated = [...settings.players];
    const currentSide = updated[index].seatingSide;
    const targetSide = currentSide === 'top' ? 'bottom' : 'top';

    const swapIdx = updated.findIndex(
      (p, i) => i < settings.playerCount && i !== index && p.seatingSide === targetSide
    );
    if (swapIdx !== -1) {
      updated[swapIdx] = { ...updated[swapIdx], seatingSide: currentSide };
      updated[index] = { ...updated[index], seatingSide: targetSide };
      onUpdateSettings({ ...settings, players: updated });
    }
  };

  const updatePlayer = (index: number, patch: Partial<PlayerConfig>) => {
    const updated = [...settings.players];
    if (patch.colorId && patch.colorId !== updated[index].colorId) {
      const existingIdx = updated.findIndex(
        (p, idx) => idx !== index && p.colorId === patch.colorId
      );
      if (existingIdx !== -1) {
        updated[existingIdx] = {
          ...updated[existingIdx],
          colorId: updated[index].colorId,
        };
      }
    }
    updated[index] = { ...updated[index], ...patch };
    onUpdateSettings({ ...settings, players: updated });
  };

  const goToStep = (nextStep: number) => {
    soundEngine.playTapConfirm();
    setStep(nextStep);
  };

  return (
    <ThemeBackdrop
      themeId={theme.id}
      showHorizonScenery={step !== 4}
      artworkOpacity={step === 4 ? 0.35 : 0.62}
    >
      {/* Top Arcade Lobby Header + Stepper */}
      <header className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-3 pb-2 flex flex-col gap-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTapConfirm();
              onBackToMenu();
            }}
            className="px-3.5 py-2 rounded-2xl bg-slate-950/65 hover:bg-slate-950 border-2 border-white/25 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4" />
            <span>Menu</span>
          </button>

          {/* 4-Step Arcade Pit Stop Stepper */}
          <div className="flex-1 max-w-xl grid grid-cols-4 gap-1.5">
            {STEP_LABELS.map((label, idx) => {
              const num = idx + 1;
              const active = step === num;
              const completed = step > num;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => goToStep(num)}
                  className={`py-2 px-2 rounded-2xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 border-2 transition cursor-pointer ${
                    active
                      ? 'bg-yellow-300 text-slate-950 border-white shadow-md scale-[1.02]'
                      : completed
                      ? 'bg-emerald-500 text-white border-emerald-200'
                      : 'bg-slate-950/55 text-white/75 border-white/20 hover:bg-slate-900/80'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-slate-950 text-yellow-300'
                        : completed
                        ? 'bg-white text-emerald-700'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    {completed ? <Check className="w-3 h-3" /> : num}
                  </span>
                  <span className="truncate hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Audio Quick Controls + Discreet Admin */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onToggleMusic();
                soundEngine.playTapConfirm();
              }}
              className="p-2 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-white/25 text-white cursor-pointer"
              aria-label={audioPrefs.musicEnabled ? 'Disable music' : 'Enable music'}
              title={audioPrefs.musicEnabled ? 'Music On' : 'Music Off'}
            >
              <Music
                className={`w-4 h-4 ${
                  audioPrefs.musicEnabled ? 'text-yellow-300' : 'text-slate-400'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onToggleSfx();
              }}
              className="p-2 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-white/25 text-white cursor-pointer"
              aria-label={audioPrefs.sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={audioPrefs.sfxEnabled ? 'SFX On' : 'SFX Off'}
            >
              {audioPrefs.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-300" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="p-2 rounded-xl bg-slate-950/45 hover:bg-slate-950 border border-white/15 text-white/70 hover:text-white cursor-pointer"
              aria-label="Admin settings"
              title="Admin"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Step Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pb-4 pt-1 flex flex-col justify-between gap-3 min-h-0">
        {/* STEP 1: CHOOSE YOUR RACE */}
        {step === 1 && (
          <div
            key="step-1"
            className="flex-1 flex flex-col justify-between gap-3 sm:gap-4 min-h-0 animate-arcade-in"
          >
            <div className="text-center shrink-0">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.7)] text-balance">
                CHOOSE YOUR RACE
              </h2>
              <p className="text-xs sm:text-sm font-bold text-white/85 mt-1">
                Pick how many racers will compete around the iPad table!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5 my-auto">
              {PLAYER_MODE_CARDS.map((mode) => {
                const selected = settings.playerCount === mode.count;
                const carsToShow = settings.players.slice(0, mode.count);
                return (
                  <button
                    key={mode.count}
                    type="button"
                    onClick={() => handlePlayerCountChange(mode.count)}
                    style={{
                      boxShadow: selected
                        ? `0 10px 0 ${mode.shadowHex}, 0 20px 30px rgba(0,0,0,0.35)`
                        : `0 6px 0 ${mode.shadowHex}`,
                    }}
                    className={`rounded-3xl bg-gradient-to-b ${mode.gradient} border-4 p-4 sm:p-5 text-center flex flex-col items-center justify-between gap-3 transition-all cursor-pointer relative overflow-hidden ${
                      selected
                        ? 'border-yellow-300 ring-4 ring-yellow-300/60 scale-[1.03]'
                        : 'border-white/50 opacity-90 hover:opacity-100 hover:scale-[1.01]'
                    }`}
                  >
                    {selected && (
                      <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-yellow-300 text-slate-950 flex items-center justify-center shadow-md">
                        <Check className="w-5 h-5" />
                      </div>
                    )}

                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        {mode.count} PLAYERS
                      </div>
                      <div className="text-sm sm:text-base font-black text-yellow-200 mt-0.5">
                        {mode.label}
                      </div>
                    </div>

                    {/* Car Lineup */}
                    <div className="w-full py-2 px-1 rounded-2xl bg-slate-950/45 border border-white/20 flex items-center justify-center flex-wrap gap-1">
                      {carsToShow.map((p, cIdx) => {
                        const col =
                          PLAYER_COLORS.find((c) => c.id === p.colorId) || PLAYER_COLORS[cIdx];
                        return (
                          <CarSprite
                            key={p.id}
                            styleId={p.carStyle}
                            colorHex={col.hex}
                            darkHex={col.darkHex}
                            lightHex={col.lightHex}
                            mapId={settings.mapId}
                            isMoving={selected}
                            isNitro={selected && cIdx === 0}
                            className="w-16 h-10 sm:w-18 sm:h-11"
                          />
                        );
                      })}
                    </div>

                    <div className="w-full space-y-1.5">
                      <SeatingDiagram
                        count={mode.count}
                        reversed3P={settings.reverse3PlayerSeating}
                      />
                      <div className="text-xs font-extrabold text-white/90">
                        {mode.count === 3 && settings.reverse3PlayerSeating
                          ? '2 Top vs 1 Bottom'
                          : mode.seatingText}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Compact Event Selector for Hosts */}
            {events.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold text-white/85 shrink-0">
                <span>Event:</span>
                <select
                  value={branding.eventId}
                  onChange={(e) => {
                    const ev = events.find((item) => item.id === e.target.value);
                    if (ev) onSelectEvent(ev);
                  }}
                  className="rounded-xl bg-slate-950/75 border border-white/30 px-3 py-1.5 text-xs font-black text-white focus:outline-none focus:ring-2 focus:ring-yellow-300"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id} className="bg-slate-900 text-white">
                      {ev.name} ({ev.center_name})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: CHOOSE YOUR CHALLENGE */}
        {step === 2 && (
          <div
            key="step-2"
            className="flex-1 flex flex-col justify-between gap-3 sm:gap-4 min-h-0 animate-arcade-in"
          >
            <div className="text-center shrink-0">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.7)] text-balance">
                CHOOSE YOUR CHALLENGE
              </h2>
              <p className="text-xs sm:text-sm font-bold text-white/85 mt-1">
                Pick your English racing tier and number of laps!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-auto">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const selected = settings.difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playSelectDifficulty(opt.id);
                      onUpdateSettings({ ...settings, difficulty: opt.id });
                    }}
                    className={`rounded-3xl bg-gradient-to-b ${opt.cardClass} border-4 p-5 text-left flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                      selected
                        ? opt.selectedClass
                        : 'opacity-90 hover:opacity-100 hover:scale-[1.01]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-14 h-14 rounded-2xl bg-slate-950/40 border-2 border-white/50 flex items-center justify-center shrink-0">
                        {opt.icon === 'rookie' && <Shield className="w-8 h-8 text-emerald-200" />}
                        {opt.icon === 'pro' && <Flame className="w-8 h-8 text-yellow-200" />}
                        {opt.icon === 'champion' && <Crown className="w-8 h-8 text-yellow-300" />}
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black ${opt.badgeClass}`}
                        >
                          {opt.subtitle}
                        </span>
                        {/* Visual Speed Difficulty Bars */}
                        <div className="flex items-center gap-1 pt-1" aria-hidden="true">
                          {[1, 2, 3].map((bar) => (
                            <span
                              key={bar}
                              className={`w-4 h-2 rounded-full ${
                                bar <= opt.levelBars ? 'bg-yellow-300' : 'bg-white/25'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xl sm:text-2xl font-black text-white leading-tight">
                        {opt.title}
                      </div>
                      <p className="text-sm font-bold text-white/90 mt-1">{opt.desc}</p>
                    </div>

                    <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs font-black text-white/90">
                      <span className="inline-flex items-center gap-1">
                        <Gauge className="w-4 h-4" />
                        Level {opt.levelBars} / 3
                      </span>
                      {selected && (
                        <span className="inline-flex items-center gap-1 text-yellow-300">
                          <Check className="w-4 h-4" /> Selected
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Race Length (Laps / Questions) */}
            <div className="rounded-3xl bg-slate-950/60 border-2 border-white/20 p-3.5 sm:p-4 shrink-0">
              <div className="text-xs sm:text-sm font-black text-yellow-300 mb-2 text-center uppercase tracking-wider">
                Race Length (Questions)
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {([10, 15, 20] as QuestionCount[]).map((qCount) => {
                  const active = settings.questionCount === qCount;
                  const est = qCount === 10 ? '~3 min' : qCount === 15 ? '~4 min' : '~5 min';
                  return (
                    <button
                      key={qCount}
                      type="button"
                      onClick={() => {
                        soundEngine.playTapConfirm();
                        onUpdateSettings({ ...settings, questionCount: qCount });
                      }}
                      className={`py-2.5 px-3 rounded-2xl border-2 text-center transition cursor-pointer ${
                        active
                          ? 'bg-yellow-300 text-slate-950 border-white shadow-md scale-[1.02]'
                          : 'bg-slate-900/75 text-white border-white/20 hover:border-white/50'
                      }`}
                    >
                      <div className="text-sm sm:text-base font-black">{qCount} Questions</div>
                      <div className="text-[11px] font-bold opacity-80">{est}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: CHOOSE YOUR TRACK */}
        {step === 3 && (
          <div
            key="step-3"
            className="flex-1 flex flex-col justify-between gap-3 min-h-0 animate-arcade-in"
          >
            <div className="text-center shrink-0">
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.75)]">
                CHOOSE YOUR TRACK
              </h2>
              <p className="text-xs sm:text-sm font-bold text-white/90 mt-0.5">
                {theme.worldSubtitle} · {theme.vehicleCategoryLabel}
              </p>
            </div>

            {/* Selected Map Live Animated World Spotlight */}
            {selectedMap && (
              <div
                className="rounded-3xl border-3 bg-slate-950/75 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 shrink-0"
                style={{ borderColor: theme.cardBorder }}
              >
                <div className="md:col-span-6 p-2">
                  <WorldShowcaseStage
                    mapId={selectedMap.id}
                    heightClass="h-32 sm:h-36"
                    className="rounded-2xl border-2"
                  />
                </div>
                <div className="md:col-span-6 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-black uppercase tracking-wider text-yellow-300">
                      Selected World · {theme.vehicleCategoryLabel}
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-white truncate">
                      {selectedMap.name}
                    </div>
                    <p className="text-xs font-semibold text-white/85 line-clamp-2 mt-1">
                      {selectedMap.description}
                    </p>
                  </div>
                  <div className="hidden sm:flex flex-col items-center gap-1 shrink-0">
                    <CarSprite
                      styleId={activePlayers[0]?.carStyle || theme.showcaseVehicles[0]}
                      colorHex={PLAYER_COLORS[0].hex}
                      darkHex={PLAYER_COLORS[0].darkHex}
                      lightHex={PLAYER_COLORS[0].lightHex}
                      mapId={selectedMap.id}
                      isMoving
                      isNitro
                      className="w-24 h-14"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 6 Interactive Animated World Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 flex-1 min-h-0 overflow-y-auto py-0.5">
              {activeMaps.map((m) => {
                const selected = settings.mapId === m.id;
                const cardWorld = getThemeWorld(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playMapThemeCue(m.id);
                      onUpdateSettings({ ...settings, mapId: m.id });
                    }}
                    style={{
                      borderColor: selected ? '#FDE047' : cardWorld.cardBorder,
                    }}
                    className={`group rounded-2xl overflow-hidden border-3 text-left transition-all flex flex-col bg-slate-950/88 cursor-pointer ${
                      selected
                        ? 'ring-4 ring-yellow-300/65 shadow-2xl scale-[1.02]'
                        : 'opacity-92 hover:opacity-100 hover:scale-[1.01]'
                    }`}
                  >
                    <div className="relative h-28 sm:h-32 w-full bg-slate-900 overflow-hidden shrink-0">
                      <img
                        src={cardWorld.backgroundImage || m.preview_image}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.88) 100%)',
                        }}
                      />

                      {/* Selected Badge */}
                      {selected && (
                        <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-yellow-300 text-slate-950 flex items-center justify-center shadow-md z-10">
                          <Check className="w-4 h-4" />
                        </div>
                      )}

                      {/* Map-Specific Vehicle Preview Riding Across Card Track */}
                      <div className="absolute top-2 left-2.5 z-10">
                        <span className="px-2 py-0.5 rounded-md bg-slate-950/75 border border-white/20 text-[9px] font-black uppercase tracking-wider text-yellow-200">
                          {cardWorld.worldSubtitle}
                        </span>
                      </div>

                      <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between gap-2 z-10">
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-black text-white truncate drop-shadow">
                            {m.name}
                          </div>
                        </div>
                        <CarSprite
                          styleId={cardWorld.showcaseVehicles[0]}
                          colorHex={PLAYER_COLORS[0].hex}
                          darkHex={PLAYER_COLORS[0].darkHex}
                          lightHex={PLAYER_COLORS[0].lightHex}
                          mapId={m.id}
                          isMoving={selected}
                          className="w-14 h-8 shrink-0"
                        />
                      </div>

                      {/* Bottom Theme Curb Strip */}
                      <div
                        className="absolute bottom-0 inset-x-0 h-1.5"
                        style={{
                          backgroundImage: `repeating-linear-gradient(90deg, ${cardWorld.ribbonColorA} 0px, ${cardWorld.ribbonColorA} 12px, ${cardWorld.ribbonColorB} 12px, ${cardWorld.ribbonColorB} 24px)`,
                        }}
                      />
                    </div>

                    <div className="px-3 py-2 flex-1 flex items-center">
                      <p className="text-[11px] sm:text-xs font-semibold text-white/85 line-clamp-2">
                        {m.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: MEET YOUR RACERS */}
        {step === 4 && (
          <div
            key="step-4"
            className="flex-1 flex flex-col justify-between gap-2.5 min-h-0 animate-arcade-in"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.7)]">
                  MEET YOUR RACERS
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {settings.playerCount === 3 && (
                  <button
                    type="button"
                    onClick={handleReverse3PlayerSeating}
                    className="flex items-center gap-1.5 rounded-2xl bg-slate-950/80 border-2 border-yellow-300 text-yellow-300 px-3.5 py-2 text-xs font-black hover:bg-slate-950 cursor-pointer shrink-0"
                  >
                    <ArrowUpDown className="w-4 h-4" />
                    <span>
                      Flip 3P Seating (
                      {settings.reverse3PlayerSeating ? '2 Top / 1 Bottom' : '1 Top / 2 Bottom'})
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Racer Pit Garage Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0 overflow-y-auto py-0.5">
              {activePlayers.map((player, index) => {
                const colorObj =
                  PLAYER_COLORS.find((c) => c.id === player.colorId) || PLAYER_COLORS[index];
                return (
                  <div
                    key={player.id}
                    className="rounded-3xl border-3 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 bg-slate-950/82 shadow-xl"
                    style={{ borderColor: colorObj.hex }}
                  >
                    {/* Header: Player Badge + Nickname + Large Vehicle Preview */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <span
                          className="w-9 h-9 rounded-2xl text-white text-sm font-black flex items-center justify-center shrink-0 border-2 border-white shadow"
                          style={{ backgroundColor: colorObj.hex }}
                        >
                          P{player.id}
                        </span>
                        <input
                          type="text"
                          maxLength={14}
                          value={player.nickname}
                          onChange={(e) => updatePlayer(index, { nickname: e.target.value })}
                          placeholder={`Player ${player.id}`}
                          className="w-full min-w-0 rounded-xl border-2 border-white/25 bg-slate-900 px-3 py-2 text-sm sm:text-base font-black text-white placeholder:text-slate-400 focus:outline-none focus:border-yellow-300"
                        />
                      </div>

                      <div
                        className="rounded-2xl px-2.5 py-1 border border-white/20 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: `${colorObj.hex}25` }}
                      >
                        <CarSprite
                          styleId={player.carStyle}
                          colorHex={colorObj.hex}
                          darkHex={colorObj.darkHex}
                          lightHex={colorObj.lightHex}
                          mapId={settings.mapId}
                          isMoving
                          className="w-24 h-14 sm:w-28 sm:h-16"
                        />
                      </div>
                    </div>

                    {/* Large Vehicle Picker Grid with Inline Mini Vehicle Sprites */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {CAR_STYLES.map((car) => {
                        const selected = player.carStyle === car.id;
                        return (
                          <button
                            key={car.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectVehicle();
                              updatePlayer(index, { carStyle: car.id });
                            }}
                            className={`py-1.5 px-2 rounded-xl border-2 transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                              selected
                                ? 'bg-yellow-300 text-slate-950 border-white shadow'
                                : 'bg-slate-900/90 text-white border-white/15 hover:border-white/45'
                            }`}
                          >
                            <CarSprite
                              styleId={car.id}
                              colorHex={colorObj.hex}
                              darkHex={colorObj.darkHex}
                              lightHex={colorObj.lightHex}
                              mapId={settings.mapId}
                              className="w-11 h-6"
                            />
                            <span className="text-[10px] font-black truncate w-full text-center">
                              {car.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Color Swatches + Tabletop Seating Position */}
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/15">
                      <div className="flex items-center gap-1.5">
                        {PLAYER_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playTapConfirm();
                              updatePlayer(index, { colorId: c.id });
                            }}
                            style={{ backgroundColor: c.hex }}
                            aria-label={`Player ${player.id} color ${c.name}`}
                            className={`w-7 h-7 rounded-full transition cursor-pointer border-2 ${
                              player.colorId === c.id
                                ? 'border-white ring-2 ring-yellow-300 scale-115'
                                : 'border-white/40 opacity-75 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTogglePlayerSide(index)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/30 text-xs font-black text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5 text-yellow-300" />
                        <span>
                          {player.seatingSide === 'top' ? 'Top Side (180°)' : 'Bottom Side'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Arcade Navigation Footer */}
        <div className="flex items-center justify-between gap-3 pt-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (step === 1) {
                soundEngine.playTapConfirm();
                onBackToMenu();
              } else {
                goToStep(step - 1);
              }
            }}
            className="px-5 py-3.5 rounded-2xl bg-slate-950/75 hover:bg-slate-950 border-2 border-white/30 text-white font-black text-sm sm:text-base flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{step === 1 ? 'Main Menu' : 'Back'}</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => goToStep(step + 1)}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 font-black text-base sm:text-lg border-3 border-white shadow-[0_5px_0_#B45309] hover:brightness-105 active:translate-y-0.5 transition flex items-center gap-2 cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playStartRaceRev();
                onStartRace();
              }}
              className="animate-arcade-pulse flex-1 max-w-md py-4 px-8 rounded-3xl bg-gradient-to-b from-emerald-400 via-green-500 to-emerald-700 text-white font-black text-xl sm:text-2xl border-4 border-white shadow-[0_7px_0_#065F46,0_15px_30px_rgba(0,0,0,0.4)] hover:brightness-105 active:translate-y-1 transition flex items-center justify-center gap-3 cursor-pointer"
            >
              <Award className="w-6 h-6 text-yellow-200 hidden sm:inline" />
              <Play className="w-6 h-6 fill-current" />
              <span>START RACE</span>
            </button>
          )}
        </div>
      </main>
    </ThemeBackdrop>
  );
};
