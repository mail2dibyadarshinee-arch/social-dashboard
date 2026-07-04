import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../theme/ThemeContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const navItems = [
  { to: '/', label: 'Overview', icon: GridIcon },
  { to: '/accounts', label: 'Accounts', icon: UsersIcon },
  { to: '/posts', label: 'Top Posts', icon: SparkIcon },
  { to: '/schedule', label: 'Schedule Post', icon: CalendarIcon },
];

export default function Sidebar() {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="hidden md:flex md:w-60 shrink-0 flex-col border-r border-base-border bg-base-panel/60 px-4 py-6">
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="h-7 w-7 rounded-md bg-signal flex items-center justify-center">
          <span className="h-2 w-2 rounded-full bg-base signal-dot" />
        </div>
        <span className="font-display font-semibold text-lg tracking-tight">Signal</span>
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-signal/10 text-signal'
                  : 'text-ink-muted hover:text-ink hover:bg-base-hover'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={toggleTheme}
        className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink hover:bg-base-hover transition-colors"
      >
        {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
        {isDark ? 'Light mode' : 'Dark mode'}
      </button>

      <div className="mt-auto px-2 text-xs text-ink-dim leading-relaxed">
        {user && (
          <div className="mb-3 pb-3 border-b border-base-border">
            <p className="text-ink text-sm font-medium truncate">{user.name}</p>
            <p className="truncate">{user.email}</p>
            <button
              onClick={handleLogout}
              className="mt-2 text-signal hover:underline text-xs font-medium"
            >
              Log out
            </button>
          </div>
        )}
        <p className="uppercase tracking-wider text-ink-dim/80 mb-1">Data sources</p>
        <p>Twitter / X &middot; Instagram</p>
        <p className="mt-2">Falls back to sample data when no API keys are configured.</p>
      </div>
    </aside>
  );
}

function GridIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function UsersIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M15 20c.2-2.6 1.9-4.7 4-5.4" />
    </svg>
  );
}
function SparkIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
    </svg>
  );
}
function CalendarIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}
function SunIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
function MoonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}