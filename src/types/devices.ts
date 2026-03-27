export interface Device {
  id: string;
  name: string;
  model: string;
  os: string;
  ip: string;
  status: 'online' | 'offline' | 'busy';
  activeApp: string;
  uptime: number; // seconds
  type: 'apple_tv' | 'roku' | 'fire_tv' | 'chromecast' | 'stb' | 'console';
}

export interface TelemetryFrame {
  deviceId: string;
  timestamp: number;
  cpu: number;        // 0–100
  memory: number;     // 0–100
  temperature: number; // celsius
  networkIn: number;  // bytes/s
  networkOut: number; // bytes/s
  fps: number;
}

export interface DeviceCommand {
  id: string;
  deviceId: string;
  command: string;
  parameters?: Record<string, unknown>;
  timestamp: number;
  status: 'success' | 'failure' | 'pending';
  latency: number; // ms
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  status: 'idle' | 'running' | 'pass' | 'fail';
  duration?: number;
  logs: string[];
}

export interface TestSuite {
  id: string;
  name: string;
  description: string;
  device: string;
  testCases: TestCase[];
  status: 'idle' | 'running' | 'complete';
  startTime?: number;
  endTime?: number;
}

export interface Alert {
  id: string;
  deviceId: string;
  type: 'cpu' | 'temperature' | 'memory' | 'network' | 'crash';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: number;
  acknowledged: boolean;
}

export interface FleetMetrics {
  timestamp: number;
  avgCpu: number;
  avgMemory: number;
  avgTemperature: number;
  totalNetworkIn: number;
  totalNetworkOut: number;
  onlineCount: number;
}

export type Tab = 'fleet' | 'remote' | 'automation' | 'analytics' | 'history' | 'reports';
