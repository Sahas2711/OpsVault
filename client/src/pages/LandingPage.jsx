import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../app/AuthContext.jsx';

export default function LandingPage() {
  const { user, status } = useAuth();
  if (status === 'authenticated' && user) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: '#f8fafc' }}>
      <div style={{ maxWidth: '800px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#1e293b' }}>OpsVault</h1>
        <p style={{ fontSize: '1.25rem', color: '#475569', marginBottom: '2rem' }}>
          Incident Intelligence and Engineering Knowledge Platform
        </p>
        <p style={{ color: '#64748b', marginBottom: '2rem', lineHeight: 1.6 }}>
          Track incidents, manage services, run post-incident reviews, and build
          engineering knowledge. Powered by explainable similarity scoring and
          immutable audit trails.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/login" style={{ padding: '0.75rem 1.5rem', background: '#2563eb', color: '#fff', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: 600 }}>
            Log In
          </Link>
          <Link to="/register" style={{ padding: '0.75rem 1.5rem', background: '#fff', color: '#2563eb', border: '1px solid #2563eb', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: 600 }}>
            Register
          </Link>
          <Link to="/api-docs" style={{ padding: '0.75rem 1.5rem', background: '#f1f5f9', color: '#1e293b', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: 600 }}>
            API Docs
          </Link>
        </div>
        <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', textAlign: 'left' }}>
          {[
            { title: 'Incident Lifecycle', desc: 'Track incidents through Open → Investigating → Resolved → Closed with full audit trail.' },
            { title: 'Similarity Scoring', desc: 'Find related incidents using explainable rule-based scoring factors.' },
            { title: 'Post-Incident Reviews', desc: 'Create reviews with follow-up actions and recurrence tracking.' },
            { title: 'Service Registry', desc: 'Manage services, health status, and linked incidents.' },
            { title: 'Runbooks', desc: 'Create and link runbooks to incidents for knowledge sharing.' },
            { title: 'Analytics', desc: 'MTTR, severity counts, per-service stats, and recurrence metrics.' },
          ].map((f) => (
            <div key={f.title} style={{ padding: '1rem', background: '#fff', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: '#1e293b' }}>{f.title}</h3>
              <p style={{ fontSize: '0.875rem', color: '#64748b' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
