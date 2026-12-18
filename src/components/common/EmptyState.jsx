import { Inbox } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function EmptyState({ icon: Icon = Inbox, title, description, action, className, compact = false }) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'py-8' : 'py-14', className)}>
      <div className="relative mb-4">
        <div className="absolute inset-0 scale-150 rounded-full bg-brand-500/10 blur-xl" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-brand-500 shadow-soft dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <h3 className="text-base font-semibold text-strong">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
