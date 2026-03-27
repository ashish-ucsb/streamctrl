import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';
import { TelemetryFrame } from '../../types/devices';
import { DEVICE_COLORS, DEVICES } from '../../data/devices';
import { getDeviceTelemetry$ } from '../../streams/deviceTelemetry';

const MAX_POINTS = 30;

type MetricKey = 'cpu' | 'memory' | 'temperature';

interface ChartPoint {
  time: string;
  [key: string]: string | number;
}

interface Props { metric: MetricKey; label: string; unit: string; useArea?: boolean }

function toTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function MetricsChart({ metric, label, unit, useArea }: Props) {
  const [data, setData] = useState<ChartPoint[]>([]);
  const latestRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const subs = DEVICES
      .filter(d => d.status !== 'offline')
      .map(d =>
        getDeviceTelemetry$(d.id).subscribe((frame: TelemetryFrame) => {
          latestRef.current[d.id] = frame[metric];
          const point: ChartPoint = {
            time: toTime(frame.timestamp),
            ...Object.fromEntries(
              DEVICES.filter(dev => dev.status !== 'offline').map(dev => [dev.id, latestRef.current[dev.id] ?? 0])
            ),
          };
          setData(prev => [...prev.slice(-(MAX_POINTS - 1)), point]);
        })
      );
    return () => subs.forEach(s => s.unsubscribe());
  }, [metric]);

  const ChartComponent = useArea ? AreaChart : LineChart;

  const customTooltipStyle = {
    backgroundColor: '#09090b',
    border: '1px solid #27272a',
    borderRadius: '8px',
    fontSize: 11,
    fontFamily: '"JetBrains Mono", monospace',
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <p className="text-sm font-semibold text-zinc-200 mb-3">{label}</p>
      <ResponsiveContainer width="100%" height={160}>
        <ChartComponent data={data}>
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#52525b', fontFamily: '"JetBrains Mono"' }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 10, fill: '#52525b', fontFamily: '"JetBrains Mono"' }} domain={[0, metric === 'temperature' ? 100 : 100]} unit={unit} width={38} />
          <Tooltip contentStyle={customTooltipStyle} labelStyle={{ color: '#a1a1aa' }} />
          <Legend
            wrapperStyle={{ fontSize: 10, fontFamily: '"JetBrains Mono", monospace', paddingTop: 8 }}
            formatter={(val) => DEVICES.find(d => d.id === val)?.name ?? val}
          />
          {DEVICES.filter(d => d.status !== 'offline').map(device => (
            useArea ? (
              <Area
                key={device.id}
                type="monotone"
                dataKey={device.id}
                stroke={DEVICE_COLORS[device.id]}
                fill={`${DEVICE_COLORS[device.id]}18`}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            ) : (
              <Line
                key={device.id}
                type="monotone"
                dataKey={device.id}
                stroke={DEVICE_COLORS[device.id]}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            )
          ))}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}
