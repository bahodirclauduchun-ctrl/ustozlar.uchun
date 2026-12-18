import { cn, initials } from '../../utils/helpers';
import { AVATAR_GRADIENTS } from '../../utils/constants';

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

const hash = (str = '') => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export default function Avatar({ name, src, size = 'sm', className, ring = false }) {
  const gradient = AVATAR_GRADIENTS[hash(name) % AVATAR_GRADIENTS.length];
  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-semibold text-white',
        gradient,
        SIZES[size],
        ring && 'ring-4 ring-white dark:ring-slate-900',
        className
      )}
      title={name}
    >
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : initials(name)}
    </div>
  );
}

export function AvatarGroup({ names = [], max = 4, size = 'sm' }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <div className="flex -space-x-2.5">
      {shown.map((n, i) => (
        <Avatar key={i} name={n} size={size} className="ring-2 ring-white dark:ring-slate-900" />
      ))}
      {rest > 0 && (
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 ring-2 ring-white dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-900">
          +{rest}
        </div>
      )}
    </div>
  );
}
