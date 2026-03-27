import { useState, useEffect } from 'react';
import { DeviceCommand } from '../types/devices';
import { command$ } from '../streams/commandStream';

const LS_KEY = 'streamctrl_commands';
const MAX_COMMANDS = 500;

function loadFromLS(): DeviceCommand[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useCommandHistory() {
  const [commands, setCommands] = useState<DeviceCommand[]>(loadFromLS);

  useEffect(() => {
    const sub = command$.subscribe(cmd => {
      setCommands(prev => {
        const next = [cmd, ...prev].slice(0, MAX_COMMANDS);
        localStorage.setItem(LS_KEY, JSON.stringify(next));
        return next;
      });
    });
    return () => sub.unsubscribe();
  }, []);

  function clearHistory() {
    setCommands([]);
    localStorage.removeItem(LS_KEY);
  }

  return { commands, clearHistory };
}
