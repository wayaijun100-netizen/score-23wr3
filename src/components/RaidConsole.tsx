import { Flame, Shield, Sparkles, Zap } from 'lucide-react';
import {
  isBonusActive,
  isDoOrDieRaid,
  isSuperTackleActive,
} from '../engine/kabaddiRules';
import type { MatchPhase, RaidActionType, TeamState } from '../types/kabaddi';

interface RaidConsoleProps {
  phase: MatchPhase;
  raider: TeamState;
  defender: TeamState;
  onRaidAction: (action: RaidActionType) => void;
}

export function RaidConsole({
  phase,
  raider,
  defender,
  onRaidAction,
}: RaidConsoleProps) {
  const disabled = phase === 'HALF_TIME' || phase === 'FULL_TIME';
  const bonusAvailable = isBonusActive(defender);
  const superTackleActive = isSuperTackleActive(defender);
  const doOrDieActive = isDoOrDieRaid(raider);

  const isRedRaiding = raider.id === 'A';
  const raiderAccent = isRedRaiding ? 'text-rose-400' : 'text-sky-400';
  const defenderAccent = isRedRaiding ? 'text-sky-400' : 'text-rose-400';

  return (
    <section
      aria-label="Live raid scoring console"
      className="h-full flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-[#0d1320]/95 backdrop-blur-xl p-4 sm:p-5 shadow-[0_18px_40px_rgba(0,0,0,0.52)]"
    >
      {/* Active Matchup & Tactical Callout */}
      <div>
        <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Raid Scoring Deck</span>
          <span>
            {doOrDieActive
              ? 'Do-or-Die Raid'
              : superTackleActive
                ? 'Super Tackle Zone'
                : bonusAvailable
                  ? 'Bonus Line Active'
                  : 'Standard Raid'}
          </span>
        </div>

        <div className="mt-1.5 flex items-baseline gap-1.5 font-display text-lg sm:text-xl font-extrabold italic tracking-wide text-white min-w-0">
          <span className={`${raiderAccent} truncate`}>{raider.name}</span>
          <span className="text-xs not-italic font-sans font-semibold text-slate-400 shrink-0">
            vs
          </span>
          <span className={`${defenderAccent} truncate`}>{defender.name}</span>
        </div>

        {/* Dynamic Rule Alerts */}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
          {doOrDieActive && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              3rd Empty Raid = Defender +1
            </span>
          )}
          {superTackleActive && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              {defender.onMat} Defenders Left (+2 Tackle)
            </span>
          )}
          {!superTackleActive && !doOrDieActive && (
            <span className="text-slate-400">
              {bonusAvailable
                ? '6+ defenders on mat — Bonus point available'
                : `${defender.onMat} defenders on mat — Bonus locked`}
            </span>
          )}
        </div>
      </div>

      {/* Raider Scoring Actions */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Raider Outcomes ({raider.shortCode})
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onRaidAction('TOUCH_1')}
            disabled={disabled || defender.onMat < 1}
            className="min-h-[44px] px-3 rounded-xl border border-white/15 bg-white/10 text-sm font-bold text-white hover:bg-white/18 active:scale-[0.99] disabled:opacity-35 transition-all whitespace-nowrap"
          >
            Touch +1
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('TOUCH_2')}
            disabled={disabled || defender.onMat < 1}
            className="min-h-[44px] px-3 rounded-xl border border-white/15 bg-white/10 text-sm font-bold text-white hover:bg-white/18 active:scale-[0.99] disabled:opacity-35 transition-all whitespace-nowrap"
          >
            Touch +2
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('SUPER_RAID_3')}
            disabled={disabled || defender.onMat < 3}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-amber-400/35 bg-amber-400/14 text-sm font-bold text-amber-200 hover:bg-amber-400/22 active:scale-[0.99] disabled:opacity-30 transition-all whitespace-nowrap"
          >
            <Zap className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Super Raid +3</span>
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('SUPER_RAID_4')}
            disabled={disabled || defender.onMat < 4}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-amber-400/35 bg-amber-400/14 text-sm font-bold text-amber-200 hover:bg-amber-400/22 active:scale-[0.99] disabled:opacity-30 transition-all whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Super Raid +4</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onRaidAction('BONUS_1')}
            disabled={disabled || !bonusAvailable}
            className="min-h-[44px] px-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/12 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-30 transition-all whitespace-nowrap"
          >
            Bonus +1
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('TOUCH_1_BONUS')}
            disabled={disabled || !bonusAvailable || defender.onMat < 1}
            className="min-h-[44px] px-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/12 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-30 transition-all whitespace-nowrap"
          >
            Touch+Bonus +2
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('TOUCH_2_BONUS')}
            disabled={disabled || !bonusAvailable || defender.onMat < 2}
            className="min-h-[44px] px-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/12 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-30 transition-all whitespace-nowrap"
          >
            2T+Bonus +3
          </button>
        </div>
      </div>

      {/* Defense & Raid End Outcomes */}
      <div className="space-y-2 pt-2 border-t border-white/10">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Defense & Raid Resolution ({defender.shortCode})
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onRaidAction('TACKLE')}
            disabled={disabled}
            className={`min-h-[44px] px-3 rounded-xl border text-sm font-bold active:scale-[0.99] disabled:opacity-35 transition-all whitespace-nowrap ${
              superTackleActive
                ? 'border-amber-400/50 bg-amber-400/20 text-amber-100 hover:bg-amber-400/28'
                : 'border-sky-400/35 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25'
            }`}
          >
            {superTackleActive ? 'Super Tackle (+2)' : 'Tackle (+1)'}
          </button>

          <button
            type="button"
            onClick={() => onRaidAction('EMPTY_RAID')}
            disabled={disabled}
            className={`min-h-[44px] px-3 rounded-xl border text-sm font-bold active:scale-[0.99] disabled:opacity-35 transition-all whitespace-nowrap ${
              doOrDieActive
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30'
                : 'border-white/15 bg-white/6 text-slate-200 hover:bg-white/12'
            }`}
          >
            {doOrDieActive ? 'Do-or-Die Fail (+1)' : 'Empty Raid'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onRaidAction('RAIDER_SELF_OUT')}
            disabled={disabled}
            className="min-h-[44px] px-2.5 rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-all whitespace-nowrap"
          >
            Self Out (+1)
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('TECH_POINT_RAIDER')}
            disabled={disabled}
            className="min-h-[44px] px-2.5 rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-all whitespace-nowrap"
          >
            Tech {raider.shortCode} +1
          </button>
          <button
            type="button"
            onClick={() => onRaidAction('TECH_POINT_DEFENDER')}
            disabled={disabled}
            className="min-h-[44px] px-2.5 rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-all whitespace-nowrap"
          >
            Tech {defender.shortCode} +1
          </button>
        </div>
      </div>
    </section>
  );
}
