import { Link } from 'react-router-dom';

export default function Logo({ compact = false, light = false }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5" aria-label="Zaybor Perfume home">
      <img
        src="/images/zaybor_logo.jpg"
        alt="Zaybor Perfume"
        referrerPolicy="no-referrer"
        className="h-8 w-8 shrink-0 rounded-lg border border-ink/15 object-cover shadow-sm sm:h-10 sm:w-10"
      />
      {!compact && (
        <span
          className={`whitespace-nowrap font-display text-[15px] font-semibold leading-none tracking-wide sm:text-xl ${
            light ? 'text-white' : 'text-ink'
          }`}
        >
          Zaybor<span className="text-leaf"> Perfume</span>
        </span>
      )}
    </Link>
  );
}