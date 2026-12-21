import { NavLink, Outlet } from 'react-router-dom';

const PUBLIC_NAV = [
  { to: '/api-docs', label: 'API Docs' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
];

export default function PublicLayout() {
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
          <nav className="main-nav" aria-label="Public navigation">
            {PUBLIC_NAV.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="user-menu">
            <NavLink to="/login" className="nav-link">
              Log in
            </NavLink>
            <NavLink to="/register" className="button button-primary button-small">
              Register
            </NavLink>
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
