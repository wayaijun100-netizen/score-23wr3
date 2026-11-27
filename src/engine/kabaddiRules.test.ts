import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceMatchPhase,
  applyManualAdjust,
  applyRaidAction,
  createInitialMatch,
  formatMatchClock,
  isBonusActive,
  isDoOrDieRaid,
  isSuperTackleActive,
  triggerTimeout,
  undoLastAction,
} from './kabaddiRules';

test('touch point increments raider score, drops defender on-mat, and switches raider', () => {
  const initial = createInitialMatch();
  const next = applyRaidAction(initial, 'TOUCH_1');

  assert.equal(next.teams.A.score, 1);
  assert.equal(next.teams.A.breakdown.raid, 1);
  assert.equal(next.teams.B.onMat, 6);
  assert.equal(next.teams.A.onMat, 7);
  assert.equal(next.raidingTeam, 'B');
  assert.equal(next.logs.length, 1);
  assert.equal(next.logs[0].pointsAwarded, 1);
});

test('bonus point requires 6+ defenders and does not reduce defender on-mat count', () => {
  let match = createInitialMatch();
  // Reduce Team B to 6 players on mat (still bonus eligible)
  match = applyRaidAction(match, 'TOUCH_1'); // A scores 1, B=6, now B raids
  match = applyRaidAction(match, 'EMPTY_RAID'); // B empty 1, now A raids
  assert.equal(isBonusActive(match.teams.B), true);

  match = applyRaidAction(match, 'BONUS_1'); // A gets +1 bonus, B stays at 6
  assert.equal(match.teams.A.score, 2);
  assert.equal(match.teams.A.breakdown.bonus, 1);
  assert.equal(match.teams.B.onMat, 6);

  // Drop B to 5 defenders -> Bonus is now inactive
  match = applyManualAdjust(match, 'B', 'onMat', -1);
  assert.equal(match.teams.B.onMat, 5);
  assert.equal(isBonusActive(match.teams.B), false);

  const blocked = applyRaidAction({ ...match, raidingTeam: 'A' }, 'BONUS_1');
  assert.equal(blocked.teams.A.score, 2);
});

test('do-or-die triggers after 2 empty raids and awards 1 point to defender if failed', () => {
  let match = createInitialMatch({ config: { autoSwitchRaider: false } });

  match = applyRaidAction(match, 'EMPTY_RAID');
  assert.equal(match.teams.A.emptyRaidStreak, 1);
  assert.equal(isDoOrDieRaid(match.teams.A), false);

  match = applyRaidAction(match, 'EMPTY_RAID');
  assert.equal(match.teams.A.emptyRaidStreak, 2);
  assert.equal(isDoOrDieRaid(match.teams.A), true);

  // 3rd consecutive empty raid fails Do-or-Die
  match = applyRaidAction(match, 'EMPTY_RAID');
  assert.equal(match.teams.A.emptyRaidStreak, 0);
  assert.equal(match.teams.B.score, 1);
  assert.equal(match.teams.B.breakdown.tackle, 1);
  assert.equal(match.teams.A.onMat, 6);
  assert.equal(match.logs[0].isDoOrDie, true);
});

test('super tackle activates at 3 or fewer defenders and awards 2 points', () => {
  let match = createInitialMatch();
  match = applyManualAdjust(match, 'B', 'onMat', -4); // Team B has 3 players on mat
  assert.equal(match.teams.B.onMat, 3);
  assert.equal(isSuperTackleActive(match.teams.B), true);

  // A raids into B's 3 defenders and gets tackled
  match = applyRaidAction(match, 'TACKLE');
  assert.equal(match.teams.B.score, 2);
  assert.equal(match.teams.B.breakdown.tackle, 2);
  assert.equal(match.teams.B.onMat, 4); // 1 defender revived!
  assert.equal(match.teams.A.onMat, 6);
  assert.equal(match.logs[0].isSuperTackle, true);
});

test('all-out awards +2 lona bonus, increments all-out counters, and revives all 7 defenders', () => {
  let match = createInitialMatch({ config: { autoSwitchRaider: false } });
  match = applyManualAdjust(match, 'B', 'onMat', -5); // Team B has 2 defenders left

  match = applyRaidAction(match, 'TOUCH_2');
  assert.equal(match.teams.A.score, 4); // 2 touch + 2 All-Out Lona
  assert.equal(match.teams.A.breakdown.raid, 2);
  assert.equal(match.teams.A.breakdown.allOut, 2);
  assert.equal(match.teams.A.allOutsInflicted, 1);
  assert.equal(match.teams.B.allOutsConceded, 1);
  assert.equal(match.teams.B.onMat, 7); // Revived all 7
  assert.equal(match.logs[0].isAllOut, true);
});

test('undo restores exact prior state across scoring and timeouts', () => {
  let match = createInitialMatch();
  match = applyRaidAction(match, 'SUPER_RAID_3');
  assert.equal(match.teams.A.score, 3);
  assert.equal(match.teams.B.onMat, 4);

  match = triggerTimeout(match, 'B');
  assert.equal(match.teams.B.timeoutsLeft, 1);

  match = undoLastAction(match);
  assert.equal(match.teams.B.timeoutsLeft, 2);
  assert.equal(match.teams.A.score, 3);

  match = undoLastAction(match);
  assert.equal(match.teams.A.score, 0);
  assert.equal(match.teams.B.onMat, 7);
  assert.equal(match.raidingTeam, 'A');
  assert.equal(match.logs.length, 0);
});

test('half transitions reset half clock and timeouts while preserving score', () => {
  let match = createInitialMatch();
  match = applyRaidAction(match, 'TOUCH_2');
  match = triggerTimeout(match, 'A');
  assert.equal(match.teams.A.timeoutsLeft, 1);

  match = advanceMatchPhase(match); // HALF_TIME
  assert.equal(match.phase, 'HALF_TIME');

  match = advanceMatchPhase(match); // SECOND_HALF
  assert.equal(match.phase, 'SECOND_HALF');
  assert.equal(match.teams.A.score, 2);
  assert.equal(match.teams.A.timeoutsLeft, 2);
  assert.equal(formatMatchClock(match.matchClockSeconds), '20:00');
});
