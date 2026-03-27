import { interval, Observable } from 'rxjs';
import { map, share } from 'rxjs/operators';
import { TelemetryFrame } from '../types/devices';
import { generateTelemetryFrame } from '../utils/telemetryGenerator';

// Shared, lazily-created stream per device
const cache = new Map<string, Observable<TelemetryFrame>>();

export function getDeviceTelemetry$(deviceId: string): Observable<TelemetryFrame> {
  if (!cache.has(deviceId)) {
    const stream$ = interval(2000).pipe(
      map(() => generateTelemetryFrame(deviceId)),
      share() // multicast — one timer, many subscribers
    );
    cache.set(deviceId, stream$);
  }
  return cache.get(deviceId)!;
}
