import { BookOpen, MonitorPlay, RotateCcw, SlidersHorizontal } from 'lucide-react';

interface TopBarProps {
  onOpenSetup: () => void;
  onOpenRules: () => void;
  onToggleBroadcastMode: () => void;
  onResetMatch: () => void;
}

export function TopBar({
  onOpenSetup,
  onOpenRules,
  onToggleBroadcastMode,
  onResetMatch,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/10 bg-[#060911]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <span className="font-display text-lg sm:text-2xl font-extrabold italic tracking-wide text-white whitespace-nowrap shrink-0">
          MATSIDE KABADDI
        </span>

        {/* Zone 2: Concise Navigation / View Actions */}
        <nav
          aria-label="Console actions"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={onToggleBroadcastMode}
            className="inline-flex items-center gap-2 py-2 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <MonitorPlay className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Broadcast View</span>
          </button>
          <button
            type="button"
            onClick={onOpenSetup}
            className="inline-flex items-center gap-2 py-2 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Match Setup</span>
          </button>
          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center gap-2 py-2 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-4 w-4 text-rose-400" aria-hidden="true" />
            <span>Official Rules</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleBroadcastMode}
            aria-label="Broadcast View"
            className="md:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <MonitorPlay className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenSetup}
            aria-label="Match Setup"
            className="md:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4 text-sky-400" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onResetMatch}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 sm:px-4 py-2 rounded-lg border border-white/15 bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset Match</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
