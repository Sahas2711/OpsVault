import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', end: true },
  { to: '/incidents', label: 'Incidents' },
  { to: '/services', label: 'Services' },
  { to: '/runbooks', label: 'Runbooks' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/api-docs', label: 'API Docs' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="layout">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand" aria-label="OpsVault home">
            <span className="brand-mark" aria-hidden="true">
              OV
            </span>
            OpsVault
          </NavLink>
          <nav className="main-nav" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
            {user?.role === 'Admin' ? (
              <NavLink
                to="/users"
                className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
              >
                Users
              </NavLink>
            ) : null}
          </nav>
          <div className="user-menu">
            <span className="user-name" title={user?.email}>
              {user?.name}
            </span>
            <span className="badge badge-neutral" data-testid="user-role">
              {user?.role}
            </span>
            <button type="button" className="button button-secondary button-small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main id="main-content" className="content">
        <Outlet />
      </main>
      <footer className="footer">
        <p>
          OpsVault: incident intelligence and engineering knowledge platform. Seeded records labelled
          SIMULATED are fictional demonstration data.
        </p>
        <p>
          <NavLink to="/privacy">Privacy Policy</NavLink>
          {' · '}
          <NavLink to="/terms">Terms of Service</NavLink>
          {' · '}
          <NavLink to="/api-docs">API Docs</NavLink>
        </p>
      </footer>
    </div>
  );
}
