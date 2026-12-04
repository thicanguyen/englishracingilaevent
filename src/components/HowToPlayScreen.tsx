import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Flag, Play, Zap } from 'lucide-react';
import { PLAYER_COLORS } from '../constants/gameConfig';
import { MapId } from '../types/game';
import { CarSprite } from './CarSprite';
import { ThemeBackdrop } from './ThemeBackdrop';

interface HowToPlayScreenProps {
  themeId: MapId | string;
  onBack: () => void;
  onPlayNow: () => void;
}

const STEPS = [
  {
    num: '1',
    title: 'Read the English question.',
    desc: 'Watch the question card carefully before the buzzers open!',
    accent: 'from-sky-400 to-blue-600',
    border: 'border-sky-300',
  },
  {
    num: '2',
    title: 'Tap your colored buzzer.',
    desc: 'First racer to slam their colored buzzer wins the turn!',
    accent: 'from-rose-400 to-red-600',
    border: 'border-rose-300',
  },
  {
    num: '3',
    title: 'Choose the correct answer.',
    desc: 'Pick A, B, C, or D fast to score points and build a streak!',
    accent: 'from-emerald-400 to-green-600',
    border: 'border-emerald-300',
  },
  {
    num: '4',
    title: 'Race toward the finish line!',
    desc: 'Every right answer boosts your car — 2 in a row triggers NITRO!',
    accent: 'from-amber-300 to-orange-500',
    border: 'border-yellow-300',
  },
];

export const HowToPlayScreen: React.FC<HowToPlayScreenProps> = ({
  themeId,
  onBack,
  onPlayNow,
}) => {
  return (
    <ThemeBackdrop themeId={themeId} showHorizonScenery={false}>
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col justify-between gap-4">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-900 border-2 border-white/30 text-white font-black text-sm flex items-center gap-2 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-center">
            <h1 className="text-2xl sm:text-4xl font-black text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.7)]">
              HOW TO PLAY
            </h1>
            <p className="text-xs sm:text-sm font-bold text-white/85">
              Four quick steps to win the Grand Prix!
            </p>
          </div>

          <button
            type="button"
            onClick={onPlayNow}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 font-black text-sm border-2 border-white shadow-[0_4px_0_#B45309] hover:brightness-105 active:translate-y-0.5 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Play Game</span>
          </button>
        </div>

        {/* 4 Illustrated Animated Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-auto animate-arcade-in">
          {STEPS.map((step, idx) => (
            <div
              key={step.num}
              className={`rounded-3xl bg-slate-900/85 border-3 ${step.border} shadow-2xl p-4 sm:p-5 flex flex-col justify-between gap-4`}
            >
              {/* Step Number + Graphic Stage */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`w-10 h-10 rounded-2xl bg-gradient-to-b ${step.accent} text-white font-black text-xl flex items-center justify-center shadow-md border-2 border-white/60`}
                  >
                    {step.num}
                  </span>
                  <span className="text-xs font-black uppercase tracking-wider text-white/70">
                    Step {step.num} of 4
                  </span>
                </div>

                {/* Bespoke Animated Illustration Box */}
                <div className="h-32 sm:h-36 rounded-2xl bg-slate-950/80 border border-white/15 flex items-center justify-center p-3 overflow-hidden relative">
                  {idx === 0 && (
                    <div className="w-full bg-white rounded-xl p-2.5 text-slate-900 shadow-lg animate-float-slow">
                      <div className="flex items-center justify-between text-[10px] font-black text-sky-600 mb-1">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> QUESTION
                        </span>
                        <span>2.0s</span>
                      </div>
                      <div className="text-xs sm:text-sm font-black leading-snug">
                        Which animal says &quot;Meow&quot;?
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-sky-100 overflow-hidden">
                        <div className="h-full w-2/3 bg-sky-500 rounded-full" />
                      </div>
                    </div>
                  )}

                  {idx === 1 && (
                    <div className="w-full grid grid-cols-2 gap-2">
                      {PLAYER_COLORS.slice(0, 4).map((col, cIdx) => (
                        <div
                          key={col.id}
                          style={{
                            backgroundColor: col.hex,
                            boxShadow: `0 4px 0 ${col.darkHex}`,
                          }}
                          className={`h-11 rounded-xl border-2 border-white flex items-center justify-center text-white font-black text-xs ${
                            cIdx === 0 ? 'animate-arcade-pulse ring-3 ring-yellow-300' : 'opacity-80'
                          }`}
                        >
                          {cIdx === 0 ? 'BUZZ!' : `P${cIdx + 1}`}
                        </div>
                      ))}
                    </div>
                  )}

                  {idx === 2 && (
                    <div className="w-full grid grid-cols-2 gap-2">
                      {['A. Dog', 'B. Cat', 'C. Bird', 'D. Fish'].map((opt, oIdx) => (
                        <div
                          key={opt}
                          className={`py-2 px-2.5 rounded-xl border-2 font-black text-xs flex items-center justify-between ${
                            oIdx === 1
                              ? 'bg-emerald-500 border-white text-white shadow-md scale-105'
                              : 'bg-slate-800 border-slate-700 text-slate-300'
                          }`}
                        >
                          <span>{opt}</span>
                          {oIdx === 1 && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                        </div>
                      ))}
                    </div>
                  )}

                  {idx === 3 && (
                    <div className="w-full h-full flex flex-col justify-center relative">
                      <div className="w-full h-14 rounded-xl bg-slate-800 border-2 border-yellow-300/70 relative flex items-center px-3 overflow-hidden">
                        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/30" />
                        <div className="absolute right-2 inset-y-0 w-2.5 checkered-strip" />
                        <div className="relative z-10 animate-car-launch">
                          <CarSprite
                            styleId="formula"
                            colorHex={PLAYER_COLORS[0].hex}
                            darkHex={PLAYER_COLORS[0].darkHex}
                            lightHex={PLAYER_COLORS[0].lightHex}
                            mapId={themeId}
                            isMoving
                            isNitro
                            className="w-20 h-11"
                          />
                        </div>
                        <Zap className="w-5 h-5 text-yellow-300 absolute right-7 top-1.5 animate-pulse" />
                      </div>
                      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-black text-yellow-300">
                        <Flag className="w-3.5 h-3.5" />
                        <span>2 Correct Streak = NITRO BOOST!</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
                  {step.title}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-white/80 mt-1.5 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Play CTA */}
        <div className="flex justify-center shrink-0">
          <button
            type="button"
            onClick={onPlayNow}
            className="px-10 py-4 rounded-3xl bg-gradient-to-b from-emerald-400 to-green-600 text-white font-black text-lg sm:text-xl border-3 border-white shadow-[0_6px_0_#15803D] hover:brightness-105 active:translate-y-1 transition flex items-center gap-2.5 cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>READY TO RACE!</span>
          </button>
        </div>
      </div>
    </ThemeBackdrop>
  );
};
