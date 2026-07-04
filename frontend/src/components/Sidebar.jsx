import { NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

const navItems = [
  { to: '/', label: 'Overview', icon: GridIcon },
  { to: '/accounts', label: 'Accounts', icon: UsersIcon },
  { to: '/posts', label: 'Top Posts', icon: SparkIcon },
];

export default function Sidebar() {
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

      <div className="mt-auto space-y-4">
        <ThemeToggle />
        <div className="px-2 text-xs text-ink-dim leading-relaxed">
          <p className="uppercase tracking-wider text-ink-dim/80 mb-1">Data sources</p>
          <p>Twitter / X &middot; Instagram</p>
          <p className="mt-2">Falls back to sample data when no API keys are configured.</p>
        </div>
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
