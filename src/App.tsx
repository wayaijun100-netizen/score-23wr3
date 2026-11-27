import { useCallback, useEffect, useState } from 'react';
import { Minimize2 } from 'lucide-react';
import { BroadcastBug } from './components/BroadcastBug';
import { EventStinger, type BroadcastStinger } from './components/EventStinger';
import { MatchControlStrip } from './components/MatchControlStrip';
import { MatchSetupModal } from './components/MatchSetupModal';
import { PlayByPlayFeed } from './components/PlayByPlayFeed';
import { RaidConsole } from './components/RaidConsole';
import { RulesModal } from './components/RulesModal';
import { TeamPanel } from './components/TeamPanel';
import { TopBar } from './components/TopBar';
import {
  advanceMatchPhase,
  applyManualAdjust,
  applyRaidAction,
  createInitialMatch,
  getOpponentId,
  isDoOrDieRaid,
  isSuperTackleActive,
  switchRaidingTeam,
  tickMatchClock,
  tickRaidClock,
  triggerReview,
  triggerTimeout,
  undoLastAction,
} from './engine/kabaddiRules';
import type { MatchState, RaidActionType, TeamId } from './types/kabaddi';

function buildDefaultMatch() {
  return createInitialMatch({
    teamA: { name: 'Bengaluru Bulls', shortCode: 'BLR', color: '#E52C40' },
    teamB: { name: 'Jaipur Pink Panthers', shortCode: 'JPP', color: '#287CDB' },
  });
}

