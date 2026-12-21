const TONES = {
  neutral: 'badge badge-neutral',
  info: 'badge badge-info',
  success: 'badge badge-success',
  warning: 'badge badge-warning',
  danger: 'badge badge-danger',
  simulated: 'badge badge-simulated',
};

export function Badge({ tone = 'neutral', children }) {
  return <span className={TONES[tone] ?? TONES.neutral}>{children}</span>;
}

const STATUS_TONES = {
  Open: 'danger',
  Investigating: 'warning',
  Mitigated: 'info',
  Resolved: 'success',
  Closed: 'neutral',
};

const SEVERITY_TONES = {
  SEV1: 'danger',
  SEV2: 'warning',
  SEV3: 'info',
  SEV4: 'neutral',
};

const CRITICALITY_TONES = {
  Critical: 'danger',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const HEALTH_TONES = {
  Healthy: 'success',
  Degraded: 'warning',
  Down: 'danger',
  Unknown: 'neutral',
};

export function StatusBadge({ status }) {
  return <Badge tone={STATUS_TONES[status] ?? 'neutral'}>{status}</Badge>;
}

export function SeverityBadge({ severity }) {
  return <Badge tone={SEVERITY_TONES[severity] ?? 'neutral'}>{severity}</Badge>;
}

export function CriticalityBadge({ criticality }) {
  return <Badge tone={CRITICALITY_TONES[criticality] ?? 'neutral'}>{criticality}</Badge>;
}

export function HealthBadge({ status, source }) {
  return (
    <Badge tone={HEALTH_TONES[status] ?? 'neutral'}>
      {status}
      {source ? ` (${source === 'Simulated' ? 'simulated source' : 'manual entry'})` : ''}
    </Badge>
  );
}

export function SimulatedBadge({ origin }) {
  if (origin !== 'SIMULATED') return null;
  return <Badge tone="simulated">SIMULATED</Badge>;
}
