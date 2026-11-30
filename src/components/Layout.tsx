import { NavLink, Outlet } from 'react-router';
import { useTheme } from '../theme';

const navLinkClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

export const Layout = () => {
  const [theme, toggleTheme] = useTheme();

  return (
    <>
      <nav className="navbar border-bottom bg-body-tertiary">
        <div className="container">
          <span className="navbar-brand fw-semibold">Client-Host Chat</span>
          <div className="d-flex align-items-center gap-2">
            <ul className="navbar-nav flex-row gap-3">
              <li className="nav-item">
                <NavLink to="/client" className={navLinkClass}>
                  Client
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/host" className={navLinkClass}>
                  Host
                </NavLink>
              </li>
            </ul>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary ms-2"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </div>
      </nav>
      <main className="container py-4">
        <Outlet />
      </main>
    </>
  );
};
