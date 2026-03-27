import { TestSuite as TestSuiteType } from '../../types/devices';
import { TestResult } from './TestResult';
import { clsx } from 'clsx';
import { Play, CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react';

interface Props {
  suite: TestSuiteType;
  onRun: (suiteId: string) => void;
}

export function TestSuiteCard({ suite, onRun }: Props) {
  const passed = suite.testCases.filter(t => t.status === 'pass').length;
  const failed = suite.testCases.filter(t => t.status === 'fail').length;
  const total  = suite.testCases.length;
  const progress = ((passed + failed) / total) * 100;
  const elapsed = suite.startTime && suite.endTime
    ? `${((suite.endTime - suite.startTime) / 1000).toFixed(1)}s`
    : suite.startTime ? 'running…' : null;

  return (
    <div className={clsx(
      'rounded-xl border bg-zinc-950 overflow-hidden transition-colors',
      suite.status === 'running' ? 'border-cyan-800/50' : 'border-zinc-800',
    )}>
      {/* Suite header */}
      <div className="px-4 py-3 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {suite.status === 'complete' && failed === 0 && (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            )}
            {suite.status === 'complete' && failed > 0 && (
              <XCircle className="h-4 w-4 text-red-400 shrink-0" />
            )}
            {suite.status === 'running' && (
              <Loader2 className="h-4 w-4 text-cyan-400 animate-spin shrink-0" />
            )}
            {suite.status === 'idle' && (
              <div className="h-4 w-4 rounded-full border border-zinc-700 shrink-0" />
            )}
            <h3 className="font-semibold text-sm text-zinc-100 truncate">{suite.name}</h3>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5 truncate">{suite.description}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {elapsed && (
            <span className="text-xs font-mono text-zinc-500 flex items-center gap-1">
              <Clock className="h-3 w-3" />{elapsed}
            </span>
          )}
          {suite.status === 'complete' && (
            <span className={clsx(
              'text-xs font-mono font-medium px-2 py-0.5 rounded-full border',
              failed === 0
                ? 'text-emerald-400 border-emerald-800 bg-emerald-950/40'
                : 'text-red-400 border-red-800 bg-red-950/40',
            )}>
              {passed}/{total}
            </span>
          )}
          <button
            onClick={() => onRun(suite.id)}
            disabled={suite.status === 'running'}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border',
              suite.status === 'running'
                ? 'bg-zinc-800 border-zinc-700 text-zinc-500 cursor-not-allowed'
                : 'bg-cyan-900/50 border-cyan-700/60 text-cyan-300 hover:bg-cyan-800/50 hover:text-cyan-100',
            )}
          >
            {suite.status === 'running'
              ? <><Loader2 className="h-3 w-3 animate-spin" /> Running</>
              : <><Play className="h-3 w-3" /> Run</>
            }
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {suite.status !== 'idle' && (
        <div className="h-0.5 bg-zinc-800 mx-4 rounded-full overflow-hidden mb-0">
          <div
            className={clsx(
              'h-full rounded-full transition-all duration-500',
              failed > 0 ? 'bg-red-500' : suite.status === 'complete' ? 'bg-emerald-500' : 'bg-cyan-500',
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Test cases */}
      <div className="px-2 pb-2 pt-1 space-y-0.5">
        {suite.testCases.map(tc => (
          <TestResult key={tc.id} testCase={tc} />
        ))}
      </div>
    </div>
  );
}
