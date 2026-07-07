import './Avatar.css';
import { initials } from '../utils/format.js';

/** Deterministically map a name to one of the categorical series colors. */
function colorFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  const slot = (h % 8) + 1;
  return `var(--series-${slot})`;
}

/**
 * Avatar
 * ------
 * A monogram avatar: the person's initials on a tinted disc whose hue is
 * derived from their name, so the same person is always the same color.
 */
export default function Avatar({ name = '', size = 34 }) {
  const color = colorFor(name);
  return (
    <span
      className="avatar"
      style={{ '--avatar-color': color, width: size, height: size }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
