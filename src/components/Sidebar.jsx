import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';
import './Sidebar.css';

const NAV = [
  { to: '/', label: 'Overview', icon: 'overview', end: true },
  { to: '/users', label: 'Users', icon: 'users' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

/**
 * Sidebar
 * -------
 * Primary navigation. On desktop it is a fixed rail; on mobile it slides in as
 * an overlay drawer controlled by `open`. Navigating closes the drawer.
 *
 * @param {object} props
 * @param {boolean} props.open mobile drawer visibility
 * @param {() => void} props.onNavigate called after a nav link is chosen
 */
export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">
          <Icon name="logo" size={22} strokeWidth={2.2} />
        </span>
        <span className="sidebar__brand-name">Pulse</span>
      </div>

      <nav className="sidebar__nav" aria-label="Primary">
        <p className="sidebar__section">Analytics</p>
        <ul>
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'is-active' : ''}`
                }
                onClick={onNavigate}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__upsell">
          <p className="sidebar__upsell-title">Pulse Pro</p>
          <p className="sidebar__upsell-body">
            Unlock cohort analysis and unlimited history.
          </p>
          <button type="button" className="sidebar__upsell-btn">
            Upgrade
          </button>
        </div>
      </div>
    </aside>
  );
}
