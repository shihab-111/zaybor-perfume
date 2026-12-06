import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center text-center">
      <img src="/images/zaybor_logo.jpg" alt="Zaybor Perfume" referrerPolicy="no-referrer" className="h-16 w-16 rounded-xl object-cover opacity-85" />
      <h1 className="mt-6 font-display text-5xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">
        That link does not lead anywhere in the store. The shelves are this way.
      </p>
      <Link to="/" className="btn-primary mt-8">Back to home</Link>
    </div>
  );
}
