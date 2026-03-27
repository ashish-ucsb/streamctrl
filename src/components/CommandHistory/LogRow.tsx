import { DeviceCommand } from '../../types/devices';
import { DEVICES } from '../../data/devices';
import { DEVICE_COLORS } from '../../data/devices';
import { clsx } from 'clsx';

interface Props { cmd: DeviceCommand }

export function LogRow({ cmd }: Props) {
  const device = DEVICES.find(d => d.id === cmd.deviceId);
  const color = DEVICE_COLORS[cmd.deviceId] ?? '#22d3ee';

  return (
    <tr className={clsx(
      'border-b border-zinc-800/40 hover:bg-zinc-900/50 transition-colors text-xs font-mono',
      cmd.status === 'failure' && 'bg-red-950/10',
    )}>
      <td className="py-2 px-3 text-zinc-500 whitespace-nowrap tabular-nums">
        {new Date(cmd.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </td>
      <td className="py-2 px-3 whitespace-nowrap">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: color }} />
          <span className="text-zinc-300">{device?.name ?? cmd.deviceId}</span>
        </span>
      </td>
      <td className="py-2 px-3 text-cyan-300 whitespace-nowrap">{cmd.command}</td>
      <td className="py-2 px-3 text-zinc-500 max-w-[180px] truncate">
        {cmd.parameters ? JSON.stringify(cmd.parameters) : '—'}
      </td>
      <td className="py-2 px-3">
        <span className={clsx(
          'px-1.5 py-0.5 rounded text-xs font-medium',
          cmd.status === 'success' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400',
        )}>
          {cmd.status}
        </span>
      </td>
      <td className="py-2 px-3 text-zinc-500 text-right tabular-nums">{cmd.latency}ms</td>
    </tr>
  );
}
