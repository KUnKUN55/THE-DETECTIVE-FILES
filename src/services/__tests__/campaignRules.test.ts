import { describe, expect, it } from 'vitest';
import { ALL_CASES_LIST, CAMPAIGN_ORDER } from '../../data/cases';
import { CASE_01_LOCKED_ROOM } from '../../data/cases/case01';
import { CaseProgressState } from '../../types/game';
import { DEFAULT_PRESSURE_EVENTS, getCaseLockStatus, getDuePressureEvents } from '../caseEngine';

const progress = (caseId: string, closed: boolean): CaseProgressState =>
  ({ caseId, closed } as unknown as CaseProgressState);

describe('Campaign case gating', () => {
  const [c1, c2, c3] = CAMPAIGN_ORDER;

  it('opens only the first case on a fresh save', () => {
    expect(getCaseLockStatus(c1, CAMPAIGN_ORDER, {}, false).unlocked).toBe(true);
    const second = getCaseLockStatus(c2, CAMPAIGN_ORDER, {}, false);
    expect(second.unlocked).toBe(false);
    expect(second.requiredCaseId).toBe(c1);
  });

  it('opens the next case after the previous one is closed, and no further', () => {
    const cases = { [c1]: progress(c1, true) };
    expect(getCaseLockStatus(c2, CAMPAIGN_ORDER, cases, false).unlocked).toBe(true);
    expect(getCaseLockStatus(c3, CAMPAIGN_ORDER, cases, false).unlocked).toBe(false);
  });

  it('keeps a case open when it already has saved progress (older saves)', () => {
    const cases = { [c3]: progress(c3, false) };
    expect(getCaseLockStatus(c3, CAMPAIGN_ORDER, cases, false).unlocked).toBe(true);
  });

  it('opens every case in free play and rejects unknown ids', () => {
    for (const id of CAMPAIGN_ORDER) {
      expect(getCaseLockStatus(id, CAMPAIGN_ORDER, {}, true).unlocked).toBe(true);
    }
    expect(getCaseLockStatus('no-such-case', CAMPAIGN_ORDER, {}, true).unlocked).toBe(false);
  });
});

describe('Inspector pressure events', () => {
  it.each(ALL_CASES_LIST)('$caseNumber has its own day-2 and day-3 events', (caseDef) => {
    const events = caseDef.pressureEvents ?? [];
    expect(events.map((e) => e.atHour).sort((a, b) => a - b)).toEqual([8, 16]);
    const ids = new Set(events.map((e) => e.id));
    expect(ids.size).toBe(2);
    for (const e of events) {
      expect(DEFAULT_PRESSURE_EVENTS.some((d) => d.id === e.id)).toBe(false);
      expect(e.title.length).toBeGreaterThan(10);
      expect(e.description.length).toBeGreaterThan(20);
    }
  });

  it('pressure event IDs are unique across the campaign', () => {
    const all = ALL_CASES_LIST.flatMap((c) => (c.pressureEvents ?? []).map((e) => e.id));
    expect(new Set(all).size).toBe(all.length);
  });

  it('fires each event once, in hour order', () => {
    const caseDef = ALL_CASES_LIST[0];
    expect(getDuePressureEvents(caseDef, 7, [])).toEqual([]);
    const day2 = getDuePressureEvents(caseDef, 8, []);
    expect(day2.map((e) => e.atHour)).toEqual([8]);
    expect(getDuePressureEvents(caseDef, 20, [day2[0].id]).map((e) => e.atHour)).toEqual([16]);
    expect(getDuePressureEvents(caseDef, 24, []).map((e) => e.atHour)).toEqual([8, 16]);
  });

  it('treats legacy generic IDs from older saves as already fired', () => {
    const caseDef = ALL_CASES_LIST[0];
    expect(getDuePressureEvents(caseDef, 24, ['day2-superintendent', 'day3-shredding'])).toEqual([]);
    expect(getDuePressureEvents(caseDef, 24, ['day2-superintendent']).map((e) => e.atHour)).toEqual([16]);
  });

  it('falls back to generic events for a case without its own', () => {
    const bare = { ...CASE_01_LOCKED_ROOM, pressureEvents: undefined };
    expect(getDuePressureEvents(bare, 24, []).map((e) => e.id)).toEqual(
      DEFAULT_PRESSURE_EVENTS.map((e) => e.id)
    );
  });
});
