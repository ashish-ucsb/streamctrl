import { ReportGenerator } from './ReportGenerator';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { TestSuite } from '../../types/devices';
import { DEVICES } from '../../data/devices';
import { buildInitialSuites } from '../../data/testSuites';
import { FileText, Clock } from 'lucide-react';
import clsx from 'clsx';

export function Reports() {
  const deviceStats = DEVICES.map(d => {
    const key = `streamctrl-tests-${d.id}`;
    try {
      const raw = localStorage.getItem(key);
      const suites: TestSuite[] = raw ? JSON.parse(raw) : buildInitialSuites(d.id);
      const completed = suites.filter(s => s.status === 'complete');
      const total  = completed.reduce((s, su) => s + su.testCases.length, 0);
      const passed = completed.reduce((s, su) => s + su.testCases.filter(t => t.status === 'pass').length, 0);
      return { device: d, total, passed, completed: completed.length, suites: suites.length };
    } catch {
      return { device: d, total: 0, passed: 0, completed: 0, suites: 5 };
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-cyan-400" />
          Reports
        </h2>
        <p className="text-sm text-zinc-500 mt-1">Generate and download professional PDF test reports via jsPDF</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div><ReportGenerator /></div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-zinc-300">Device Test Coverage</h3>
          {deviceStats.map(({ device, total, passed, completed, suites }) => {
            const rate = total > 0 ? Math.round((passed / total) * 100) : null;
            return (
              <div key={device.id} className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{device.name}</p>
                    <p className="text-[11px] font-mono text-zinc-600 mt-0.5">{device.model}</p>
                  </div>
                  <div className="text-right">
                    {rate !== null ? (
                      <span className={clsx('text-sm font-semibold', rate >= 80 ? 'text-emerald-400' : rate >= 50 ? 'text-amber-400' : 'text-red-400')}>
                        {rate}% pass
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-600 flex items-center gap-1"><Clock className="w-3 h-3" /> Not run</span>
                    )}
                    <p className="text-[11px] text-zinc-600 mt-0.5">{completed}/{suites} suites · {passed}/{total} tests</p>
                  </div>
                </div>
                {total > 0 && (
                  <div className="mt-2 h-1 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={clsx('h-full rounded-full transition-all duration-500', rate! >= 80 ? 'bg-emerald-500' : rate! >= 50 ? 'bg-amber-400' : 'bg-red-500')}
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-zinc-300 mb-3">How Reports Work</h3>
        <ol className="space-y-2 text-sm text-zinc-500">
          {[
            'Select a device and run test suites in the Test Automation tab',
            'Return here and select the same device from the dropdown',
            'Click "Download PDF Report" to generate a professional report via jsPDF',
            'The PDF includes device info, executive summary, and full test case results',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-800 border border-zinc-700 text-[10px] font-semibold text-zinc-400 flex items-center justify-center mt-0.5">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
