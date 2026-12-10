interface BrandMarkProps {
  className?: string;
  tone?: 'blue' | 'slate' | 'emerald' | 'indigo';
}

const TONE_MAP: Record<NonNullable<BrandMarkProps['tone']>, string> = {
  blue: 'bg-blue-600 text-white',
  slate: 'bg-slate-900 text-white',
  emerald: 'bg-emerald-600 text-white',
  indigo: 'bg-indigo-500 text-white',
};

export function BrandMark({ className = 'w-8 h-8', tone = 'blue' }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg shrink-0 ${TONE_MAP[tone]} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="none">
        <path
          d="M4 7.5L12 3L20 7.5V16.5L12 21L4 16.5V7.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 12.2L10.9 14.6L15.8 9.6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
