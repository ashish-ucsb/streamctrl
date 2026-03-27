import { useState, useEffect } from 'react';
import { TelemetryFrame } from '../types/devices';
import { getDeviceTelemetry$ } from '../streams/deviceTelemetry';
import { generateTelemetryFrame } from '../utils/telemetryGenerator';

export function useDeviceStream(deviceId: string): TelemetryFrame {
  const [frame, setFrame] = useState<TelemetryFrame>(() =>
    generateTelemetryFrame(deviceId)
  );

  useEffect(() => {
    const sub = getDeviceTelemetry$(deviceId).subscribe(setFrame);
    return () => sub.unsubscribe();
  }, [deviceId]);

  return frame;
}
