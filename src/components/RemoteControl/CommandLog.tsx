import { useCommandHistory } from '../../hooks/useCommandHistory';
import { DEVICES } from '../../data/devices';
import { clsx } from 'clsx';

interface Props { deviceId: string }

export function CommandLog({ deviceId }: Props) {
  const { commands } = useCommandHistory();
  const filtered = commands.filter(c => c.deviceId === deviceId).slice(0, 60);

  return (
    <div className="flex flex-col h-full">
      <p className="text-xs text-zinc-500 font-medium mb-2 uppercase tracking-wider">Command Log</p>
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        {filtered.length === 0 && (
          <p className="text-xs text-zinc-600 italic">No commands yet. Press a button.</p>
        )}
        {filtered.map(cmd => (
          <div key={cmd.id} className="flex items-start gap-2 text-xs font-mono">
            <span className="text-zinc-600 shrink-0 tabular-nums">
              {new Date(cmd.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <span className={clsx(
              'shrink-0 font-medium',
              cmd.status === 'success' ? 'text-emerald-400' : 'text-red-400',
            )}>
              {cmd.status === 'success' ? '✓' : '✗'}
            </span>
            <span className="text-zinc-300 truncate">{cmd.command}</span>
            <span className="text-zinc-600 shrink-0 ml-auto">{cmd.latency}ms</span>
          </div>
        ))}
      </div>
    </div>
  );
}
