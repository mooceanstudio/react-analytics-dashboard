import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Unmount React trees between tests to keep the DOM isolated.
afterEach(() => {
  cleanup();
});

// jsdom doesn't implement matchMedia; provide a minimal stub so the theme
// provider and any responsive checks run without throwing.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
}

// Recharts' ResponsiveContainer measures its parent; jsdom reports 0×0. Stub
// ResizeObserver and a non-zero bounding box so charts render in tests.
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
