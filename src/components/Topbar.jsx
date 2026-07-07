import { useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Avatar from './Avatar.jsx';
import './Topbar.css';

const TITLES = {
  '/': { title: 'Overview', subtitle: 'Your key metrics at a glance' },
  '/users': { title: 'Users', subtitle: 'Manage and inspect your customer base' },
  '/settings': { title: 'Settings', subtitle: 'Workspace and account preferences' },
};

/**
 * Topbar
 * ------
 * The page header: a mobile menu button, the contextual page title, and account
 * utilities (theme toggle, notifications, avatar).
 *
 * @param {object} props
 * @param {() => void} props.onMenu opens the mobile navigation drawer
 */
export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const meta = TITLES[pathname] || { title: 'Pulse', subtitle: '' };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="topbar__titles">
          <h1 className="topbar__title">{meta.title}</h1>
          {meta.subtitle && <p className="topbar__subtitle">{meta.subtitle}</p>}
        </div>
      </div>

      <div className="topbar__right">
        <ThemeToggle />
        <button type="button" className="topbar__icon-btn" aria-label="Notifications">
          <Icon name="bell" size={19} />
          <span className="topbar__badge" aria-hidden="true" />
        </button>
        <div className="topbar__account">
          <Avatar name="Morgan Blake" size={34} />
          <div className="topbar__account-text">
            <span className="topbar__account-name">Morgan Blake</span>
            <span className="topbar__account-role">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
