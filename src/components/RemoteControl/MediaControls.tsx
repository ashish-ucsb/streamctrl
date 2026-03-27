import {
  SkipBack, Rewind, Play, Pause, FastForward, SkipForward,
  Square, Volume2, VolumeX, Volume1,
} from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';

interface Props { onCommand: (cmd: string) => void }

function Btn({
  cmd, children, onCommand, accent,
}: {
  cmd: string; children: React.ReactNode; onCommand: (c: string) => void; accent?: boolean;
}) {
  return (
    <button
      onClick={() => onCommand(cmd)}
      className={clsx(
        'flex items-center justify-center h-10 w-10 rounded-lg border transition-all duration-75 active:scale-90 select-none',
        accent
          ? 'bg-cyan-900/50 border-cyan-700/60 text-cyan-300 hover:bg-cyan-800/60 hover:text-cyan-100'
          : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white',
      )}
    >
      {children}
    </button>
  );
}

export function MediaControls({ onCommand }: Props) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  function handlePlay() {
    setPlaying(p => !p);
    onCommand(playing ? 'PAUSE' : 'PLAY');
  }

  function handleMute() {
    setMuted(m => !m);
    onCommand(muted ? 'UNMUTE' : 'MUTE');
  }

  return (
    <div className="space-y-3">
      {/* Playback row */}
      <div className="flex items-center justify-center gap-2">
        <Btn cmd="SKIP_PREV" onCommand={onCommand}><SkipBack className="h-4 w-4" /></Btn>
        <Btn cmd="REWIND" onCommand={onCommand}><Rewind className="h-4 w-4" /></Btn>
        <button
          onClick={handlePlay}
          className="flex items-center justify-center h-12 w-12 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:scale-90 transition-all duration-75 text-black border-0 shadow-lg shadow-cyan-900/40 select-none"
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>
        <Btn cmd="FAST_FORWARD" onCommand={onCommand}><FastForward className="h-4 w-4" /></Btn>
        <Btn cmd="SKIP_NEXT" onCommand={onCommand}><SkipForward className="h-4 w-4" /></Btn>
      </div>

      {/* Volume row */}
      <div className="flex items-center justify-center gap-2">
        <Btn cmd="VOLUME_DOWN" onCommand={onCommand}><Volume1 className="h-4 w-4" /></Btn>
        <button
          onClick={handleMute}
          className={clsx(
            'flex items-center justify-center h-10 w-10 rounded-lg border transition-all duration-75 active:scale-90 select-none',
            muted
              ? 'bg-red-950/50 border-red-800/60 text-red-400 hover:bg-red-900/50'
              : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700',
          )}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <Btn cmd="VOLUME_UP" onCommand={onCommand}><Volume2 className="h-4 w-4" /></Btn>
        <Btn cmd="STOP" onCommand={onCommand}><Square className="h-4 w-4" /></Btn>
      </div>
    </div>
  );
}
