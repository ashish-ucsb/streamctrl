import { TestCase } from '../../types/devices';
import { clsx } from 'clsx';
import { CheckCircle2, XCircle, Loader2, Circle } from 'lucide-react';

interface Props { testCase: TestCase }

export function TestResult({ testCase }: Props) {
  const icon = {
    idle:    <Circle    className="h-4 w-4 text-zinc-600" />,
    running: <Loader2  className="h-4 w-4 text-cyan-400 animate-spin" />,
    pass:    <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    fail:    <XCircle  className="h-4 w-4 text-red-400" />,
  }[testCase.status];

  return (
    <div className={clsx(
      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
      testCase.status === 'running' && 'bg-cyan-950/30',
      testCase.status === 'pass'    && 'bg-emerald-950/20',
      testCase.status === 'fail'    && 'bg-red-950/20',
      testCase.status === 'idle'    && 'bg-transparent',
    )}>
      <span className="shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className={clsx(
          'font-medium text-xs truncate',
          testCase.status === 'pass' ? 'text-emerald-300'
          : testCase.status === 'fail' ? 'text-red-300'
          : testCase.status === 'running' ? 'text-cyan-300'
          : 'text-zinc-400',
        )}>
          {testCase.name}
        </p>
        <p className="text-xs text-zinc-600 truncate">{testCase.description}</p>
      </div>
      {testCase.duration && (
        <span className="text-xs font-mono text-zinc-500 shrink-0">{testCase.duration}ms</span>
      )}
    </div>
  );
}
