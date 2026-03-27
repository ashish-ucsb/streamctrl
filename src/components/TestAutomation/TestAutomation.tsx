import { useState, useEffect } from 'react';
import { TestSuite, Device } from '../../types/devices';
import { TestSuiteCard } from './TestSuite';
import { DEVICES } from '../../data/devices';
import { buildInitialSuites } from '../../data/testSuites';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Play, RotateCcw } from 'lucide-react';

const LS_KEY = 'streamctrl_test_suites';

function cloneDeep<T>(v: T): T { return JSON.parse(JSON.stringify(v)); }

async function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

type SuiteMap = Record<string, TestSuite[]>; // deviceId → suites

interface Props { device: Device | null }

export function TestAutomation({ device }: Props) {
  const [selectedDevice, setSelectedDevice] = useState(device);
  const [suiteMap, setSuiteMap] = useLocalStorage<SuiteMap>(LS_KEY, {});
  const [running, setRunning] = useState(false);

  // Init suites for device if not present
  useEffect(() => {
    setSuiteMap(prev => {
      if (prev[selectedDevice]) return prev;
      return { ...prev, [selectedDevice]: buildInitialSuites(selectedDevice) };
    });
  }, [selectedDevice]);

  const suites: TestSuite[] = suiteMap[selectedDevice] ?? buildInitialSuites(selectedDevice);

  function updateSuites(updater: (suites: TestSuite[]) => TestSuite[]) {
    setSuiteMap(prev => ({
      ...prev,
      [selectedDevice]: updater(prev[selectedDevice] ?? buildInitialSuites(selectedDevice)),
    }));
  }

  async function runSuite(suiteId: string) {
    if (running) return;
    setRunning(true);

    // Reset suite
    updateSuites(suites =>
      suites.map(s => s.id !== suiteId ? s : {
        ...s,
        status: 'running',
        startTime: Date.now(),
        endTime: undefined,
        testCases: s.testCases.map(tc => ({ ...tc, status: 'idle', duration: undefined, logs: [] })),
      })
    );

    // Run each test case
    const idx = suites.findIndex(s => s.id === suiteId);
    if (idx === -1) { setRunning(false); return; }

    const suite = cloneDeep(suites[idx]);

    for (let i = 0; i < suite.testCases.length; i++) {
      // Mark running
      updateSuites(ss => ss.map(s => s.id !== suiteId ? s : {
        ...s,
        testCases: s.testCases.map((tc, j) => j === i ? { ...tc, status: 'running' } : tc),
      }));

      const duration = Math.round(Math.random() * 1400 + 200);
      await sleep(duration);

      const pass = Math.random() > 0.18;
      updateSuites(ss => ss.map(s => s.id !== suiteId ? s : {
        ...s,
        testCases: s.testCases.map((tc, j) => j === i ? {
          ...tc,
          status: pass ? 'pass' : 'fail',
          duration,
          logs: pass
            ? [`✓ ${tc.name} completed in ${duration}ms`]
            : [`✗ ${tc.name} failed: assertion mismatch at step ${Math.ceil(Math.random() * 3)}`],
        } : tc),
      }));
    }

    // Mark complete
    updateSuites(ss => ss.map(s => s.id !== suiteId ? s : {
      ...s,
      status: 'complete',
      endTime: Date.now(),
    }));

    setRunning(false);
  }

  async function runAll() {
    for (const suite of suites) {
      await runSuite(suite.id);
    }
  }

  function reset() {
    setSuiteMap(prev => ({ ...prev, [selectedDevice]: buildInitialSuites(selectedDevice) }));
  }

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={selectedDevice}
          onChange={e => setSelectedDevice(e.target.value)}
          className="bg-zinc-900 border border-zinc-700 text-zinc-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-700"
        >
          {DEVICES.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        <button
          onClick={runAll}
          disabled={running}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-sm transition-colors"
        >
          <Play className="h-4 w-4" />
          Run All Suites
        </button>

        <button
          onClick={reset}
          disabled={running}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-zinc-100 disabled:opacity-50 text-sm transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>

        {/* Summary badges */}
        <div className="ml-auto flex gap-2 text-xs font-mono">
          <span className="px-2 py-1 rounded-full bg-emerald-950/50 border border-emerald-800 text-emerald-400">
            {suites.reduce((s, su) => s + su.testCases.filter(t => t.status === 'pass').length, 0)} pass
          </span>
          <span className="px-2 py-1 rounded-full bg-red-950/50 border border-red-800 text-red-400">
            {suites.reduce((s, su) => s + su.testCases.filter(t => t.status === 'fail').length, 0)} fail
          </span>
        </div>
      </div>

      {/* Suite cards */}
      <div className="space-y-3">
        {suites.map(suite => (
          <TestSuiteCard key={suite.id} suite={suite} onRun={runSuite} />
        ))}
      </div>
    </div>
  );
}
