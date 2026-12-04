import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Check,
  CloudOff,
  CloudUpload,
  Flag,
  MapPin,
  Play,
  ShieldCheck,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { CAR_STYLES, PLAYER_COLORS } from '../constants/gameConfig';
import {
  Difficulty,
  EventBranding,
  EventRecord,
  MatchSettings,
  PlayerConfig,
  QuestionCount,
  RacingMap,
} from '../types/game';
import { CarSprite } from './CarSprite';
import { PWAInstallButton } from './PWAComponents';

interface SetupScreenProps {
  settings: MatchSettings;
  branding: EventBranding;
  maps: RacingMap[];
  events: EventRecord[];
  muted: boolean;
  pendingSyncCount: number;
  isOnline: boolean;
  onToggleMute: () => void;
  onUpdateSettings: (next: MatchSettings) => void;
  onSelectEvent: (ev: EventRecord) => void;
  onSyncNow: () => void;
  onOpenAdmin: () => void;
  onStartRace: () => void;
}

const STEP_LABELS = ['Players', 'Difficulty', 'Map', 'Racers'];

const DIFFICULTY_OPTIONS: {
  id: Difficulty;
  title: string;
  desc: string;
  badge: string;
  style: string;
}[] = [
  {
    id: 'easy',
    title: 'Easy',
    desc: 'Basic vocabulary, animals, colors, numbers & objects',
    badge: 'Ages 6–9',
    style: 'border-emerald-500 bg-emerald-50 text-emerald-950',
  },
  {
    id: 'medium',
    title: 'Medium',
    desc: 'Everyday English, sentence completion & basic grammar',
    badge: 'Ages 9–12',
    style: 'border-amber-500 bg-amber-50 text-amber-950',
  },
  {
    id: 'hard',
    title: 'Hard',
    desc: 'Advanced vocabulary, grammar & reading comprehension',
    badge: 'Ages 12–15',
    style: 'border-rose-500 bg-rose-50 text-rose-950',
  },
];

