import { useState } from 'react';
import { formatMatchClock, getPhaseLabel } from '../engine/kabaddiRules';
import type { PlayLogEntry, TeamState } from '../types/kabaddi';

interface PlayByPlayFeedProps {
  logs: PlayLogEntry[];
  teamA: TeamState;
  teamB: TeamState;
}

type LogFilter = 'all' | 'scoring' | 'highlights';

export function PlayByPlayFeed({ logs, teamA, teamB }: PlayByPlayFeedProps) {
  const [filter, setFilter] = useState<LogFilter>('all');

  const filteredLogs = logs.filter((entry) => {
    if (filter === 'scoring') return entry.pointsAwarded > 0;
    if (filter === 'highlights') {
      return entry.isAllOut || entry.isSuperTackle || entry.pointsAwarded >= 3;
    }
    return true;
  });

  const comparisonRows = [
    { label: 'Raid Points', a: teamA.breakdown.raid, b: teamB.breakdown.raid },
    { label: 'Tackle Points', a: teamA.breakdown.tackle, b: teamB.breakdown.tackle },
    { label: 'Bonus Points', a: teamA.breakdown.bonus, b: teamB.breakdown.bonus },
    { label: 'All-Out Lona', a: teamA.breakdown.allOut, b: teamB.breakdown.allOut },
  ];

  return (
    <section
      aria-label="Match analytics and play-by-play feed"
      className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4"
    >
      {/* Head-to-Head Scoring Comparison */}
      <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0b101b]/90 backdrop-blur-xl p-5 shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/8">
          <h3 className="font-display text-xl font-extrabold italic tracking-wide text-white">
            Scoring Breakdown
          </h3>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="text-rose-400">{teamA.shortCode}</span>
            <span className="text-slate-600" aria-hidden="true">
              vs
            </span>
            <span className="text-sky-400">{teamB.shortCode}</span>
          </div>
        </div>

        <div className="mt-4 space-y-3.5">
          {comparisonRows.map((row) => {
            const hasPoints = row.a > 0 || row.b > 0;
            const total = Math.max(1, row.a + row.b);
            const pctA = Math.round((row.a / total) * 100);
            const pctB = 100 - pctA;

            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="font-mono tabular-nums text-rose-300">{row.a}</span>
                  <span className="text-slate-300">{row.label}</span>
                  <span className="font-mono tabular-nums text-sky-300">{row.b}</span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800/80">
                  {hasPoints && (
                    <>
                      <div
                        className="bg-rose-500/85 transition-all duration-300"
                        style={{ width: `${pctA}%` }}
                      />
                      <div
                        className="bg-sky-500/85 transition-all duration-300"
                        style={{ width: `${pctB}%` }}
                      />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Play-by-Play Feed */}
      <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0b101b]/90 backdrop-blur-xl p-5 shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/8">
          <h3 className="font-display text-xl font-extrabold italic tracking-wide text-white">
            Play-by-Play Log
          </h3>

          <div
            role="group"
            aria-label="Filter play-by-play entries"
            className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1 border border-white/8"
          >
            {(
              [
                { id: 'all', label: 'All Plays' },
                { id: 'scoring', label: 'Scoring' },
                { id: 'highlights', label: 'Big Plays' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            {logs.length === 0
              ? 'No raids recorded yet. Use the Raid Scoring Deck above to log the opening raid.'
              : 'No plays match this filter yet.'}
          </div>
        ) : (
          <ul className="mt-3 max-h-[220px] overflow-y-auto divide-y divide-white/6 pr-1">
            {filteredLogs.map((entry) => {
              const scoreAccent =
                entry.scoringTeam === 'A'
                  ? 'text-rose-400'
                  : entry.scoringTeam === 'B'
                    ? 'text-sky-400'
                    : 'text-slate-300';

              return (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-semibold ${scoreAccent}`}>
                        {entry.label}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-300 truncate">{entry.detail}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                      Raid #{entry.raidNumber} · {getPhaseLabel(entry.phase)} ·{' '}
                      {formatMatchClock(entry.clockSecondsRemaining)}
                    </div>
                  </div>

                  <div className="font-mono text-xs font-bold tabular-nums text-slate-200 shrink-0">
                    {entry.scoreSnapshot.A} - {entry.scoreSnapshot.B}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
