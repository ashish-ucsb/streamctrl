import { useState } from 'react';
import { Device, Tab } from './types/devices';
import { DEVICES, DEVICE_COLORS } from './data/devices';
import { DeviceFleet } from './components/DeviceFleet/DeviceFleet';
import { RemoteControl } from './components/RemoteControl/RemoteControl';
import { TestAutomation } from './components/TestAutomation/TestAutomation';
import { Analytics } from './components/Analytics/Analytics';
import { CommandHistory } from './components/CommandHistory/CommandHistory';
import { Reports } from './components/Reports/Reports';
import { useCommandHistory } from './hooks/useCommandHistory';
import {
  Monitor, Gamepad2, FlaskConical, BarChart2,
  ScrollText, FileText, Radio, ChevronRight
} from 'lucide-react';
import clsx from 'clsx';

interface NavItem {
  id: Tab;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'fleet',      label: 'Device Fleet',    icon: Monitor    },
  { id: 'remote',     label: 'Remote Control',  icon: Gamepad2   },
  { id: 'automation', label: 'Test Automation', icon: FlaskConical },
  { id: 'analytics',  label: 'Analytics',       icon: BarChart2  },
  { id: 'history',    label: 'Command History', icon: ScrollText },
  { id: 'reports',    label: 'Reports',         icon: FileText   },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('fleet');
  const [selectedDevice, setSelectedDevice] = useState<Device>(DEVICES[0]);
  const { commands } = useCommandHistory();

  function selectDevice(device: Device) {
    setSelectedDevice(device);
    setActiveTab('remote');
  }

  return (
    <div className="flex h-screen bg-[#09090b] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex flex-col border-r border-zinc-800 bg-zinc-950 shrink-0">
        {/* Logo */}
        <div className="h-14 flex items-center gap-2.5 px-5 border-b border-zinc-800">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <span className="text-sm font-bold text-zinc-100 tracking-tight">StreamCtrl</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge = item.id === 'history' && commands.length > 0 ? commands.length : null;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={clsx(
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left group',
                  active ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                )}
              >
                <Icon className={clsx('w-4 h-4 shrink-0', active ? 'text-cyan-400' : 'text-zinc-600 group-hover:text-zinc-400')} />
                <span className="flex-1 truncate">{item.label}</span>
                {badge && (
                  <span className="text-[10px] font-semibold bg-zinc-700 text-zinc-400 px-1.5 py-0.5 rounded-full">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active device chip */}
        <div className="p-3 border-t border-zinc-800">
          <div className="rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2.5">
            <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-medium mb-1">Active Device</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: DEVICE_COLORS[selectedDevice.id] }} />
              <p className="text-xs font-medium text-zinc-300 truncate">{selectedDevice.name}</p>
            </div>
            <p className="text-[10px] font-mono text-zinc-600 mt-0.5">{selectedDevice.ip}</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Topbar */}
        <header className="h-14 flex items-center gap-3 px-6 border-b border-zinc-800 bg-zinc-950 shrink-0">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>StreamCtrl</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-zinc-300 font-medium">{NAV_ITEMS.find(n => n.id === activeTab)?.label}</span>
            {activeTab === 'remote' && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-zinc-300 font-medium">{selectedDevice.name}</span>
              </>
            )}
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live telemetry active
            </div>
            <span className="text-[10px] font-mono text-zinc-700">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'fleet'      && <div className="h-full overflow-y-auto"><DeviceFleet onSelectDevice={selectDevice} /></div>}
          {activeTab === 'remote'     && <div className="h-full flex flex-col overflow-hidden"><RemoteControl device={selectedDevice} /></div>}
          {activeTab === 'automation' && <div className="h-full overflow-y-auto"><TestAutomation device={selectedDevice} /></div>}
          {activeTab === 'analytics'  && <div className="h-full overflow-y-auto"><Analytics /></div>}
          {activeTab === 'history'    && <div className="h-full flex flex-col overflow-hidden"><CommandHistory /></div>}
          {activeTab === 'reports'    && <div className="h-full overflow-y-auto"><Reports /></div>}
        </div>
      </main>
    </div>
  );
}
