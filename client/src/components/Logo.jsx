import { Link } from 'react-router-dom';

export default function Logo({ compact = false, light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Zaybor Perfume home">
      <img
        src="/images/zaybor_logo.jpg"
        alt="Zaybor Perfume"
        referrerPolicy="no-referrer"
        className="h-9 w-9 shrink-0 rounded-lg border border-ink/15 object-cover shadow-sm sm:h-10 sm:w-10"
      />
      {!compact && (
        <span
          className={`whitespace-nowrap font-display text-lg font-semibold leading-none tracking-wide sm:text-xl ${
            light ? 'text-white' : 'text-ink'
          }`}
        >
          Zaybor<span className="text-leaf"> Perfume</span>
        </span>
      )}
    </Link>
  );
}