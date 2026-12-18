import { cn } from '../../utils/helpers';
import { useT } from '../../i18n';

/** ustoz.biz emblem: graduate silhouette with stars inside a golden laurel wreath. */
export function LogoMark({ size = 40, className }) {
  return (
    <img
      src="/logo.png"
      width={size}
      height={size}
      alt="ustoz.biz"
      draggable={false}
      className={cn('shrink-0 select-none object-contain', className)}
      style={{ width: size, height: size }}
    />
  );
}

export default function Logo({ className, light = false, size = 44, showTagline = true }) {
  const t = useT();
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark size={size} className="drop-shadow-[0_4px_10px_rgba(245,166,35,0.35)]" />
      <div className="leading-none">
        <span className={cn('block text-[19px] font-extrabold tracking-tight', light ? 'text-white' : 'text-strong')}>
          ustoz
          <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">.biz</span>
        </span>
        {showTagline && (
          <span className={cn('mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em]', light ? 'text-white/60' : 'text-slate-400')}>
            {t('Teacher OS')}
          </span>
        )}
      </div>
    </div>
  );
}
