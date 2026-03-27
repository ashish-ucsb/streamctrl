import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DEVICES, DEVICE_COLORS } from '../../data/devices';
import { getDeviceTelemetry$ } from '../../streams/deviceTelemetry';
import { TelemetryFrame } from '../../types/devices';

interface Point { name: string; id: string; mbps: number }

function toMbps(bytes: number) {
  return parseFloat((bytes / 1_000_000).toFixed(2));
}

export function NetworkChart() {
  const [data, setData] = useState<Point[]>(
    DEVICES.map(d => ({ name: d.name.replace('Fire TV ', 'Fire ').replace('Chromecast ', 'CC '), id: d.id, mbps: 0 }))
  );

  useEffect(() => {
    const subs = DEVICES.filter(d => d.status !== 'offline').map(device =>
      getDeviceTelemetry$(device.id).subscribe((frame: TelemetryFrame) => {
        setData(prev => prev.map(p =>
          p.id === device.id ? { ...p, mbps: toMbps(frame.networkIn) } : p
        ));
      })
    );
    return () => subs.forEach(s => s.unsubscribe());
  }, []);

  const tooltipStyle = {
    backgroundColor: '#09090b',
    border: '1px solid #27272a',
    borderRadius: '8px',
    fontSize: 11,
    fontFamily: '"JetBrains Mono", monospace',
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <p className="text-sm font-semibold text-zinc-200 mb-3">Network Throughput — Inbound (Mbps)</p>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barCategoryGap="28%">
          <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#52525b', fontFamily: '"JetBrains Mono"' }} />
          <YAxis tick={{ fontSize: 10, fill: '#52525b' }} unit=" Mb" width={42} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} Mbps`, 'Inbound']} />
          <Bar dataKey="mbps" radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {data.map(entry => (
              <Cell key={entry.id} fill={DEVICE_COLORS[entry.id] ?? '#22d3ee'} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
