import { useId } from 'react';
import './Switch.css';

/**
 * Switch
 * ------
 * An accessible on/off toggle built on a native checkbox (so it is keyboard and
 * screen-reader friendly) with a custom visual track. Renders an optional
 * label + description as a clickable row.
 *
 * @param {object} props
 * @param {boolean} props.checked
 * @param {(next:boolean)=>void} props.onChange
 * @param {string} [props.label]
 * @param {string} [props.description]
 */
export default function Switch({ checked, onChange, label, description }) {
  const id = useId();
  return (
    <label className="switch-row" htmlFor={id}>
      {(label || description) && (
        <span className="switch-row__text">
          {label && <span className="switch-row__label">{label}</span>}
          {description && (
            <span className="switch-row__desc">{description}</span>
          )}
        </span>
      )}
      <span className="switch">
        <input
          id={id}
          type="checkbox"
          className="switch__input"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="switch__track" aria-hidden="true">
          <span className="switch__thumb" />
        </span>
      </span>
    </label>
  );
}