export default function App() {
  const [match, setMatch] = useState<MatchState>(() => buildDefaultMatch());
  const [isBroadcastMode, setIsBroadcastMode] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [stinger, setStinger] = useState<BroadcastStinger | null>(null);
  const [bugRefreshKey, setBugRefreshKey] = useState(0);

  const triggerStinger = useCallback(
    (title: string, subtitle: string, tone: BroadcastStinger['tone']) => {
      setStinger({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle,
        tone,
      });
    },
    []
  );

  useEffect(() => {
    if (!stinger) return;
    const timeout = window.setTimeout(() => setStinger(null), 2400);
    return () => window.clearTimeout(timeout);
  }, [stinger]);

  useEffect(() => {
    if (!match.isMatchClockRunning && !match.isRaidClockRunning) return;
    const interval = window.setInterval(() => {
      setMatch((prev) => {
        let next = prev;
        if (prev.isMatchClockRunning) {
          next = tickMatchClock(next);
        }
        if (prev.isRaidClockRunning) {
          next = tickRaidClock(next);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [match.isMatchClockRunning, match.isRaidClockRunning]);

  const handleRaidAction = useCallback(
    (action: RaidActionType) => {
      setMatch((prev) => {
        const next = applyRaidAction(prev, action);
        if (next === prev) return prev;
        const latestLog = next.logs[0];
        if (latestLog) {
          const tone: BroadcastStinger['tone'] =
            latestLog.isAllOut || latestLog.isSuperTackle || latestLog.pointsAwarded >= 3
              ? 'gold'
              : latestLog.scoringTeam === 'A'
                ? 'red'
                : latestLog.scoringTeam === 'B'
                  ? 'blue'
                  : 'gold';

          if (
            latestLog.isAllOut ||
            latestLog.isSuperTackle ||
            latestLog.pointsAwarded >= 2 ||
            latestLog.isDoOrDie
          ) {
            triggerStinger(latestLog.label, latestLog.detail, tone);
          }
        }
        return next;
      });
    },
    [triggerStinger]
  );

  const handleManualAdjust = useCallback(
    (
      teamId: TeamId,
      field: 'score' | 'onMat' | 'emptyRaidStreak',
      delta: number
    ) => {
      setMatch((prev) => applyManualAdjust(prev, teamId, field, delta));
    },
    []
  );

  const handleTriggerTimeout = useCallback(
    (teamId: TeamId) => {
      setMatch((prev) => {
        const next = triggerTimeout(prev, teamId);
        if (next !== prev) {
          triggerStinger(
            'Official Timeout',
            `${next.teams[teamId].name} (${next.teams[teamId].timeoutsLeft} left)`,
            teamId === 'A' ? 'red' : 'blue'
          );
        }
        return next;
      });
    },
    [triggerStinger]
  );

  const handleTriggerReview = useCallback(
    (teamId: TeamId, retained: boolean) => {
      setMatch((prev) => {
        const next = triggerReview(prev, teamId, retained);
        if (next !== prev) {
          triggerStinger(
            'TV Review',
            `${next.teams[teamId].name} — Official Review`,
            teamId === 'A' ? 'red' : 'blue'
          );
        }
        return next;
      });
    },
    [triggerStinger]
  );

  const handleToggleMatchClock = useCallback(() => {
    setMatch((prev) => {
      if (prev.phase === 'HALF_TIME' || prev.phase === 'FULL_TIME') return prev;
      return { ...prev, isMatchClockRunning: !prev.isMatchClockRunning };
    });
  }, []);

  const handleToggleRaidClock = useCallback(() => {
    setMatch((prev) => {
      if (prev.phase === 'HALF_TIME' || prev.phase === 'FULL_TIME') return prev;
      return { ...prev, isRaidClockRunning: !prev.isRaidClockRunning };
    });
  }, []);

  const handleResetRaidClock = useCallback(() => {
    setMatch((prev) => ({
      ...prev,
      raidClockSeconds: prev.config.raidDurationSeconds,
      isRaidClockRunning: false,
    }));
  }, []);

  const handleSwitchRaider = useCallback(() => {
    setMatch((prev) => switchRaidingTeam(prev));
  }, []);

  const handleUndo = useCallback(() => {
    setMatch((prev) => undoLastAction(prev));
  }, []);

  const handleAdvancePhase = useCallback(() => {
    setMatch((prev) => {
      const next = advanceMatchPhase(prev);
      if (next !== prev && next.logs[0]) {
        triggerStinger(next.logs[0].label, next.logs[0].detail, 'gold');
      }
      return next;
    });
  }, [triggerStinger]);

  const handleResetMatch = useCallback(() => {
    setMatch((prev) =>
      createInitialMatch({
        teamA: {
          name: prev.teams.A.name,
          shortCode: prev.teams.A.shortCode,
          color: prev.teams.A.color,
        },
        teamB: {
          name: prev.teams.B.name,
          shortCode: prev.teams.B.shortCode,
          color: prev.teams.B.color,
        },
        config: prev.config,
      })
    );
    setStinger(null);
    setBugRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (event.key === 'Escape' && isBroadcastMode) {
        setIsBroadcastMode(false);
      } else if ((event.key === 'z' || event.key === 'Z') && !isSetupOpen && !isRulesOpen) {
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBroadcastMode, isSetupOpen, isRulesOpen, handleUndo]);

  const raidingTeamId = match.raidingTeam;
  const defendingTeamId = getOpponentId(raidingTeamId);
  const raider = match.teams[raidingTeamId];
  const defender = match.teams[defendingTeamId];
  const doOrDieActive = isDoOrDieRaid(raider);
  const superTackleActive = isSuperTackleActive(defender);
  const isBreakOrEnd = match.phase === 'HALF_TIME' || match.phase === 'FULL_TIME';

  if (isBroadcastMode) {
    return (
      <main className="relative min-h-screen bg-[#04060a] text-slate-100 arena-mat-grid flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 44%, rgba(30, 41, 59, 0.34) 0%, rgba(4, 6, 10, 0.86) 72%, rgba(2, 4, 8, 0.98) 100%)',
          }}
        />
        <div className="relative z-10 w-full flex flex-col items-center justify-center gap-3">
          <BroadcastBug
            key={`broadcast-${bugRefreshKey}`}
            teamA={match.teams.A}
            teamB={match.teams.B}
            phase={match.phase}
            raidClockSeconds={match.raidClockSeconds}
            raidDurationSeconds={match.config.raidDurationSeconds}
            matchClockSeconds={match.matchClockSeconds}
            raidingTeam={match.raidingTeam}
            isDoOrDie={doOrDieActive}
            isSuperTackle={superTackleActive}
            isRaidClockRunning={match.isRaidClockRunning}
          />
          <EventStinger stinger={stinger} />
        </div>
        <button
          type="button"
          onClick={() => setIsBroadcastMode(false)}
          className="fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/15 bg-[#0b101b]/85 backdrop-blur-md text-xs font-semibold text-slate-200 hover:bg-white/15 transition-colors"
        >
          <Minimize2 className="h-4 w-4" aria-hidden="true" />
          <span>Exit Broadcast View</span>
        </button>
      </main>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#04060a] text-slate-100 arena-mat-grid flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 55% at 50% 18%, rgba(30, 41, 59, 0.32) 0%, rgba(4, 6, 10, 0.88) 70%, rgba(2, 4, 8, 0.98) 100%)',
        }}
      />

      <TopBar
        onOpenSetup={() => setIsSetupOpen(true)}
        onOpenRules={() => setIsRulesOpen(true)}
        onToggleBroadcastMode={() => setIsBroadcastMode(true)}
        onResetMatch={handleResetMatch}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center gap-4 px-4 py-4 sm:px-6">
        {/* Hero Scoreboard Stage */}
        <div className="relative w-full flex flex-col items-center">
          <BroadcastBug
            key={`console-${bugRefreshKey}`}
            teamA={match.teams.A}
            teamB={match.teams.B}
            phase={match.phase}
            raidClockSeconds={match.raidClockSeconds}
            raidDurationSeconds={match.config.raidDurationSeconds}
            matchClockSeconds={match.matchClockSeconds}
            raidingTeam={match.raidingTeam}
            isDoOrDie={doOrDieActive}
            isSuperTackle={superTackleActive}
            isRaidClockRunning={match.isRaidClockRunning}
          />
          <EventStinger stinger={stinger} />
        </div>

        {/* Clock & Match Flow Strip */}
        <MatchControlStrip
          phase={match.phase}
          matchClockSeconds={match.matchClockSeconds}
          raidClockSeconds={match.raidClockSeconds}
          raidDurationSeconds={match.config.raidDurationSeconds}
          isMatchClockRunning={match.isMatchClockRunning}
          isRaidClockRunning={match.isRaidClockRunning}
          raidingTeam={match.raidingTeam}
          raidCount={match.raidCount}
          canUndo={match.undoStack.length > 0}
          teams={match.teams}
          onToggleMatchClock={handleToggleMatchClock}
          onToggleRaidClock={handleToggleRaidClock}
          onResetRaidClock={handleResetRaidClock}
          onSwitchRaider={handleSwitchRaider}
          onUndo={handleUndo}
          onAdvancePhase={handleAdvancePhase}
        />

        {/* 3-Column Tactical Deck */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-4 flex flex-col">
            <TeamPanel
              team={match.teams.A}
              opponent={match.teams.B}
              isRaiding={match.raidingTeam === 'A'}
              disabled={isBreakOrEnd}
              onManualAdjust={handleManualAdjust}
              onTriggerTimeout={handleTriggerTimeout}
              onTriggerReview={handleTriggerReview}
            />
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <RaidConsole
              phase={match.phase}
              raider={raider}
              defender={defender}
              onRaidAction={handleRaidAction}
            />
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <TeamPanel
              team={match.teams.B}
              opponent={match.teams.A}
              isRaiding={match.raidingTeam === 'B'}
              disabled={isBreakOrEnd}
              onManualAdjust={handleManualAdjust}
              onTriggerTimeout={handleTriggerTimeout}
              onTriggerReview={handleTriggerReview}
            />
          </div>
        </div>

        {/* Analytics & Play-by-Play Log */}
        <PlayByPlayFeed
          logs={match.logs}
          teamA={match.teams.A}
          teamB={match.teams.B}
        />
      </main>

      <MatchSetupModal
        isOpen={isSetupOpen}
        initialValues={{
          teamAName: match.teams.A.name,
          teamAShort: match.teams.A.shortCode,
          teamBName: match.teams.B.name,
          teamBShort: match.teams.B.shortCode,
          halfMinutes: Math.round(match.config.halfDurationSeconds / 60),
          raidSeconds: match.config.raidDurationSeconds,
        }}
        onClose={() => setIsSetupOpen(false)}
        onApply={(values) => {
          setMatch(
            createInitialMatch({
              teamA: {
                name: values.teamAName,
                shortCode: values.teamAShort,
                color: '#E52C40',
              },
              teamB: {
                name: values.teamBName,
                shortCode: values.teamBShort,
                color: '#287CDB',
              },
              config: {
                halfDurationSeconds: values.halfMinutes * 60,
                raidDurationSeconds: values.raidSeconds,
                autoSwitchRaider: true,
              },
            })
          );
          setIsSetupOpen(false);
          setBugRefreshKey((k) => k + 1);
          triggerStinger(
            'Match Configured',
            `${values.teamAShort} vs ${values.teamBShort}`,
            'gold'
          );
        }}
      />

      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </div>
  );
}
