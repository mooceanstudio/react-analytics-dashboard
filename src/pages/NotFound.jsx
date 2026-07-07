import { Link } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  return (
    <div className="page not-found">
      <p className="not-found__code">404</p>
      <h2 className="not-found__title">Page not found</h2>
      <p className="not-found__body">
        The page you are looking for doesn’t exist or has moved.
      </p>
      <Link to="/" className="btn btn--primary">
        Back to overview
      </Link>
    </div>
  );
}
