import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import './AppLayout.css';

/**
 * AppLayout
 * ---------
 * The persistent application shell: a sidebar rail, a sticky topbar and a
 * scrolling content region into which routed pages render via <Outlet />. Owns
 * the mobile-drawer open/close state shared by the sidebar and topbar.
 */
export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className={`app-shell ${drawerOpen ? 'is-drawer-open' : ''}`}>
      <Sidebar open={drawerOpen} onNavigate={() => setDrawerOpen(false)} />

      {drawerOpen && (
        <button
          type="button"
          className="app-shell__scrim"
          aria-label="Close navigation"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div className="app-shell__main">
        <Topbar onMenu={() => setDrawerOpen(true)} />
        <main className="app-shell__content">
          <div className="app-shell__container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
