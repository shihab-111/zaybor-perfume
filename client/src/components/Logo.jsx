import { Link } from 'react-router-dom';

export default function Logo({ compact = false, light = false }) {
  return (
    <Link
      to="/"
      className="group relative flex min-w-0 items-center gap-1.5 sm:gap-2.5"
      aria-label="Zaybor Perfume home"
    >
      <span className="relative shrink-0 overflow-hidden rounded-md border border-white/25 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:border-white/70 group-hover:shadow-[0_0_16px_rgba(253,164,175,0.35)]">
        <img
          src="/images/zaybor_logo.jpg"
          alt="Zaybor Perfume"
          referrerPolicy="no-referrer"
          className="block h-6 w-6 object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 sm:h-8 sm:w-8"
        />
      </span>
      {!compact && (
        <span
          className={`relative truncate whitespace-nowrap font-display text-[17px] font-semibold leading-none tracking-[-0.02em] transition-colors duration-300 sm:text-xl ${
            light ? 'text-white' : 'text-ink'
          }`}
        >
          Zaybor
          <span className="hidden text-leaf transition-colors duration-300 group-hover:text-rose-300 min-[420px]:inline">
            {' '}Perfume
          </span>
          <span
            aria-hidden="true"
            className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-white/80 via-rose-300/80 to-transparent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
          />
        </span>
      )}
    </Link>
  );
}