import { DeviceCommand } from '../types/devices';
import { DEVICES } from '../data/devices';

export function exportCommandsToCSV(commands: DeviceCommand[]): void {
  const headers = ['Timestamp', 'Device ID', 'Device Name', 'Command', 'Parameters', 'Status', 'Latency (ms)'];

  const rows = commands.map(cmd => {
    const device = DEVICES.find(d => d.id === cmd.deviceId);
    return [
      new Date(cmd.timestamp).toISOString(),
      cmd.deviceId,
      device?.name ?? cmd.deviceId,
      cmd.command,
      cmd.parameters ? JSON.stringify(cmd.parameters) : '',
      cmd.status,
      cmd.latency.toString(),
    ];
  });

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `streamctrl-commands-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
