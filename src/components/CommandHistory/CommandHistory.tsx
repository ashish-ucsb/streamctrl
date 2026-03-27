import { useState, useRef, useEffect } from 'react';
import { useCommandHistory } from '../../hooks/useCommandHistory';
import { exportCommandsToCSV } from '../../utils/csvExporter';
import { LogRow } from './LogRow';
import { DEVICES } from '../../data/devices';
import { Search, Download, Trash2 } from 'lucide-react';

export function CommandHistory() {
  const { commands, clearHistory } = useCommandHistory();
  const [search, setSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [autoscroll, setAutoscroll] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoscroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [commands, autoscroll]);

  const filtered = commands.filter(cmd => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      cmd.command.toLowerCase().includes(q) ||
      cmd.deviceId.includes(q) ||
      (cmd.parameters && JSON.stringify(cmd.parameters).toLowerCase().includes(q));
    const matchDevice = deviceFilter === 'all' || cmd.deviceId === deviceFilter;
    const matchStatus = statusFilter === 'all' || cmd.status === statusFilter;
    return matchSearch && matchDevice && matchStatus;
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search commands…"
            className="pl-8 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-cyan-700 w-52"
          />
        </div>

        <select
          value={deviceFilter}
          onChange={e => setDeviceFilter(e.target.value)}
          className="bg-zinc-900 border border-zinc-700 text-zinc-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-700"
        >
          <option value="all">All Devices</option>
          {DEVICES.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="bg-zinc-900 border border-zinc-700 text-zinc-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-700"
        >
          <option value="all">All Status</option>
          <option value="success">Success</option>
          <option value="failure">Failure</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-zinc-400 cursor-pointer ml-1">
          <input
            type="checkbox"
            checked={autoscroll}
            onChange={e => setAutoscroll(e.target.checked)}
            className="accent-cyan-500"
          />
          Auto-scroll
        </label>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => exportCommandsToCSV(filtered)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-zinc-100 text-sm transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            onClick={clearHistory}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-900 bg-red-950/30 text-red-400 hover:text-red-300 text-sm transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-zinc-500 font-mono">
        Showing {filtered.length} of {commands.length} commands
      </p>

      {/* Table */}
      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <div className="overflow-auto max-h-[540px]">
          <table className="w-full min-w-[700px]">
            <thead className="sticky top-0 bg-zinc-900 border-b border-zinc-800">
              <tr className="text-xs text-zinc-500 uppercase tracking-wider">
                <th className="py-2.5 px-3 text-left font-medium">Timestamp</th>
                <th className="py-2.5 px-3 text-left font-medium">Device</th>
                <th className="py-2.5 px-3 text-left font-medium">Command</th>
                <th className="py-2.5 px-3 text-left font-medium">Params</th>
                <th className="py-2.5 px-3 text-left font-medium">Status</th>
                <th className="py-2.5 px-3 text-right font-medium">Latency</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-zinc-600">
                    No commands match the current filters
                  </td>
                </tr>
              ) : (
                filtered.map(cmd => <LogRow key={cmd.id} cmd={cmd} />)
              )}
            </tbody>
          </table>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}
