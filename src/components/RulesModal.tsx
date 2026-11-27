import { useEffect } from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const KABADDI_RULES = [
  {
    title: 'Touch & Super Raid',
    summary:
      'Each defender tagged and left out on a successful raid awards +1 point and revives 1 player for the raiding team. Scoring 3 or more points in a single raid counts as a Super Raid.',
  },
  {
    title: 'Bonus Line (6+ Defenders)',
    summary:
      'Crossing the bonus line cleanly is only awarded when the defending side starts the raid with 6 or 7 players on the mat (+1 point, does not eliminate a defender).',
  },
  {
    title: 'Super Tackle (3 or Fewer Defenders)',
    summary:
      'When the defending team has 3 or fewer active players on the mat, tackling the raider awards +2 points instead of +1.',
  },
  {
    title: 'Do-or-Die Raid',
    summary:
      'After 2 consecutive empty raids by a team, their 3rd raid becomes Do-or-Die. If the raider fails to score any touch or bonus point, the defending team earns +1 point and the raider is out.',
  },
  {
    title: 'All-Out (Lona +2 Bonus)',
    summary:
      'Eliminating the last defending player on the mat triggers an All-Out, awarding +2 bonus Lona points and reviving all 7 players onto the mat.',
  },
];

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0b101b] p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <h2
            id="rules-modal-title"
            className="font-display text-2xl font-extrabold italic tracking-wide text-white"
          >
            Official Kabaddi Scoring Rules
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules reference"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-white/8">
          {KABADDI_RULES.map((rule) => (
            <div key={rule.title} className="py-3.5">
              <h3 className="text-sm font-bold text-white">{rule.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {rule.summary}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 rounded-xl bg-white text-sm font-bold text-slate-950 hover:bg-slate-200"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
