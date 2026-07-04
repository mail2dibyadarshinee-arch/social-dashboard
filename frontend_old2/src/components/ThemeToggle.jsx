import { useTheme } from '../theme/ThemeContext.jsx';

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      className="flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink hover:bg-base-hover transition-colors"
    >
      <span className="relative h-4 w-4 shrink-0">
        <SunIcon
          className={`absolute inset-0 h-4 w-4 transition-opacity ${isDark ? 'opacity-0' : 'opacity-100'}`}
        />
        <MoonIcon
          className={`absolute inset-0 h-4 w-4 transition-opacity ${isDark ? 'opacity-100' : 'opacity-0'}`}
        />
      </span>
      {isDark ? 'Dark mode' : 'Light mode'}
      <span className="ml-auto flex h-5 w-9 items-center rounded-full bg-base-border px-0.5">
        <span
          className={`h-4 w-4 rounded-full bg-signal shadow transition-transform ${
            isDark ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

function SunIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8l1.8-1.8M18 6l1.8-1.8" />
    </svg>
  );
}
function MoonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
    </svg>
  );
}
