import { Device } from '../../types/devices';
import { emitCommand } from '../../streams/commandStream';
import { STREAMING_APPS } from '../../data/devices';
import { DPad } from './DPad';
import { MediaControls } from './MediaControls';
import { CommandLog } from './CommandLog';
import { DEVICE_COLORS } from '../../data/devices';
import { Home, ArrowLeft, Menu, Search, Tv2, Hash } from 'lucide-react';
import { clsx } from 'clsx';

interface Props { device: Device | null }

function SmallBtn({ label, cmd, onCmd, icon: Icon }: {
  label: string; cmd: string; onCmd: (c: string, p?: Record<string,unknown>) => void;
  icon?: React.ElementType;
}) {
  return (
    <button
      onClick={() => onCmd(cmd)}
      className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 active:scale-90 border border-zinc-700 text-zinc-400 hover:text-zinc-100 transition-all duration-75 text-xs select-none"
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      <span>{label}</span>
    </button>
  );
}

export function RemoteControl({ device }: Props) {
  if (!device) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-600">
        <div className="text-center">
          <Tv2 className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Select a device from the Fleet tab</p>
        </div>
      </div>
    );
  }

  const accentColor = DEVICE_COLORS[device.id] ?? '#22d3ee';
  const isOffline = device.status === 'offline';

  function send(cmd: string, params?: Record<string, unknown>) {
    emitCommand({
      deviceId: device!.id,
      command: cmd,
      parameters: params,
      status: isOffline ? 'failure' : 'success',
      latency: Math.round(Math.random() * 60 + 8),
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5">
      {/* Remote Body */}
      <div className="space-y-5">
        {/* Device Info */}
        <div
          className="rounded-xl border bg-zinc-950 p-4"
          style={{ borderColor: `${accentColor}33` }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="h-2 w-2 rounded-full" style={{ background: accentColor }} />
            <span className="font-semibold text-sm text-zinc-100">{device.name}</span>
            {isOffline && (
              <span className="ml-auto text-xs text-red-400 border border-red-800 rounded px-1.5 py-0.5 font-mono">OFFLINE</span>
            )}
          </div>
          <p className="text-xs text-zinc-500 font-mono">{device.ip} · {device.os}</p>
        </div>

        {/* Remote Panel */}
        <div className={clsx(
          'rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-5',
          isOffline && 'opacity-50 pointer-events-none',
        )}>
          {/* Nav buttons */}
          <div className="flex justify-center gap-2">
            {[
              { label: 'HOME', cmd: 'HOME', icon: Home },
              { label: 'BACK', cmd: 'BACK', icon: ArrowLeft },
              { label: 'MENU', cmd: 'MENU', icon: Menu },
              { label: 'SEARCH', cmd: 'SEARCH', icon: Search },
            ].map(({ label, cmd, icon }) => (
              <SmallBtn key={cmd} label={label} cmd={cmd} onCmd={send} icon={icon} />
            ))}
          </div>

          <div className="border-t border-zinc-800" />

          {/* D-Pad */}
          <DPad onCommand={send} />

          <div className="border-t border-zinc-800" />

          {/* Media Controls */}
          <MediaControls onCommand={send} />

          <div className="border-t border-zinc-800" />

          {/* Number Pad */}
          <div>
            <p className="text-xs text-zinc-600 text-center mb-2 uppercase tracking-wider flex items-center justify-center gap-1">
              <Hash className="h-3 w-3" /> Number Pad
            </p>
            <div className="grid grid-cols-3 gap-1.5 max-w-[160px] mx-auto">
              {[1,2,3,4,5,6,7,8,9,'*',0,'#'].map(n => (
                <button
                  key={n}
                  onClick={() => send(`NUM_${n}`)}
                  className="h-8 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white text-xs font-mono active:scale-90 transition-all duration-75 select-none"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-800" />

          {/* App Shortcuts */}
          <div>
            <p className="text-xs text-zinc-600 text-center mb-2 uppercase tracking-wider">App Shortcuts</p>
            <div className="grid grid-cols-2 gap-1.5">
              {STREAMING_APPS.slice(0, 6).map(app => (
                <button
                  key={app}
                  onClick={() => send('LAUNCH_APP', { app })}
                  className="text-xs px-2 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white active:scale-95 transition-all duration-75 select-none truncate"
                >
                  {app}
                </button>
              ))}
            </div>
          </div>

          {/* Input Selector */}
          <div>
            <p className="text-xs text-zinc-600 text-center mb-2 uppercase tracking-wider">Input</p>
            <div className="flex gap-1.5 justify-center">
              {['HDMI 1', 'HDMI 2', 'AV', 'Optical'].map(input => (
                <button
                  key={input}
                  onClick={() => send('INPUT_SELECT', { input })}
                  className="text-xs px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 active:scale-95 transition-all duration-75 select-none"
                >
                  {input}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Command Log Panel */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 h-[680px] flex flex-col">
        <CommandLog deviceId={device.id} />
      </div>
    </div>
  );
}