export const SetupScreen: React.FC<SetupScreenProps> = ({
  settings,
  branding,
  maps,
  events,
  muted,
  pendingSyncCount,
  isOnline,
  onToggleMute,
  onUpdateSettings,
  onSelectEvent,
  onSyncNow,
  onOpenAdmin,
  onStartRace,
}) => {
  const [step, setStep] = useState<number>(1);
  const activeMaps = maps.filter((m) => m.is_active);
  const activePlayers = settings.players.slice(0, settings.playerCount);

  const handlePlayerCountChange = (count: 2 | 3 | 4) => {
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
    const updated = [...settings.players];
    const currentSide = updated[index].seatingSide;
    const targetSide = currentSide === 'top' ? 'bottom' : 'top';

    // Swap with another active player on the target side to preserve tabletop balance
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

  return (
    <div className="min-h-dvh w-full bg-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="w-full bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt={branding.centerName}
              className="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              style={{ backgroundColor: branding.brandColor }}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
            >
              <Flag className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-base md:text-xl font-black text-slate-900 truncate leading-tight">
              {branding.centerName || 'English Buzzer Racing'}
            </h1>
            <p className="text-xs font-semibold text-slate-500 truncate">
              {branding.eventName} · Think Fast. Answer Right. Race to Win!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {pendingSyncCount > 0 && (
            <button
              type="button"
              onClick={onSyncNow}
              className="flex items-center gap-1.5 rounded-xl bg-amber-100 border border-amber-300 px-3 py-2 text-xs font-extrabold text-amber-900 hover:bg-amber-200 transition cursor-pointer"
              title="Sync offline matches to Supabase"
            >
              {isOnline ? <CloudUpload className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
              <span>{pendingSyncCount} Pending</span>
            </button>
          )}
          <PWAInstallButton />
          <button
            type="button"
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 active:scale-95 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            Admin
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="p-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:scale-95 transition cursor-pointer"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* 4-Step Progress Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <div className="max-w-4xl mx-auto grid grid-cols-4 gap-2">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const completed = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`flex items-center justify-center gap-2 py-2 px-2.5 rounded-xl text-xs md:text-sm font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : completed
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-white text-slate-900'
                      : completed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {completed ? <Check className="w-3 h-3" /> : num}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 flex flex-col justify-between gap-4">
        {/* STEP 1: NUMBER OF PLAYERS */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 md:p-8 flex-1 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-wider mb-1">
                <Users className="w-4 h-4" />
                Step 1 of 4
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                Select Number of Players
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Tabletop mode places players on opposite sides of the iPad flat on a table.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-auto">
              {([2, 3, 4] as const).map((count) => {
                const selected = settings.playerCount === count;
                const layoutDesc =
                  count === 2
                    ? '1 Top vs 1 Bottom'
                    : count === 3
                    ? '1 Top vs 2 Bottom (reversible)'
                    : '2 Top vs 2 Bottom';
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handlePlayerCountChange(count)}
                    style={
                      selected
                        ? { borderColor: branding.brandColor, backgroundColor: `${branding.brandColor}12` }
                        : undefined
                    }
                    className={`rounded-3xl border-3 p-6 text-center transition flex flex-col items-center justify-center gap-3 cursor-pointer ${
                      selected
                        ? 'shadow-md scale-[1.02]'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-sm"
                      style={{ backgroundColor: selected ? branding.brandColor : '#64748B' }}
                    >
                      {count}
                    </div>
                    <div>
                      <div className="text-xl font-black text-slate-900">{count} Players</div>
                      <div className="text-xs font-bold text-slate-500 mt-1">{layoutDesc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Event Assignment Selector */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs font-bold text-slate-600">
                Assign Race to Event:
              </div>
              <select
                value={branding.eventId}
                onChange={(e) => {
                  const ev = events.find((item) => item.id === e.target.value);
                  if (ev) onSelectEvent(ev);
                }}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.center_name})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* STEP 2: DIFFICULTY & QUESTION COUNT */}
        {step === 2 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 md:p-8 flex-1 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-wider mb-1">
                <Trophy className="w-4 h-4" />
                Step 2 of 4
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                Select Difficulty & Race Length
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Questions are randomly selected from 300+ active items and never repeat in a match.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const selected = settings.difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, difficulty: opt.id })}
                    className={`rounded-3xl border-3 p-5 text-left transition flex flex-col justify-between gap-3 cursor-pointer ${
                      selected
                        ? `${opt.style} shadow-md scale-[1.02]`
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-black">{opt.title}</span>
                      <span className="text-xs font-extrabold opacity-75">{opt.badge}</span>
                    </div>
                    <p className="text-xs font-semibold opacity-85 leading-relaxed">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <Zap className="w-4 h-4 text-slate-700" />
                <span className="text-sm font-black text-slate-800">Number of Questions</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {([10, 15, 20] as QuestionCount[]).map((qCount) => {
                  const active = settings.questionCount === qCount;
                  const est = qCount === 10 ? '~3 min' : qCount === 15 ? '~4 min' : '~5 min';
                  return (
                    <button
                      key={qCount}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, questionCount: qCount })}
                      style={
                        active
                          ? { borderColor: branding.brandColor, backgroundColor: `${branding.brandColor}14` }
                          : undefined
                      }
                      className={`py-3.5 px-4 rounded-2xl border-2 text-center transition cursor-pointer ${
                        active
                          ? 'text-slate-900 shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-base font-black">{qCount} Questions</div>
                      <div className="text-xs font-bold opacity-75">{est}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SELECT RACING MAP */}
        {step === 3 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 md:p-7 flex-1 flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-wider mb-1">
                <MapPin className="w-4 h-4" />
                Step 3 of 4
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                Choose Your Racing Map
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Each map brings custom track visuals, themes, and sound cues.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
              {activeMaps.map((m) => {
                const selected = settings.mapId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, mapId: m.id })}
                    className={`group rounded-2xl overflow-hidden border-3 text-left transition flex flex-col bg-white cursor-pointer ${
                      selected
                        ? 'border-blue-600 ring-4 ring-blue-500/20 shadow-lg scale-[1.01]'
                        : 'border-slate-200 hover:border-slate-400 shadow-sm'
                    }`}
                  >
                    <div className="relative h-32 md:h-36 w-full bg-slate-200 overflow-hidden">
                      <img
                        src={m.preview_image}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      {selected && (
                        <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div className="text-base font-black text-slate-900">{m.name}</div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{m.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: PLAYER CONFIGURATION & SEATING */}
        {step === 4 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 md:p-6 flex-1 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-blue-600 text-xs font-black uppercase tracking-wider">
                  Step 4 of 4
                </div>
                <h2 className="text-xl md:text-2xl font-black text-slate-900">
                  Racers, Cars & Tabletop Seating
                </h2>
              </div>
              {settings.playerCount === 3 && (
                <button
                  type="button"
                  onClick={handleReverse3PlayerSeating}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-extrabold hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <ArrowUpDown className="w-4 h-4" />
                  Reverse 3P Seating ({settings.reverse3PlayerSeating ? '2 Top / 1 Bottom' : '1 Top / 2 Bottom'})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1">
              {activePlayers.map((player, index) => {
                const colorObj =
                  PLAYER_COLORS.find((c) => c.id === player.colorId) || PLAYER_COLORS[index];
                return (
                  <div
                    key={player.id}
                    className="rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5"
                    style={{
                      borderColor: colorObj.hex,
                      backgroundColor: `${colorObj.lightHex}50`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span
                          className="w-7 h-7 rounded-xl text-white text-xs font-black flex items-center justify-center shrink-0"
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
                          className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
                        />
                      </div>
                      <CarSprite
                        styleId={player.carStyle}
                        colorHex={colorObj.hex}
                        darkHex={colorObj.darkHex}
                        lightHex={colorObj.lightHex}
                        mapId={settings.mapId}
                        className="w-16 h-10 shrink-0"
                      />
                    </div>

                    {/* Car Choice */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {CAR_STYLES.map((car) => {
                        const selected = player.carStyle === car.id;
                        return (
                          <button
                            key={car.id}
                            type="button"
                            onClick={() => updatePlayer(index, { carStyle: car.id })}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition truncate cursor-pointer ${
                              selected
                                ? 'bg-slate-900 text-white'
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {car.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Color + Seating Side */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        {PLAYER_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => updatePlayer(index, { colorId: c.id })}
                            style={{ backgroundColor: c.hex }}
                            aria-label={`Player ${player.id} color ${c.name}`}
                            className={`w-6 h-6 rounded-full transition cursor-pointer ${
                              player.colorId === c.id
                                ? 'ring-2 ring-offset-2 ring-slate-900 scale-110'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTogglePlayerSide(index)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-extrabold text-slate-800 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowUpDown className="w-3 h-3" />
                        Side: {player.seatingSide === 'top' ? 'Top (180°)' : 'Bottom'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Navigation Footer */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="px-5 py-3.5 rounded-2xl border-2 border-slate-300 bg-white text-slate-800 font-black text-sm md:text-base flex items-center gap-2 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              style={{ backgroundColor: branding.brandColor }}
              className="px-7 py-3.5 rounded-2xl text-white font-black text-sm md:text-base shadow-md hover:brightness-110 flex items-center gap-2 cursor-pointer"
            >
              Next Step
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartRace}
              style={{ backgroundColor: branding.brandColor }}
              className="flex-1 max-w-md py-4 px-8 rounded-2xl text-white font-black text-lg md:text-xl shadow-lg hover:brightness-110 active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-6 h-6 fill-current" />
              START RACE
            </button>
          )}
        </div>
      </main>
    </div>
  );
};
