import { useState } from 'react';
import { generatePDFReport } from '../../utils/reportGenerator';
import { DEVICES } from '../../data/devices';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { TestSuite } from '../../types/devices';
import { buildInitialSuites } from '../../data/testSuites';
import { FileDown, CheckCircle2, Clock } from 'lucide-react';

type SuiteMap = Record<string, TestSuite[]>;

interface HistoryEntry {
  id: string;
  deviceName: string;
  generatedAt: string;
  suiteCount: number;
  passed: number;
  total: number;
}

export function ReportGenerator() {
  const [selectedDevice, setSelectedDevice] = useState(DEVICES[0].id);
  const [generating, setGenerating] = useState(false);
  const [suiteMap] = useLocalStorage<SuiteMap>('streamctrl_test_suites', {});
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('streamctrl_reports', []);

  function getSuites(deviceId: string): TestSuite[] {
    return suiteMap[deviceId] ?? buildInitialSuites(deviceId);
  }

  async function generate() {
    setGenerating(true);
    const device = DEVICES.find(d => d.id === selectedDevice)!;
    const suites = getSuites(selectedDevice);
    const now = new Date();

    generatePDFReport({ device, testSuites: suites, generatedAt: now });

    const passed = suites.reduce((s, su) => s + su.testCases.filter(t => t.status === 'pass').length, 0);
    const total  = suites.reduce((s, su) => s + su.testCases.length, 0);

    setHistory(prev => [{
      id: `rpt-${Date.now()}`,
      deviceName: device.name,
      generatedAt: now.toISOString(),
      suiteCount: suites.filter(s => s.status === 'complete').length,
      passed,
      total,
    }, ...prev].slice(0, 20));

    setTimeout(() => setGenerating(false), 800);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Generator card */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
        <h2 className="font-semibold text-zinc-100">Generate Test Report</h2>
        <p className="text-sm text-zinc-500">
          Creates a professional PDF report with device info, test results, and executive summary.
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-zinc-500 mb-1.5 block uppercase tracking-wider">Target Device</label>
            <select
              value={selectedDevice}
              onChange={e => setSelectedDevice(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 text-zinc-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-cyan-700"
            >
              {DEVICES.map(d => (
                <option key={d.id} value={d.id}>{d.name} — {d.ip}</option>
              ))}
            </select>
          </div>

          {/* Preview summary */}
          {(() => {
            const suites = getSuites(selectedDevice);
            const completed = suites.filter(s => s.status === 'complete');
            const passed = suites.reduce((s, su) => s + su.testCases.filter(t => t.status === 'pass').length, 0);
            const total  = suites.reduce((s, su) => s + su.testCases.length, 0);
            return (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xs text-zinc-500">Suites Completed</p>
                  <p className="text-lg font-semibold font-mono text-zinc-200">{completed.length}/{suites.length}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Tests Passed</p>
                  <p className="text-lg font-semibold font-mono text-emerald-400">{passed}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Pass Rate</p>
                  <p className="text-lg font-semibold font-mono text-cyan-400">
                    {total > 0 ? Math.round((passed / total) * 100) : 0}%
                  </p>
                </div>
              </div>
            );
          })()}
        </div>

        <button
          onClick={generate}
          disabled={generating}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-sm transition-colors"
        >
          <FileDown className="h-4 w-4" />
          {generating ? 'Generating PDF…' : 'Download PDF Report'}
        </button>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
          <h2 className="font-semibold text-zinc-100 text-sm">Report History</h2>
          <div className="space-y-2">
            {history.map(entry => (
              <div key={entry.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-200 truncate">{entry.deviceName}</p>
                  <p className="text-xs text-zinc-500 font-mono">
                    {entry.suiteCount} suites · {entry.passed}/{entry.total} passed
                  </p>
                </div>
                <span className="text-xs text-zinc-600 flex items-center gap-1 shrink-0 font-mono">
                  <Clock className="h-3 w-3" />
                  {new Date(entry.generatedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
