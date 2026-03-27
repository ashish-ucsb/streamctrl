import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { FleetMetrics } from '../types/devices';
import { DEVICES } from '../data/devices';
import { getDeviceTelemetry$ } from './deviceTelemetry';

// Emits whenever ANY device updates; aggregates across the fleet
export const fleetMetrics$ = combineLatest(
  DEVICES.map(d => getDeviceTelemetry$(d.id))
).pipe(
  map((frames): FleetMetrics => {
    const live = frames.filter(f => f.cpu > 0 || f.temperature > 30);
    const n = live.length || 1;
    return {
      timestamp: Date.now(),
      avgCpu:         Math.round(live.reduce((s, f) => s + f.cpu,         0) / n),
      avgMemory:      Math.round(live.reduce((s, f) => s + f.memory,      0) / n),
      avgTemperature: Math.round(live.reduce((s, f) => s + f.temperature, 0) / n),
      totalNetworkIn:  live.reduce((s, f) => s + f.networkIn,  0),
      totalNetworkOut: live.reduce((s, f) => s + f.networkOut, 0),
      onlineCount: live.length,
    };
  })
);
