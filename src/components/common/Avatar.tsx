import { useState } from 'react';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ name, src, size = 'md' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const sizeClass =
    size === 'sm'
      ? 'w-7 h-7 text-[11px]'
      : size === 'lg'
        ? 'w-10 h-10 text-sm'
        : 'w-8 h-8 text-xs';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${name} profile portrait`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-lg object-cover shrink-0 border border-slate-200 bg-slate-100`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${sizeClass} rounded-lg bg-slate-800 text-slate-100 font-semibold inline-flex items-center justify-center shrink-0 select-none tracking-tight`}
    >
      {initials || 'RF'}
    </span>
  );
}
