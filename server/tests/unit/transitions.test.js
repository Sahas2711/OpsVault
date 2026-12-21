import { describe, expect, it } from 'vitest';
import {
  ALLOWED_TRANSITIONS,
  INCIDENT_STATUSES,
  checkResolutionGate,
  getAllowedTransitions,
  isTransitionAllowed,
} from '../../src/modules/incidents/transitions.js';

const EXPECTED_ALLOWED = [
  ['Open', 'Investigating'],
  ['Investigating', 'Mitigated'],
  ['Mitigated', 'Resolved'],
  ['Resolved', 'Closed'],
  ['Resolved', 'Investigating'],
  ['Closed', 'Investigating'],
];

describe('incident transition table', () => {
  it('allows exactly the documented transition pairs', () => {
    for (const from of INCIDENT_STATUSES) {
      for (const to of INCIDENT_STATUSES) {
        const expected = EXPECTED_ALLOWED.some(([a, b]) => a === from && b === to);
        expect(isTransitionAllowed(from, to), `${from} -> ${to}`).toBe(expected);
      }
    }
  });

  it('lists allowed transitions per status', () => {
    expect(getAllowedTransitions('Open')).toEqual(['Investigating']);
    expect(getAllowedTransitions('Resolved')).toEqual(['Closed', 'Investigating']);
    expect(getAllowedTransitions('Closed')).toEqual(['Investigating']);
    expect(getAllowedTransitions('Unknown')).toEqual([]);
    expect(Object.keys(ALLOWED_TRANSITIONS)).toHaveLength(5);
  });
});

describe('resolution gate', () => {
  const complete = {
    confirmedRootCause: { description: 'Pool exhausted', category: 'Capacity' },
    resolutionSummary: 'Pool size increased',
  };

  it('passes when cause, category and summary exist', () => {
    expect(checkResolutionGate(complete)).toEqual({ ok: true, missing: [] });
  });

  it('fails when the confirmed cause is missing', () => {
    const result = checkResolutionGate({ confirmedRootCause: null, resolutionSummary: 'Done' });
    expect(result.ok).toBe(false);
    expect(result.missing.map((m) => m.field)).toEqual(['confirmedRootCause']);
  });

  it('fails when cause description, category or summary is blank', () => {
    const result = checkResolutionGate({
      confirmedRootCause: { description: ' ', category: '' },
      resolutionSummary: '   ',
    });
    expect(result.ok).toBe(false);
    expect(result.missing.map((m) => m.field)).toEqual([
      'confirmedRootCause.description',
      'confirmedRootCause.category',
      'resolutionSummary',
    ]);
  });

  it('fails for a missing incident body', () => {
    expect(checkResolutionGate(null).ok).toBe(false);
  });
});
