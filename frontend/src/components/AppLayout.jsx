import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const CUSTOMER_LINKS = [
  ['/dashboard', 'Dashboard'],
  ['/recommendations', 'Recommendations'],
  ['/payments', 'Payments'],
  ['/search', 'Search'],
];

const STAFF_LINKS = [
  ['/payments', 'Payments'],
  ['/search', 'Search'],
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const links = user.role === 'STAFF' ? STAFF_LINKS : CUSTOMER_LINKS;

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <span className="brand">HealthDekho</span>
          <nav className="main-nav" aria-label="Main">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className="main-nav__link">
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="account">
            <span className="account__name">
              {user.fullName}
              {user.role === 'STAFF' && <span className="account__role">Staff</span>}
            </span>
            <button type="button" className="button button--secondary button--small" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
