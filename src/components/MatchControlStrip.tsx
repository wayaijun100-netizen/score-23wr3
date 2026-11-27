import {
  ArrowLeftRight,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  formatMatchClock,
  formatRaidClock,
  getPhaseLabel,
} from '../engine/kabaddiRules';
import type { MatchPhase, TeamId, TeamState } from '../types/kabaddi';

interface MatchControlStripProps {
  phase: MatchPhase;
  matchClockSeconds: number;
  raidClockSeconds: number;
  raidDurationSeconds: number;
  isMatchClockRunning: boolean;
  isRaidClockRunning: boolean;
  raidingTeam: TeamId;
  raidCount: number;
  canUndo: boolean;
  teams: { A: TeamState; B: TeamState };
  onToggleMatchClock: () => void;
  onToggleRaidClock: () => void;
  onResetRaidClock: () => void;
  onSwitchRaider: () => void;
  onUndo: () => void;
  onAdvancePhase: () => void;
}

function getAdvanceLabel(
  phase: MatchPhase,
  scoreA: number,
  scoreB: number
): string | null {
  switch (phase) {
    case 'FIRST_HALF':
      return 'End 1st Half';
    case 'HALF_TIME':
      return 'Start 2nd Half';
    case 'SECOND_HALF':
      return 'End Match';
    case 'FULL_TIME':
      return scoreA === scoreB ? 'Start Golden Raid' : null;
    case 'GOLDEN_RAID':
      return 'Finalize Result';
  }
}

export function MatchControlStrip({
  phase,
  matchClockSeconds,
  raidClockSeconds,
  raidDurationSeconds,
  isMatchClockRunning,
  isRaidClockRunning,
  raidingTeam,
  raidCount,
  canUndo,
  teams,
  onToggleMatchClock,
  onToggleRaidClock,
  onResetRaidClock,
  onSwitchRaider,
  onUndo,
  onAdvancePhase,
}: MatchControlStripProps) {
  const isBreakOrEnd = phase === 'HALF_TIME' || phase === 'FULL_TIME';
  const advanceLabel = getAdvanceLabel(phase, teams.A.score, teams.B.score);
  const activeRaider = teams[raidingTeam];

  return (
    <section
      aria-label="Clock and match flow controls"
      className="w-full rounded-2xl border border-white/12 bg-[#0b101b]/90 backdrop-blur-xl px-4 py-3 sm:px-5 shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        {/* Match & Raid Timers */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3.5 sm:gap-5">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {getPhaseLabel(phase)} · Raid #{raidCount}
              </div>
              <div className="font-mono text-2xl font-bold tabular-nums text-white leading-tight">
                {formatMatchClock(matchClockSeconds)}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleMatchClock}
              disabled={isBreakOrEnd}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/15 bg-white/8 text-sm font-semibold text-white hover:bg-white/14 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {isMatchClockRunning ? (
                <>
                  <Pause className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>Pause Half</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>Start Half</span>
                </>
              )}
            </button>
          </div>

          <div className="hidden sm:block h-8 w-px bg-white/10" aria-hidden="true" />

          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Raid Timer
              </div>
              <div
                className={`font-mono text-2xl font-bold tabular-nums leading-tight ${
                  raidClockSeconds <= 5 ? 'text-rose-400' : 'text-amber-300'
                }`}
              >
                {formatRaidClock(raidClockSeconds)}s
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleRaidClock}
                disabled={isBreakOrEnd}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-amber-400/30 bg-amber-400/12 text-sm font-semibold text-amber-200 hover:bg-amber-400/20 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                {isRaidClockRunning ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause Raid</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start Raid</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onResetRaidClock}
                disabled={isBreakOrEnd}
                aria-label={`Reset raid clock to ${raidDurationSeconds} seconds`}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-white/12 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Raider Possession, Undo, and Half Transition */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-2 border-t border-white/8 lg:pt-0 lg:border-t-0">
          <button
            type="button"
            onClick={onSwitchRaider}
            disabled={isBreakOrEnd}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl border border-white/15 bg-white/6 text-sm font-semibold text-slate-100 hover:bg-white/12 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight
              className={`h-4 w-4 ${
                raidingTeam === 'A' ? 'text-rose-400' : 'text-sky-400'
              }`}
              aria-hidden="true"
            />
            <span>Raiding: {activeRaider.shortCode}</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl border border-white/12 bg-white/5 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-colors whitespace-nowrap shrink-0"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span>Undo</span>
          </button>

          {advanceLabel && (
            <button
              type="button"
              onClick={onAdvancePhase}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white text-sm font-bold text-slate-950 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{advanceLabel}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
