/**
 * Deterministic, explainable, rule-based incident similarity.
 *
 * This is NOT semantic search, machine learning or AI. Identical persisted
 * inputs always produce identical scores and factor breakdowns.
 *
 * Scoring model (version intelligence-rules-v1), weights sum to 1.00:
 *   sameService        0.30  both incidents belong to the same service
 *   titleSimilarity    0.20  Jaccard overlap of normalized title tokens
 *   descriptionOverlap 0.15  overlap coefficient of description tokens
 *   symptomSimilarity  0.15  Jaccard overlap of all symptom tokens
 *   rootCauseMatch     0.15  both have a confirmed category and they are equal
 *   severityCloseness  0.05  1 - distance on the SEV1..SEV4 scale / 3
 *
 * score = round(100 * sum(weight * factorValue), 1). Candidates below the
 * threshold (25) are not returned as matches.
 */

export const SIMILARITY_MODEL = Object.freeze({
  version: 'intelligence-rules-v1',
  threshold: 15,
  weights: Object.freeze({
    sameService: 0.3,
    titleSimilarity: 0.2,
    descriptionOverlap: 0.15,
    symptomSimilarity: 0.15,
    rootCauseMatch: 0.15,
    severityCloseness: 0.05,
  }),
});

export const FACTOR_LABELS = Object.freeze({
  sameService: 'Same service',
  titleSimilarity: 'Similar title',
  descriptionOverlap: 'Description word overlap',
  symptomSimilarity: 'Similar symptoms',
  rootCauseMatch: 'Matching confirmed root cause',
  severityCloseness: 'Severity closeness',
});

const SEVERITY_ORDER = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];

// Common words that carry no matching signal for incident comparison.
const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'after', 'before',
  'when', 'while', 'were', 'was', 'are', 'has', 'had', 'have', 'not', 'but', 'all',
  'any', 'can', 'could', 'should', 'would', 'will', 'its', 'their', 'they', 'them',
  'then', 'than', 'too', 'very', 'more', 'most', 'some', 'such', 'only', 'also',
  'one', 'two', 'about', 'over', 'under', 'again', 'still', 'been', 'being', 'does',
  'did', 'doing', 'each', 'other', 'which', 'where', 'there', 'here', 'what', 'who',
  'how', 'why', 'incident', 'incidents', 'service', 'services', 'simulated',
  'error', 'errors', 'failure', 'failures', 'failed', 'fail', 'fails', 'failing',
  'issue', 'issues', 'problem', 'problems', 'request', 'requests', 'response',
  'responses', 'production', 'staging', 'development', 'outage', 'event', 'events',
]);

export function tokenize(text) {
  if (typeof text !== 'string') return [];
  const raw = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const seen = new Set();
  for (const token of raw) {
    if (token.length < 3) continue;
    if (/^\d+$/.test(token)) continue;
    if (STOP_WORDS.has(token)) continue;
    seen.add(token);
  }
  return [...seen];
}

export function symptomTokens(symptoms) {
  if (!Array.isArray(symptoms)) return [];
  return tokenize(symptoms.join(' '));
}

function overlap(aTokens, bTokens) {
  const a = new Set(aTokens);
  const b = new Set(bTokens);
  let shared = 0;
  for (const token of a) {
    if (b.has(token)) shared += 1;
  }
  return { shared, aSize: a.size, bSize: b.size };
}

export function jaccard(aTokens, bTokens) {
  const { shared, aSize, bSize } = overlap(aTokens, bTokens);
  const union = aSize + bSize - shared;
  return union === 0 ? 0 : shared / union;
}

export function overlapCoefficient(aTokens, bTokens) {
  const { shared, aSize, bSize } = overlap(aTokens, bTokens);
  const smallest = Math.min(aSize, bSize);
  return smallest === 0 ? 0 : shared / smallest;
}

export function severityCloseness(a, b) {
  const indexA = SEVERITY_ORDER.indexOf(a);
  const indexB = SEVERITY_ORDER.indexOf(b);
  if (indexA === -1 || indexB === -1) return 0;
  return 1 - Math.abs(indexA - indexB) / (SEVERITY_ORDER.length - 1);
}

function round(value, digits) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function categoryOf(incident) {
  const category = incident?.confirmedRootCause?.category;
  return typeof category === 'string' && category.trim() !== '' ? category : null;
}

/**
 * Score one candidate incident against the source incident.
 * Returns { score, factors } where each factor has key, label, weight,
 * value (0..1), contribution (0..weight) and a plain-language explanation.
 */
