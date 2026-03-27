import { MetricsChart } from './MetricsChart';
import { NetworkChart } from './NetworkChart';
import { useState, useEffect } from 'react';
import { fleetMetrics$ } from '../../streams/fleetMetrics';
import { FleetMetrics } from '../../types/devices';
import { Activity, Thermometer, Wifi, Server } from 'lucide-react';

export function Analytics() {
  const [fleet, setFleet] = useState<FleetMetrics | null>(null);

  useEffect(() => {
    const sub = fleetMetrics$.subscribe(setFleet);
    return () => sub.unsubscribe();
  }, []);

  const stats = fleet ? [
    { label: 'Fleet Avg CPU',  value: `${fleet.avgCpu}%`,         icon: Activity,     color: 'text-cyan-400' },
    { label: 'Fleet Avg MEM',  value: `${fleet.avgMemory}%`,      icon: Server,       color: 'text-violet-400' },
    { label: 'Avg Temperature',value: `${fleet.avgTemperature}°C`,icon: Thermometer,  color: 'text-amber-400' },
    { label: 'Total Net In',   value: `${(fleet.totalNetworkIn / 1e6).toFixed(1)} Mbps`, icon: Wifi, color: 'text-emerald-400' },
  ] : [];

  return (
    <div className="space-y-5">
      {/* Fleet stat pills */}
      {fleet && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 flex items-center gap-3">
              <Icon className={`h-4 w-4 shrink-0 ${color}`} />
              <div>
                <p className="text-xs text-zinc-500">{label}</p>
                <p className={`text-lg font-semibold font-mono ${color}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts 2-col */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        <MetricsChart metric="cpu"         label="CPU Usage — All Devices (%)"    unit="%" />
        <MetricsChart metric="memory"      label="Memory Usage — All Devices (%)" unit="%" useArea />
        <MetricsChart metric="temperature" label="Temperature Trends (°C)"         unit="°" />
        <NetworkChart />
      </div>
    </div>
  );
}
