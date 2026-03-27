# StreamCtrl — Remote Streaming Device Control Dashboard

> A professional-grade remote device control platform simulating real-time management of 6 streaming devices — built for the Disney Software Engineer II portfolio.

**Live demo:** [ashishvyas.com/streamctrl](https://ashishvyas.com/streamctrl)  
**GitHub:** [github.com/ashish-ucsb/streamctrl](https://github.com/ashish-ucsb/streamctrl)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| State / Streams | **RxJS 7** — `interval`, `combineLatest`, `Subject`, `share`, `filter`, `map` |
| Charts | Recharts (AreaChart, BarChart) |
| Styling | Tailwind CSS — shadcn/ui-inspired dark theme |
| PDF Export | jsPDF + jsPDF-AutoTable |
| Persistence | localStorage |
| Deployment | Vercel (zero-config) |
| CI | GitHub Actions |

---

## Features

### 🖥️ Device Fleet
Real-time grid of 6 streaming devices (Apple TV 4K, Roku Ultra, Fire TV Stick 4K, Chromecast 4K, Xfinity Xi6, PlayStation 5). Each card shows live CPU, memory, temperature, network I/O, active app, and uptime — all driven by RxJS `interval` observables updating every 2 seconds.

### 🎮 Remote Control
Full virtual remote with D-pad, media transport, volume, number pad, app shortcuts (Disney+, Hulu, ESPN, Netflix, Prime Video, HBO Max), and HDMI input selector. Every button press is logged to the command history via an RxJS `Subject`.

### 🧪 Test Automation
5 pre-built test suites with realistic async execution and animated progress:
- App Launch Test (TTFF measurement)
- Playback Stability Test (buffering detection)
- Deep Link Test (5 navigation targets)
- Performance Benchmark (CPU/memory/thermal under load)
- Network Resilience Test (packet loss simulation)

Results persist to localStorage per device.

### 📊 Analytics & Metrics
Real-time charts updating via `combineLatest` across all 6 device telemetry streams:
- CPU usage area chart (all devices, last 60 frames)
- Memory usage area chart
- Temperature trends
- Network throughput bar chart (download / upload)
- Fleet KPI tiles (avg CPU, memory, temperature, total throughput)

### 📋 Command History & Logs
Searchable, filterable table of all commands. Filter by device, status, or keyword. Export to CSV. Auto-scrolls to latest; pause on hover.

### 📄 Reports
Generate downloadable PDF test reports with device info, executive summary, and per-suite test case results via jsPDF.

---

## RxJS Architecture

```
deviceTelemetry$(deviceId)   ← interval(2000).pipe(map, share)
     │
     ├─► useDeviceStream()   ← React hook subscribes, keeps 60-frame history
     │
     ├─► alertStream$        ← filter(cpu > 90 || temp > 83) → Alert
     │
     └─► fleetMetrics$       ← combineLatest(all 6 streams) → aggregated KPIs

command$                     ← Subject<DeviceCommand> — button press bus
     └─► useCommandHistory() ← React hook subscribes, persists to localStorage
```

---

## Getting Started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```

**Deploy to Vercel:**
```bash
npx vercel         # zero-config, SPA routing via vercel.json
```

---

## Resume Bullets

> "Built **StreamCtrl** — a React 18 + TypeScript + RxJS remote device control platform simulating real-time management of 6 streaming devices (Apple TV, Roku, Fire TV, Chromecast, PlayStation 5, set-top box). Live telemetry via RxJS observables, virtual remote with command logging, 5 automated test suites with animated execution, and jsPDF report generation."

> "Implemented RxJS-based real-time telemetry streams (CPU, memory, temperature, network throughput) across a fleet of simulated streaming devices — with fleet-level metric aggregation via `combineLatest`, threshold-based alert detection via `filter`/`distinctUntilChanged`, and persistent command history via localStorage."
