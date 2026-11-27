import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

interface MatchSetupValues {
  teamAName: string;
  teamAShort: string;
  teamBName: string;
  teamBShort: string;
  halfMinutes: number;
  raidSeconds: number;
}

interface MatchSetupModalProps {
  isOpen: boolean;
  initialValues: MatchSetupValues;
  onClose: () => void;
  onApply: (values: MatchSetupValues) => void;
}

const MATCH_PRESETS = [
  {
    label: 'Bengaluru Bulls vs Jaipur Pink Panthers',
    teamAName: 'Bengaluru Bulls',
    teamAShort: 'BLR',
    teamBName: 'Jaipur Pink Panthers',
    teamBShort: 'JPP',
  },
  {
    label: 'Patna Pirates vs Puneri Paltan',
    teamAName: 'Patna Pirates',
    teamAShort: 'PAT',
    teamBName: 'Puneri Paltan',
    teamBShort: 'PUN',
  },
  {
    label: 'U Mumba vs Tamil Thalaivas',
    teamAName: 'U Mumba',
    teamAShort: 'MUM',
    teamBName: 'Tamil Thalaivas',
    teamBShort: 'TAM',
  },
  {
    label: 'Dabang Delhi K.C. vs Haryana Steelers',
    teamAName: 'Dabang Delhi K.C.',
    teamAShort: 'DEL',
    teamBName: 'Haryana Steelers',
    teamBShort: 'HAR',
  },
];

export function MatchSetupModal({
  isOpen,
  initialValues,
  onClose,
  onApply,
}: MatchSetupModalProps) {
  const [form, setForm] = useState<MatchSetupValues>(initialValues);

  useEffect(() => {
    if (isOpen) {
      setForm(initialValues);
    }
  }, [isOpen, initialValues]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onApply({
      teamAName: form.teamAName.trim() || 'Team A',
      teamAShort: (form.teamAShort.trim() || 'TMA').toUpperCase().slice(0, 4),
      teamBName: form.teamBName.trim() || 'Team B',
      teamBShort: (form.teamBShort.trim() || 'TMB').toUpperCase().slice(0, 4),
      halfMinutes: form.halfMinutes,
      raidSeconds: form.raidSeconds,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-setup-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b101b] p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <h2
            id="match-setup-title"
            className="font-display text-2xl font-extrabold italic tracking-wide text-white"
          >
            Match Setup
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close match setup"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Quick Presets */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Quick Matchup Presets
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MATCH_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      teamAName: preset.teamAName,
                      teamAShort: preset.teamAShort,
                      teamBName: preset.teamBName,
                      teamBShort: preset.teamBShort,
                    }))
                  }
                  className="text-left px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:border-white/20 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Team Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Red Wing (Team A)
              </div>
              <label className="block text-xs font-medium text-slate-300">
                Team Name
                <input
                  type="text"
                  maxLength={28}
                  value={form.teamAName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, teamAName: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060911] px-3 py-2 text-sm text-white focus:border-rose-400 focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-slate-300">
                Short Code
                <input
                  type="text"
                  maxLength={4}
                  value={form.teamAShort}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      teamAShort: e.target.value.toUpperCase(),
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060911] px-3 py-2 font-mono text-sm uppercase text-white focus:border-rose-400 focus:outline-none"
                />
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Blue Wing (Team B)
              </div>
              <label className="block text-xs font-medium text-slate-300">
                Team Name
                <input
                  type="text"
                  maxLength={28}
                  value={form.teamBName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, teamBName: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060911] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-slate-300">
                Short Code
                <input
                  type="text"
                  maxLength={4}
                  value={form.teamBShort}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      teamBShort: e.target.value.toUpperCase(),
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060911] px-3 py-2 font-mono text-sm uppercase text-white focus:border-sky-400 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Clock Durations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Half Duration
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[10, 15, 20].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, halfMinutes: mins }))
                    }
                    className={`min-h-[42px] rounded-lg border text-xs font-bold transition-colors ${
                      form.halfMinutes === mins
                        ? 'border-white bg-white text-slate-950'
                        : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {mins} Min
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Raid Clock
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[20, 30].map((secs) => (
                  <button
                    key={secs}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, raidSeconds: secs }))
                    }
                    className={`min-h-[42px] rounded-lg border text-xs font-bold transition-colors ${
                      form.raidSeconds === secs
                        ? 'border-amber-300 bg-amber-300 text-slate-950'
                        : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {secs} Seconds
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-white text-sm font-bold text-slate-950 hover:bg-slate-200"
            >
              Start Match
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
