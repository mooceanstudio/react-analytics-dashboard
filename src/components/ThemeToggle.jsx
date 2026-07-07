import { useTheme } from '../theme/ThemeProvider.jsx';
import Icon from './Icon.jsx';
import './ThemeToggle.css';

/**
 * ThemeToggle
 * -----------
 * A segmented light/dark switch. The active side is announced via
 * `aria-pressed`, and the control is fully keyboard operable.
 */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="theme-toggle" role="group" aria-label="Color theme">
      <button
        type="button"
        className="theme-toggle__btn"
        data-active={theme === 'light'}
        aria-pressed={theme === 'light'}
        aria-label="Light theme"
        onClick={() => setTheme('light')}
      >
        <Icon name="sun" size={16} />
      </button>
      <button
        type="button"
        className="theme-toggle__btn"
        data-active={theme === 'dark'}
        aria-pressed={theme === 'dark'}
        aria-label="Dark theme"
        onClick={() => setTheme('dark')}
      >
        <Icon name="moon" size={16} />
      </button>
    </div>
  );
}
