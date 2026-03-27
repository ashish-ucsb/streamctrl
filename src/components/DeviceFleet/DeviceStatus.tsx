import { Device } from '../../types/devices';
import { clsx } from 'clsx';

interface Props { status: Device['status'] }

export function DeviceStatus({ status }: Props) {
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 text-xs font-medium font-mono px-2 py-0.5 rounded-full border',
      status === 'online'  && 'bg-emerald-950/60 border-emerald-800/50 text-emerald-400',
      status === 'offline' && 'bg-zinc-900 border-zinc-700 text-zinc-500',
      status === 'busy'    && 'bg-amber-950/60 border-amber-800/50 text-amber-400',
    )}>
      <span className="relative flex h-1.5 w-1.5">
        {status === 'online' && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        {status === 'busy' && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
        )}
        <span className={clsx(
          'relative inline-flex rounded-full h-1.5 w-1.5',
          status === 'online'  && 'bg-emerald-400',
          status === 'offline' && 'bg-zinc-500',
          status === 'busy'    && 'bg-amber-400',
        )} />
      </span>
      {status}
    </span>
  );
}
