import { clsx } from 'clsx';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  onCommand: (cmd: string) => void;
}

function NavBtn({
  cmd, children, className, onCommand,
}: {
  cmd: string; children: React.ReactNode; className?: string; onCommand: (c: string) => void;
}) {
  return (
    <button
      onClick={() => onCommand(cmd)}
      className={clsx(
        'flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 active:scale-90',
        'border border-zinc-700 text-zinc-300 hover:text-white transition-all duration-75 select-none',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function DPad({ onCommand }: Props) {
  return (
    <div className="grid grid-cols-3 gap-1.5 w-fit mx-auto" style={{ gridTemplateRows: 'repeat(3, 1fr)' }}>
      <div />
      <NavBtn cmd="DPAD_UP" onCommand={onCommand} className="h-10 w-10">
        <ChevronUp className="h-5 w-5" />
      </NavBtn>
      <div />

      <NavBtn cmd="DPAD_LEFT" onCommand={onCommand} className="h-10 w-10">
        <ChevronLeft className="h-5 w-5" />
      </NavBtn>
      <NavBtn cmd="SELECT" onCommand={onCommand} className="h-10 w-10 !bg-cyan-900/60 !border-cyan-700 !text-cyan-300 hover:!bg-cyan-800/60 font-semibold text-xs">
        OK
      </NavBtn>
      <NavBtn cmd="DPAD_RIGHT" onCommand={onCommand} className="h-10 w-10">
        <ChevronRight className="h-5 w-5" />
      </NavBtn>

      <div />
      <NavBtn cmd="DPAD_DOWN" onCommand={onCommand} className="h-10 w-10">
        <ChevronDown className="h-5 w-5" />
      </NavBtn>
      <div />
    </div>
  );
}
