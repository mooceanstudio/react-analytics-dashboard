import { useEffect, useState } from 'react';
import Card from '../components/Card.jsx';
import Switch from '../components/Switch.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import './Settings.css';

const PREFS_KEY = 'pulse.preferences';

const DEFAULT_PREFS = {
  displayName: 'Morgan Blake',
  email: 'morgan.blake@example.com',
  workspace: 'Acme Analytics',
  emailReports: true,
  productUpdates: false,
  weeklyDigest: true,
  compactTables: false,
};

function loadPrefs() {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return DEFAULT_PREFS;
}

export default function Settings() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore write failures */
    }
  }, [prefs]);

  const update = (patch) => setPrefs((prev) => ({ ...prev, ...patch }));

  const onSubmit = (e) => {
    e.preventDefault();
    setSavedAt(Date.now());
  };

  return (
    <div className="page settings">
      <div className="settings__grid">
        {/* Profile */}
        <Card title="Profile" subtitle="How you appear across the workspace">
          <form className="settings__form" onSubmit={onSubmit}>
            <div className="field">
              <label className="field__label" htmlFor="displayName">
                Display name
              </label>
              <input
                id="displayName"
                className="field__input"
                value={prefs.displayName}
                onChange={(e) => update({ displayName: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                className="field__input"
                value={prefs.email}
                onChange={(e) => update({ email: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="workspace">
                Workspace
              </label>
              <input
                id="workspace"
                className="field__input"
                value={prefs.workspace}
                onChange={(e) => update({ workspace: e.target.value })}
              />
            </div>

            <div className="settings__actions">
              <button type="submit" className="btn btn--primary">
                Save changes
              </button>
              {savedAt && (
                <span className="settings__saved" role="status">
                  Preferences saved
                </span>
              )}
            </div>
          </form>
        </Card>

        {/* Appearance + notifications */}
        <div className="settings__col">
          <Card title="Appearance" subtitle="Personalize the interface">
            <div className="settings__row">
              <div>
                <p className="settings__row-label">Theme</p>
                <p className="settings__row-desc">
                  Switch between light and dark. Your choice is remembered.
                </p>
              </div>
              <ThemeToggle />
            </div>
            <div className="settings__divider" />
            <Switch
              label="Compact tables"
              description="Reduce row height to fit more data on screen."
              checked={prefs.compactTables}
              onChange={(v) => update({ compactTables: v })}
            />
          </Card>

          <Card title="Notifications" subtitle="Choose what lands in your inbox">
            <div className="settings__switches">
              <Switch
                label="Email reports"
                description="Monthly performance summary."
                checked={prefs.emailReports}
                onChange={(v) => update({ emailReports: v })}
              />
              <div className="settings__divider" />
              <Switch
                label="Weekly digest"
                description="A short recap every Monday morning."
                checked={prefs.weeklyDigest}
                onChange={(v) => update({ weeklyDigest: v })}
              />
              <div className="settings__divider" />
              <Switch
                label="Product updates"
                description="Occasional news about new features."
                checked={prefs.productUpdates}
                onChange={(v) => update({ productUpdates: v })}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
