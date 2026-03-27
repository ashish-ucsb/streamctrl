import { Device } from '../../types/devices';
import { useDeviceStream } from '../../hooks/useDeviceStream';
import { DeviceStatus } from './DeviceStatus';
import { emitCommand } from '../../streams/commandStream';
import { DEVICE_COLORS } from '../../data/devices';
import { clsx } from 'clsx';
import {
  Cpu, MemoryStick, Thermometer, Tv2, RefreshCw, Camera, Play,
} from 'lucide-react';

interface Props {
  device: Device;
  onSelect: (device: Device) => void;
}

function Bar({ value, colorFn }: { value: number; colorFn: (v: number) => string }) {
  return (
    <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
      <div
        className={clsx('h-full rounded-full transition-all duration-700', colorFn(value))}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function cpuColor(v: number) {
  if (v > 80) return 'bg-red-500';
  if (v > 60) return 'bg-amber-500';
  return 'bg-cyan-500';
}

function tempColor(v: number) {
  if (v > 80) return 'text-red-400';
  if (v > 60) return 'text-amber-400';
  return 'text-emerald-400';
}

function memColor(v: number) {
  if (v > 85) return 'bg-red-500';
  if (v > 70) return 'bg-amber-500';
  return 'bg-violet-500';
}

function formatUptime(seconds: number) {
  if (seconds === 0) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

export function DeviceCard({ device, onSelect }: Props) {
  const frame = useDeviceStream(device.id);
  const accentColor = DEVICE_COLORS[device.id] ?? '#22d3ee';

  function sendCmd(command: string, params?: Record<string, unknown>) {
    emitCommand({
      deviceId: device.id,
      command,
      parameters: params,
      status: device.status === 'offline' ? 'failure' : 'success',
      latency: Math.round(Math.random() * 60 + 8),
    });
  }

  const isOffline = device.status === 'offline';

  return (
    <div
      className={clsx(
        'relative rounded-xl border bg-zinc-950 transition-all duration-200 group',
        'hover:border-zinc-600 cursor-pointer select-none',
        isOffline ? 'border-zinc-800 opacity-60' : 'border-zinc-800',
      )}
      style={{ boxShadow: isOffline ? 'none' : `0 0 0 0 ${accentColor}` }}
      onClick={() => onSelect(device)}
    >
      {/* top accent bar */}
      <div
        className="h-0.5 w-full rounded-t-xl"
        style={{ background: isOffline ? '#3f3f46' : accentColor }}
      />

      <div className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Tv2 className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} />
              <h3 className="font-semibold text-sm text-zinc-100 truncate">{device.name}</h3>
            </div>
            <p className="text-xs text-zinc-500 font-mono mt-0.5">{device.model} · {device.ip}</p>
          </div>
          <DeviceStatus status={device.status} />
        </div>

        {/* OS + App */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500 font-mono truncate">{device.os}</span>
          <span className="text-zinc-300 font-medium truncate ml-2">{device.activeApp}</span>
        </div>

        {/* Metrics */}
        {!isOffline && (
          <div className="space-y-2">
            {/* CPU */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 flex items-center gap-1">
                  <Cpu className="h-3 w-3" /> CPU
                </span>
                <span className={clsx('font-mono font-medium', frame.cpu > 80 ? 'text-red-400' : frame.cpu > 60 ? 'text-amber-400' : 'text-zinc-300')}>
                  {frame.cpu}%
                </span>
              </div>
              <Bar value={frame.cpu} colorFn={cpuColor} />
            </div>

            {/* Memory */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 flex items-center gap-1">
                  <MemoryStick className="h-3 w-3" /> MEM
                </span>
                <span className={clsx('font-mono font-medium', frame.memory > 85 ? 'text-red-400' : 'text-zinc-300')}>
                  {frame.memory}%
                </span>
              </div>
              <Bar value={frame.memory} colorFn={memColor} />
            </div>

            {/* Temp + Uptime */}
            <div className="flex items-center justify-between pt-0.5">
              <span className={clsx('text-xs font-mono flex items-center gap-1', tempColor(frame.temperature))}>
                <Thermometer className="h-3 w-3" />
                {frame.temperature}°C
              </span>
              <span className="text-xs text-zinc-500 font-mono">
                ↑ {formatUptime(device.uptime)}
              </span>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-1.5 pt-1 border-t border-zinc-800/60">
          <button
            onClick={e => { e.stopPropagation(); sendCmd('REBOOT'); }}
            className="flex-1 flex items-center justify-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-md py-1.5 transition-colors"
            title="Reboot"
          >
            <RefreshCw className="h-3 w-3" /> Reboot
          </button>
          <button
            onClick={e => { e.stopPropagation(); sendCmd('SCREENSHOT'); }}
            className="flex-1 flex items-center justify-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-md py-1.5 transition-colors"
            title="Screenshot"
          >
            <Camera className="h-3 w-3" /> Screenshot
          </button>
          <button
            onClick={e => { e.stopPropagation(); sendCmd('LAUNCH_APP', { app: 'Disney+' }); }}
            className="flex-1 flex items-center justify-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-md py-1.5 transition-colors"
            title="Open Disney+"
          >
            <Play className="h-3 w-3" /> D+
          </button>
        </div>
      </div>
    </div>
  );
}
