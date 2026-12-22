import { Link } from '@tanstack/react-router'

/** School name with the register emblem. Inherits its text colour. */
export function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-mustard"
    >
      <svg viewBox="0 0 24 28" aria-hidden="true" className="h-7 w-6 shrink-0">
        <rect width="24" height="28" rx="3" className="fill-mustard" />
        <path d="M5 0v28" stroke="var(--cloth-green)" strokeWidth="1.6" />
        <rect x="9" y="6" width="11" height="9" rx="1" fill="#fcfdfd" />
        <path
          d="M11 9h7M11 12h4.5"
          stroke="var(--ink)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-lg leading-none font-bold tracking-tight">
        Affan Education System
      </span>
    </Link>
  )
}
