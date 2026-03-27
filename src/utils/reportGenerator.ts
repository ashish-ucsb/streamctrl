import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Device, TestSuite } from '../types/devices';

export interface ReportConfig {
  device: Device;
  testSuites: TestSuite[];
  generatedAt: Date;
}

export function generatePDFReport(config: ReportConfig): void {
  const { device, testSuites, generatedAt } = config;
  const doc = new jsPDF();

  // ── Header ──────────────────────────────────────────────
  doc.setFillColor(9, 9, 11);
  doc.rect(0, 0, 210, 42, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('StreamCtrl', 14, 19);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(161, 161, 170);
  doc.text('Remote Streaming Device Control Platform — Test Report', 14, 28);
  doc.text(`Generated: ${generatedAt.toLocaleString()}  ·  Confidential / Internal`, 14, 35);

  // cyan accent bar
  doc.setFillColor(34, 211, 238);
  doc.rect(0, 42, 210, 1.5, 'F');

  // ── Device Info ──────────────────────────────────────────
  let y = 54;
  doc.setTextColor(24, 24, 27);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Device Information', 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [['Property', 'Value']],
    body: [
      ['Device Name',  device.name],
      ['Model',        device.model],
      ['OS Version',   device.os],
      ['IP Address',   device.ip],
      ['Status',       device.status.toUpperCase()],
      ['Active App',   device.activeApp],
    ],
    theme: 'grid',
    headStyles:  { fillColor: [24, 24, 27],  textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles:  { fontSize: 8.5, textColor: [39, 39, 42] },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 52 } },
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // ── Executive Summary ────────────────────────────────────
  const totalTests  = testSuites.reduce((s, su) => s + su.testCases.length, 0);
  const passed      = testSuites.reduce((s, su) => s + su.testCases.filter(t => t.status === 'pass').length, 0);
  const failed      = testSuites.reduce((s, su) => s + su.testCases.filter(t => t.status === 'fail').length, 0);
  const completed   = testSuites.filter(su => su.status === 'complete').length;
  const passRate    = totalTests > 0 ? Math.round((passed / totalTests) * 100) : 0;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(24, 24, 27);
  doc.text('Executive Summary', 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value']],
    body: [
      ['Test Suites Run',  `${completed} / ${testSuites.length}`],
      ['Total Test Cases', String(totalTests)],
      ['Passed',           String(passed)],
      ['Failed',           String(failed)],
      ['Pass Rate',        `${passRate}%`],
    ],
    theme: 'grid',
    headStyles:  { fillColor: [24, 24, 27], textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles:  { fontSize: 8.5, textColor: [39, 39, 42] },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // ── Test Results ─────────────────────────────────────────
  const completedSuites = testSuites.filter(s => s.status === 'complete');

  if (completedSuites.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 24, 27);
    doc.text('Detailed Test Results', 14, y);
    y += 6;

    for (const suite of completedSuites) {
      const duration = suite.endTime && suite.startTime
        ? `${((suite.endTime - suite.startTime) / 1000).toFixed(1)}s`
        : '—';

      autoTable(doc, {
        startY: y,
        head: [
          [{ content: `${suite.name}  (${duration})`, colSpan: 3, styles: { halign: 'left' } }],
          ['Test Case', 'Status', 'Duration'],
        ],
        body: suite.testCases.map(tc => [
          tc.name,
          tc.status.toUpperCase(),
          tc.duration ? `${tc.duration}ms` : '—',
        ]),
        theme: 'striped',
        headStyles: [
          { fillColor: [39, 39, 42], textColor: [228, 228, 231], fontSize: 8.5, fontStyle: 'bold' },
          { fillColor: [63, 63, 70], textColor: [212, 212, 216], fontSize: 8 },
        ],
        bodyStyles: { fontSize: 8 },
        columnStyles: { 1: { cellWidth: 28, halign: 'center' }, 2: { cellWidth: 28, halign: 'right' } },
        margin: { left: 14, right: 14 },
        willDrawCell: (data) => {
          if (data.section === 'body' && data.column.index === 1) {
            const val = String(data.cell.raw);
            if (val === 'PASS') doc.setTextColor(34, 197, 94);
            else if (val === 'FAIL') doc.setTextColor(239, 68, 68);
          }
        },
      });

      y = (doc as any).lastAutoTable.finalY + 8;
      if (y > 265) { doc.addPage(); y = 20; }
    }
  }

  // ── Footer on every page ──────────────────────────────────
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFillColor(9, 9, 11);
    doc.rect(0, 285, 210, 12, 'F');
    doc.setFontSize(7.5);
    doc.setTextColor(113, 113, 122);
    doc.text(`StreamCtrl  ·  Page ${i} of ${pages}`, 14, 292);
    doc.text('Confidential — Internal Use Only', 160, 292);
  }

  doc.save(`streamctrl-report-${device.id}-${generatedAt.toISOString().split('T')[0]}.pdf`);
}
