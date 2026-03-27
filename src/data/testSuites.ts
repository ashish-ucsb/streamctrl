import { TestSuite } from '../types/devices';

type SuiteTemplate = Omit<TestSuite, 'device' | 'status' | 'startTime' | 'endTime'>;

export const TEST_SUITE_TEMPLATES: SuiteTemplate[] = [
  {
    id: 'app-launch',
    name: 'App Launch Test',
    description: 'Launches Disney+ and measures time to first frame',
    testCases: [
      { id: 'al-1', name: 'Cold Launch Disney+', description: 'Launch app from idle state', status: 'idle', logs: [] },
      { id: 'al-2', name: 'Measure TTFF', description: 'Time to first frame < 3 000ms', status: 'idle', logs: [] },
      { id: 'al-3', name: 'Verify Home Screen', description: 'All home screen elements visible', status: 'idle', logs: [] },
      { id: 'al-4', name: 'Authentication Check', description: 'User session persists correctly', status: 'idle', logs: [] },
    ],
  },
  {
    id: 'playback-stability',
    name: 'Playback Stability Test',
    description: 'Plays 4K content for 60 s and monitors buffering events',
    testCases: [
      { id: 'ps-1', name: 'Start 4K Playback', description: 'Begin 4K/HDR stream', status: 'idle', logs: [] },
      { id: 'ps-2', name: 'Monitor Buffer Events', description: '< 2 buffering events in 60 s', status: 'idle', logs: [] },
      { id: 'ps-3', name: 'Verify ABR Adaptation', description: 'Bitrate switches correctly', status: 'idle', logs: [] },
      { id: 'ps-4', name: 'Check Audio Sync', description: 'A/V sync within ±40 ms', status: 'idle', logs: [] },
      { id: 'ps-5', name: 'Subtitle Rendering', description: 'Subtitles display correctly', status: 'idle', logs: [] },
    ],
  },
  {
    id: 'deep-link',
    name: 'Deep Link Test',
    description: 'Validates 5 deep link navigations route to correct content',
    testCases: [
      { id: 'dl-1', name: 'Movie Deep Link', description: 'Navigate to specific movie', status: 'idle', logs: [] },
      { id: 'dl-2', name: 'Series Episode Link', description: 'Navigate to specific episode', status: 'idle', logs: [] },
      { id: 'dl-3', name: 'Live Channel Link', description: 'Navigate to live stream', status: 'idle', logs: [] },
      { id: 'dl-4', name: 'Search Deep Link', description: 'Navigate with search query param', status: 'idle', logs: [] },
      { id: 'dl-5', name: 'Profile Link', description: 'Navigate to user profile settings', status: 'idle', logs: [] },
    ],
  },
  {
    id: 'performance-benchmark',
    name: 'Performance Benchmark',
    description: 'Measures CPU and memory under sustained 4K load',
    testCases: [
      { id: 'pb-1', name: 'Idle Baseline', description: 'Record idle CPU/memory metrics', status: 'idle', logs: [] },
      { id: 'pb-2', name: '4K Load Test', description: 'Apply full 4K playback load', status: 'idle', logs: [] },
      { id: 'pb-3', name: 'Thermal Check', description: 'Monitor temperature rise over 3 min', status: 'idle', logs: [] },
      { id: 'pb-4', name: 'Memory Leak Detection', description: 'Check for memory growth over 5 min', status: 'idle', logs: [] },
    ],
  },
  {
    id: 'network-resilience',
    name: 'Network Resilience Test',
    description: 'Simulates packet loss and validates recovery behaviour',
    testCases: [
      { id: 'nr-1', name: 'Baseline Throughput', description: 'Measure clean network speed', status: 'idle', logs: [] },
      { id: 'nr-2', name: '10% Packet Loss', description: 'Simulate 10% loss, verify buffering', status: 'idle', logs: [] },
      { id: 'nr-3', name: '30% Packet Loss', description: 'Simulate 30% loss, verify ABR fallback', status: 'idle', logs: [] },
      { id: 'nr-4', name: 'Network Recovery', description: 'Restore connection, check resumption', status: 'idle', logs: [] },
      { id: 'nr-5', name: 'DNS Failover Test', description: 'Test CDN fallback behaviour', status: 'idle', logs: [] },
    ],
  },
];

export function buildInitialSuites(deviceId: string): TestSuite[] {
  return TEST_SUITE_TEMPLATES.map(t => ({
    ...t,
    device: deviceId,
    status: 'idle' as const,
    testCases: t.testCases.map(tc => ({ ...tc })),
  }));
}
