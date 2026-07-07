import './Card.css';

/**
 * Card
 * ----
 * The base surface primitive. Every panel in the dashboard is a <Card>. It
 * optionally renders a header (title, optional subtitle, and an `actions` slot)
 * above the body.
 *
 * @param {object} props
 * @param {React.ReactNode} [props.title]
 * @param {React.ReactNode} [props.subtitle]
 * @param {React.ReactNode} [props.actions] right-aligned header content
 * @param {'sm'|'md'|'lg'} [props.padding='md']
 * @param {string} [props.as='section'] element tag
 * @param {string} [props.className]
 */
export default function Card({
  title,
  subtitle,
  actions,
  padding = 'md',
  as: Tag = 'section',
  className = '',
  children,
  ...rest
}) {
  const hasHeader = title != null || actions != null;
  return (
    <Tag className={`card card--pad-${padding} ${className}`.trim()} {...rest}>
      {hasHeader && (
        <header className="card__header">
          <div className="card__heading">
            {title != null &&
              (typeof title === 'string' ? (
                <h3 className="card__title">{title}</h3>
              ) : (
                title
              ))}
            {subtitle != null && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {actions != null && <div className="card__actions">{actions}</div>}
        </header>
      )}
      <div className="card__body">{children}</div>
    </Tag>
  );
}
