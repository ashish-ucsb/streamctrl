import { Subject } from 'rxjs';
import { DeviceCommand } from '../types/devices';

// Global command bus — every button press is pushed here
export const command$ = new Subject<DeviceCommand>();

let seq = 0;

export function emitCommand(
  partial: Omit<DeviceCommand, 'id' | 'timestamp'>
): DeviceCommand {
  const cmd: DeviceCommand = {
    ...partial,
    id: `cmd-${Date.now()}-${(++seq).toString(36)}`,
    timestamp: Date.now(),
  };
  command$.next(cmd);
  return cmd;
}
