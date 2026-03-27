import { TelemetryFrame } from '../types/devices';

interface DeviceProfile {
  baseCpu: number;
  baseMemory: number;
  baseTemp: number;
}

const PROFILES: Record<string, DeviceProfile> = {
  'atv-001': { baseCpu: 22, baseMemory: 55, baseTemp: 46 },
  'roku-001': { baseCpu: 34, baseMemory: 42, baseTemp: 52 },
  'ftv-001': { baseCpu: 68, baseMemory: 72, baseTemp: 70 }, // busy
  'cc-001':  { baseCpu: 28, baseMemory: 46, baseTemp: 49 },
  'stb-001': { baseCpu: 0,  baseMemory: 0,  baseTemp: 25 }, // offline
  'ps5-001': { baseCpu: 32, baseMemory: 62, baseTemp: 57 },
};

const state: Record<string, { cpu: number; memory: number; temp: number }> = {};

function noise(amp: number) {
  return (Math.random() - 0.5) * 2 * amp;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export function generateTelemetryFrame(deviceId: string): TelemetryFrame {
  if (deviceId === 'stb-001') {
    return {
      deviceId,
      timestamp: Date.now(),
      cpu: 0, memory: 0, temperature: 25,
      networkIn: 0, networkOut: 0, fps: 0,
    };
  }

  const p = PROFILES[deviceId] ?? { baseCpu: 30, baseMemory: 50, baseTemp: 50 };
  const s = state[deviceId] ?? { cpu: p.baseCpu, memory: p.baseMemory, temp: p.baseTemp };

  const cpu    = clamp(s.cpu    + noise(7),  5, 95);
  const memory = clamp(s.memory + noise(2.5), 20, 92);
  const temp   = clamp(s.temp   + noise(1.5), 35, 90);

  state[deviceId] = { cpu, memory, temp };

  return {
    deviceId,
    timestamp: Date.now(),
    cpu: Math.round(cpu),
    memory: Math.round(memory),
    temperature: Math.round(temp),
    networkIn:  Math.round(Math.random() * 8_000_000 + 1_500_000),
    networkOut: Math.round(Math.random() * 600_000   + 80_000),
    fps: Math.round(Math.random() * 4 + 58),
  };
}
