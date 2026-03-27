import { Subject, merge } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { Alert, TelemetryFrame } from '../types/devices';
import { DEVICES } from '../data/devices';
import { getDeviceTelemetry$ } from './deviceTelemetry';

export const manualAlert$ = new Subject<Alert>();

// Throttle: only fire one alert per device per type per 30 s
const lastAlertTime: Record<string, number> = {};

function makeAlert(frame: TelemetryFrame): Alert | null {
  const now = Date.now();

  if (frame.cpu > 90) {
    const key = `${frame.deviceId}-cpu`;
    if (now - (lastAlertTime[key] ?? 0) < 30_000) return null;
    lastAlertTime[key] = now;
    return {
      id: `${key}-${now}`,
      deviceId: frame.deviceId,
      type: 'cpu',
      severity: 'critical',
      message: `CPU usage critical: ${frame.cpu}%`,
      timestamp: now,
      acknowledged: false,
    };
  }

  if (frame.temperature > 83) {
    const key = `${frame.deviceId}-temp`;
    if (now - (lastAlertTime[key] ?? 0) < 30_000) return null;
    lastAlertTime[key] = now;
    return {
      id: `${key}-${now}`,
      deviceId: frame.deviceId,
      type: 'temperature',
      severity: frame.temperature > 88 ? 'critical' : 'warning',
      message: `Temperature ${frame.temperature > 88 ? 'critical' : 'high'}: ${frame.temperature}°C`,
      timestamp: now,
      acknowledged: false,
    };
  }

  if (frame.memory > 88) {
    const key = `${frame.deviceId}-mem`;
    if (now - (lastAlertTime[key] ?? 0) < 30_000) return null;
    lastAlertTime[key] = now;
    return {
      id: `${key}-${now}`,
      deviceId: frame.deviceId,
      type: 'memory',
      severity: 'warning',
      message: `Memory usage high: ${frame.memory}%`,
      timestamp: now,
      acknowledged: false,
    };
  }

  return null;
}

const deviceAlerts$ = DEVICES
  .filter(d => d.status !== 'offline')
  .map(d =>
    getDeviceTelemetry$(d.id).pipe(
      map(frame => makeAlert(frame)),
      filter((a): a is Alert => a !== null)
    )
  );

export const alerts$ = merge(manualAlert$, ...deviceAlerts$);