export function scoreSimilarity(source, candidate, model = SIMILARITY_MODEL) {
  const weights = model.weights;

  const sourceServiceId = String(source.serviceId?._id ?? source.serviceId ?? '');
  const candidateServiceId = String(candidate.serviceId?._id ?? candidate.serviceId ?? '');
  const sameServiceValue = sourceServiceId !== '' && sourceServiceId === candidateServiceId ? 1 : 0;

  const titleStats = overlap(tokenize(source.title), tokenize(candidate.title));
  const titleValue = jaccard(tokenize(source.title), tokenize(candidate.title));

  const descriptionStats = overlap(tokenize(source.description), tokenize(candidate.description));
  const descriptionValue = overlapCoefficient(
    tokenize(source.description),
    tokenize(candidate.description),
  );

  const symptomStats = overlap(symptomTokens(source.symptoms), symptomTokens(candidate.symptoms));
  const symptomValue = jaccard(symptomTokens(source.symptoms), symptomTokens(candidate.symptoms));

  const sourceCategory = categoryOf(source);
  const candidateCategory = categoryOf(candidate);
  const rootCauseValue =
    sourceCategory && candidateCategory && sourceCategory === candidateCategory ? 1 : 0;

  const severityValue = severityCloseness(source.severity, candidate.severity);

  const sourceServiceName = source.serviceId?.name ?? null;
  const candidateServiceName = candidate.serviceId?.name ?? null;

  const definitions = [
    {
      key: 'sameService',
      value: sameServiceValue,
      explanation:
        sameServiceValue === 1
          ? `Both incidents belong to the same service${sourceServiceName ? ` (${sourceServiceName})` : ''}.`
          : candidateServiceName
            ? `Incidents belong to different services${sourceServiceName ? ` (${sourceServiceName} vs ${candidateServiceName})` : ` (${candidateServiceName})`}.`
            : 'Incidents belong to different services.',
    },
    {
      key: 'titleSimilarity',
      value: titleValue,
      explanation:
        titleStats.shared > 0
          ? `${titleStats.shared} of ${titleStats.aSize + titleStats.bSize - titleStats.shared} title keywords match.`
          : 'No title keywords match.',
    },
    {
      key: 'descriptionOverlap',
      value: descriptionValue,
      explanation:
        descriptionStats.shared > 0
          ? `${descriptionStats.shared} of ${Math.min(descriptionStats.aSize, descriptionStats.bSize)} description keywords match.`
          : 'No description keywords match.',
    },
    {
      key: 'symptomSimilarity',
      value: symptomValue,
      explanation:
        symptomStats.aSize === 0 || symptomStats.bSize === 0
          ? 'One or both incidents have no recorded symptoms.'
          : symptomStats.shared > 0
            ? `${symptomStats.shared} of ${symptomStats.aSize + symptomStats.bSize - symptomStats.shared} symptom keywords match.`
            : 'Recorded symptoms share no keywords.',
    },
    {
      key: 'rootCauseMatch',
      value: rootCauseValue,
      explanation:
        rootCauseValue === 1
          ? `Both incidents have the confirmed root-cause category "${sourceCategory}".`
          : sourceCategory && candidateCategory
            ? `Confirmed categories differ ("${sourceCategory}" vs "${candidateCategory}").`
            : 'One or both incidents have no confirmed root-cause category.',
    },
    {
      key: 'severityCloseness',
      value: severityValue,
      explanation: `Severity ${source.severity ?? 'unknown'} compared with ${candidate.severity ?? 'unknown'}.`,
    },
  ];

  const factors = definitions.map((definition) => ({
    key: definition.key,
    label: FACTOR_LABELS[definition.key],
    weight: weights[definition.key],
    value: round(definition.value, 4),
    contribution: round(definition.value * weights[definition.key], 4),
    explanation: definition.explanation,
  }));

  const total = factors.reduce((sum, factor) => sum + factor.contribution, 0);
  return { score: round(total * 100, 1), factors };
}

/** Explain the model weights for API responses and the UI. */
export function modelDescription(model = SIMILARITY_MODEL) {
  return {
    version: model.version,
    threshold: model.threshold,
    type: 'deterministic-rule-based',
    weights: Object.keys(model.weights).map((key) => ({
      key,
      label: FACTOR_LABELS[key],
      weight: model.weights[key],
    })),
  };
}
