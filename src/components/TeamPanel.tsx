import { Minus, Plus, ShieldAlert, Timer, Tv } from 'lucide-react';
import {
  MAX_PLAYERS_ON_MAT,
  isBonusActive,
  isDoOrDieRaid,
  isSuperTackleActive,
} from '../engine/kabaddiRules';
import type { TeamId, TeamState } from '../types/kabaddi';

interface TeamPanelProps {
  team: TeamState;
  opponent: TeamState;
  isRaiding: boolean;
  disabled: boolean;
  onManualAdjust: (
    teamId: TeamId,
    field: 'score' | 'onMat' | 'emptyRaidStreak',
    delta: number
  ) => void;
  onTriggerTimeout: (teamId: TeamId) => void;
  onTriggerReview: (teamId: TeamId, retained: boolean) => void;
}

export function TeamPanel({
  team,
  opponent,
  isRaiding,
  disabled,
  onManualAdjust,
  onTriggerTimeout,
  onTriggerReview,
}: TeamPanelProps) {
  const isRed = team.id === 'A';
  const accentText = isRed ? 'text-rose-400' : 'text-sky-400';
  const accentBorderGlow = isRed
    ? 'border-white/12 shadow-[inset_0_1px_0_rgba(244,63,94,0.35),0_16px_36px_rgba(0,0,0,0.45)]'
    : 'border-white/12 shadow-[inset_0_1px_0_rgba(56,189,248,0.35),0_16px_36px_rgba(0,0,0,0.45)]';
  const pipActiveBg = isRed
    ? 'bg-gradient-to-b from-rose-500/45 to-rose-600/25 border-rose-400/60 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
    : 'bg-gradient-to-b from-sky-500/45 to-blue-600/25 border-sky-400/60 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]';
  const barFill = isRed ? 'bg-rose-500' : 'bg-sky-500';

  const doOrDie = isRaiding && isDoOrDieRaid(team);
  const superTackle = !isRaiding && isSuperTackleActive(team);
  const bonusAllowed = !isRaiding && isBonusActive(team);

  const totalBreakdown = Math.max(
    1,
    team.breakdown.raid +
      team.breakdown.tackle +
      team.breakdown.bonus +
      team.breakdown.allOut +
      team.breakdown.extra
  );

  const breakdownRows = [
    { label: 'Raid', value: team.breakdown.raid },
    { label: 'Tackle', value: team.breakdown.tackle },
    { label: 'Bonus', value: team.breakdown.bonus },
    { label: 'All-Out', value: team.breakdown.allOut },
  ];

  return (
    <section
      aria-label={`${team.name} tactical panel`}
      className={`h-full flex flex-col justify-between gap-4 rounded-2xl border ${accentBorderGlow} bg-[#0b101b]/90 backdrop-blur-xl p-4 sm:p-5`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <span className={accentText}>{team.shortCode}</span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className={isRaiding ? 'text-amber-300' : 'text-slate-400'}>
              {isRaiding ? 'Raiding Now' : 'Defending'}
            </span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-extrabold italic tracking-wide text-white truncate">
            {team.name}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onManualAdjust(team.id, 'score', -1)}
            disabled={team.score <= 0}
            aria-label={`Decrease ${team.name} score by 1`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-35 transition-colors"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onManualAdjust(team.id, 'score', 1)}
            aria-label={`Increase ${team.name} score by 1`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Tactical Status Line (Unboxed clean metadata) */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-300 border-y border-white/8 py-2.5">
        <span className="tabular-nums">
          On Mat <strong className="text-white">{team.onMat}/7</strong>
        </span>
        <span className="text-slate-600" aria-hidden="true">
          ·
        </span>
        <span className="tabular-nums">
          All-Outs <strong className="text-white">{team.allOutsInflicted}</strong>
        </span>
        <span className="text-slate-600" aria-hidden="true">
          ·
        </span>
        <span className="tabular-nums">
          Empty Streak{' '}
          <strong className={doOrDie ? 'text-rose-400' : 'text-white'}>
            {team.emptyRaidStreak}/2
          </strong>
        </span>
        {superTackle && (
          <>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-amber-300">Super Tackle On</span>
          </>
        )}
        {bonusAllowed && (
          <>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-emerald-300">Bonus Line Open</span>
          </>
        )}
      </div>

      {/* Interactive 7-Player Mat Roster */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Mat Presence ({opponent.shortCode} facing {team.onMat})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onManualAdjust(team.id, 'onMat', -1)}
              disabled={team.onMat <= 1}
              aria-label={`Remove 1 ${team.name} player from mat`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-30 transition-colors"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onManualAdjust(team.id, 'onMat', 1)}
              disabled={team.onMat >= MAX_PLAYERS_ON_MAT}
              aria-label={`Add 1 ${team.name} player to mat`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-30 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="group" aria-label={`${team.name} 7 mat slots`}>
          {Array.from({ length: MAX_PLAYERS_ON_MAT }, (_, idx) => {
            const active = idx < team.onMat;
            return (
              <div
                key={idx}
                className={`h-8 rounded-lg border transition-all flex items-center justify-center font-mono text-xs font-bold ${
                  active
                    ? pipActiveBg
                    : 'bg-slate-900/75 border-white/8 text-slate-600'
                }`}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Point Breakdown Bars */}
      <div className="space-y-2">
        {breakdownRows.map((row) => {
          const pct = Math.min(100, Math.round((row.value / totalBreakdown) * 100));
          return (
            <div key={row.label} className="flex items-center gap-3 text-xs">
              <span className="w-14 text-slate-400 font-medium">{row.label}</span>
              <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barFill} transition-all duration-300`}
                  style={{ width: `${row.value === 0 ? 0 : Math.max(6, pct)}%` }}
                />
              </div>
              <span className="w-7 text-right font-mono font-semibold tabular-nums text-slate-200">
                {row.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* Timeout & Review Controls */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => onTriggerTimeout(team.id)}
          disabled={disabled || team.timeoutsLeft <= 0}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-colors whitespace-nowrap"
        >
          <Timer className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span>Timeout ({team.timeoutsLeft})</span>
        </button>
        <button
          type="button"
          onClick={() => onTriggerReview(team.id, true)}
          disabled={disabled || team.reviewsLeft <= 0}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-colors whitespace-nowrap"
        >
          <Tv className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
          <span>Review ({team.reviewsLeft})</span>
        </button>
      </div>

      {doOrDie && (
        <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 pt-1">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Do-or-Die raid active — must score or concede 1 point</span>
        </div>
      )}
    </section>
  );
}
