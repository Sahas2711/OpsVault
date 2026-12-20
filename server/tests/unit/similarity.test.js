import { describe, expect, it } from 'vitest';
import {
  SIMILARITY_MODEL,
  jaccard,
  modelDescription,
  overlapCoefficient,
  scoreSimilarity,
  severityCloseness,
  symptomTokens,
  tokenize,
} from '../../src/modules/intelligence/similarity.js';

const source = {
  _id: 'source',
  title: 'Checkout requests fail with connection pool exhaustion',
  description:
    'Simulated checkout requests return HTTP 5xx when the database connection pool is exhausted under peak traffic.',
  symptoms: ['HTTP 5xx spike', 'p99 latency increase', 'Database connection pool saturation'],
  severity: 'SEV2',
  serviceId: { _id: 'svc-1', name: 'Payments API' },
  confirmedRootCause: { description: 'Pool exhausted', category: 'Capacity' },
};

const identical = {
  _id: 'candidate-1',
  title: source.title,
  description: source.description,
  symptoms: source.symptoms,
  severity: source.severity,
  serviceId: { _id: 'svc-1', name: 'Payments API' },
  confirmedRootCause: { description: 'Different wording', category: 'Capacity' },
};

function factorMap(result) {
  return Object.fromEntries(result.factors.map((factor) => [factor.key, factor]));
}

describe('similarity helpers', () => {
  it('uses documented weights that sum to 1.00', () => {
    const total = Object.values(SIMILARITY_MODEL.weights).reduce((sum, weight) => sum + weight, 0);
    expect(total).toBeCloseTo(1, 10);
    expect(modelDescription().weights).toHaveLength(6);
    expect(modelDescription().type).toBe('deterministic-rule-based');
  });

  it('tokenizes deterministically and drops stop words, numbers and short tokens', () => {
    expect(tokenize('Checkout requests FAIL with HTTP 5xx spike')).toEqual(
      expect.arrayContaining(['checkout', 'http', '5xx', 'spike']),
    );
    const tokens = tokenize('Database pool exhaustion database pool');
    expect(tokens).toEqual(['database', 'pool', 'exhaustion']);
    expect(tokenize(null)).toEqual([]);
    expect(tokenize('a b cd')).toEqual([]);
    expect(symptomTokens(['HTTP 5xx spike', 'p99 latency'])).toEqual(
      expect.arrayContaining(['http', '5xx', 'spike', 'p99', 'latency']),
    );
  });

  it('computes Jaccard, overlap coefficient and severity closeness', () => {
    expect(jaccard(['a', 'b'], ['b', 'c'])).toBeCloseTo(1 / 3);
    expect(jaccard([], ['a'])).toBe(0);
    expect(overlapCoefficient(['a', 'b', 'c'], ['b', 'c'])).toBe(1);
    expect(overlapCoefficient([], [])).toBe(0);
    expect(severityCloseness('SEV1', 'SEV1')).toBe(1);
    expect(severityCloseness('SEV1', 'SEV4')).toBe(0);
    expect(severityCloseness('SEV2', 'SEV3')).toBeCloseTo(2 / 3);
    expect(severityCloseness('SEV2', 'SEV9')).toBe(0);
  });
});

describe('scoreSimilarity', () => {
  it('scores an identical incident at 100 and is deterministic', () => {
    const first = scoreSimilarity(source, identical);
    const second = scoreSimilarity(source, identical);
    expect(first).toEqual(second);
    expect(first.score).toBe(100);
    expect(first.factors).toHaveLength(6);
    const total = first.factors.reduce((sum, factor) => sum + factor.contribution, 0);
    expect(Math.round(total * 1000) / 10).toBeCloseTo(first.score, 5);
  });

  it('includes weight, value, contribution and explanation for each factor', () => {
    const result = scoreSimilarity(source, identical);
    for (const factor of result.factors) {
      expect(factor).toHaveProperty('key');
      expect(factor).toHaveProperty('label');
      expect(factor).toHaveProperty('weight');
      expect(factor).toHaveProperty('value');
      expect(factor).toHaveProperty('contribution');
      expect(typeof factor.explanation).toBe('string');
      expect(factor.explanation.length).toBeGreaterThan(0);
      expect(factor.contribution).toBeCloseTo(factor.weight * factor.value, 4);
    }
  });

  it('ranks same-service same-category above same-service different-category', () => {
    const sameCause = scoreSimilarity(source, identical);
    const differentCause = scoreSimilarity(source, {
      ...identical,
      confirmedRootCause: { description: 'Cache timeout', category: 'Configuration Error' },
    });
    expect(sameCause.score).toBeGreaterThan(differentCause.score);
    const factors = factorMap(differentCause);
    expect(factors.rootCauseMatch.value).toBe(0);
    expect(factors.rootCauseMatch.contribution).toBe(0);
    expect(factors.rootCauseMatch.explanation).toContain('Capacity');
    expect(factors.rootCauseMatch.explanation).toContain('Configuration Error');
  });

  it('gives no same-service credit to another service but still uses text and symptom factors', () => {
    const result = scoreSimilarity(source, {
      ...identical,
      serviceId: { _id: 'svc-2', name: 'Search API' },
    });
    const factors = factorMap(result);
    expect(factors.sameService.value).toBe(0);
    expect(factors.sameService.contribution).toBe(0);
    expect(factors.sameService.explanation).toContain('different services');
    expect(factors.titleSimilarity.value).toBeGreaterThan(0);
    expect(factors.symptomSimilarity.value).toBeGreaterThan(0);
    expect(result.score).toBeGreaterThanOrEqual(SIMILARITY_MODEL.threshold);
  });

  it('does not invent a root-cause match when one incident has no confirmed category', () => {
    const noCause = scoreSimilarity(source, { ...identical, confirmedRootCause: null });
    const factors = factorMap(noCause);
    expect(factors.rootCauseMatch.value).toBe(0);
    expect(factors.rootCauseMatch.explanation).toContain('no confirmed root-cause category');
  });

  it('gives a low score to unrelated incidents', () => {
    const result = scoreSimilarity(source, {
      _id: 'candidate-9',
      title: 'Office printer jammed on floor three',
      description: 'Paper tray replacement instructions for the office printer.',
      symptoms: [],
      severity: 'SEV4',
      serviceId: { _id: 'svc-9', name: 'Facilities' },
      confirmedRootCause: { description: 'Paper jam', category: 'Other' },
    });
    expect(result.score).toBeLessThan(SIMILARITY_MODEL.threshold);
    const factors = factorMap(result);
    expect(factors.titleSimilarity.value).toBe(0);
    expect(factors.symptomSimilarity.explanation).toContain('no recorded symptoms');
  });
});
