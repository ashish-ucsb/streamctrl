import { Device } from '../../types/devices';
import { DEVICES } from '../../data/devices';
import { DeviceCard } from './DeviceCard';
import { useEffect, useState } from 'react';
import { fleetMetrics$ } from '../../streams/fleetMetrics';
import { FleetMetrics } from '../../types/devices';
import { Activity, Wifi, Server } from 'lucide-react';

interface Props {
  onSelectDevice: (device: Device) => void;
}

export function DeviceFleet({ onSelectDevice }: Props) {
  const [fleet, setFleet] = useState<FleetMetrics | null>(null);

  useEffect(() => {
    const sub = fleetMetrics$.subscribe(setFleet);
    return () => sub.unsubscribe();
  }, []);

  const online = DEVICES.filter(d => d.status !== 'offline').length;

  return (
    <div className="space-y-5">
      {/* Fleet Summary Bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: 'Online Devices',
            value: `${online} / ${DEVICES.length}`,
            icon: Server,
            color: 'text-emerald-400',
          },
          {
            label: 'Fleet Avg CPU',
            value: fleet ? `${fleet.avgCpu}%` : '—',
            icon: Activity,
            color: fleet && fleet.avgCpu > 70 ? 'text-amber-400' : 'text-cyan-400',
          },
          {
            label: 'Fleet Avg Temp',
            value: fleet ? `${fleet.avgTemperature}°C` : '—',
            icon: Wifi,
            color: fleet && fleet.avgTemperature > 70 ? 'text-red-400' : 'text-violet-400',
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 flex items-center gap-3">
            <Icon className={`h-4 w-4 shrink-0 ${color}`} />
            <div>
              <p className="text-xs text-zinc-500">{label}</p>
              <p className={`text-lg font-semibold font-mono ${color}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {DEVICES.map(device => (
          <DeviceCard key={device.id} device={device} onSelect={onSelectDevice} />
        ))}
      </div>
    </div>
  );
}
