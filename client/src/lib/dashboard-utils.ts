// Dashboard utilities for sparklines, RAG status, and demo data

export type RAGStatus = 'red' | 'amber' | 'green' | 'grey';

export interface SparklineData {
  values: number[];
  trend: 'up' | 'down' | 'stable';
}

export interface DashboardMetric {
  value: number;
  label: string;
  subtext?: string;
  sparkline?: SparklineData;
  rag?: RAGStatus;
  badge?: string;
}

// Generate stable demo sparkline data (8 weeks)
export function generateSparkline(seed: string, baseValue: number, variance: number = 0.3): SparklineData {
  const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const values: number[] = [];
  
  for (let i = 0; i < 8; i++) {
    const noise = Math.sin(hash + i) * variance;
    const trendFactor = (i - 4) * 0.05; // Slight trend over time
    values.push(Math.max(0, Math.round(baseValue * (1 + noise + trendFactor))));
  }
  
  const trend = values[7] > values[0] ? 'up' : values[7] < values[0] ? 'down' : 'stable';
  return { values, trend };
}

// Calculate RAG status based on thresholds
export function calculateRAG(value: number, thresholds: { red: number; amber: number }): RAGStatus {
  if (value >= thresholds.red) return 'red';
  if (value >= thresholds.amber) return 'amber';
  return 'green';
}

export function calculateRAGReverse(value: number, thresholds: { green: number; amber: number }): RAGStatus {
  if (value >= thresholds.green) return 'green';
  if (value >= thresholds.amber) return 'amber';
  return 'red';
}

// RAG color classes
export const ragColors: Record<RAGStatus, { bg: string; text: string; border: string }> = {
  red: { bg: 'bg-red-100 dark:bg-red-950', text: 'text-red-700 dark:text-red-400', border: 'border-red-300 dark:border-red-800' },
  amber: { bg: 'bg-amber-100 dark:bg-amber-950', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-300 dark:border-amber-800' },
  green: { bg: 'bg-green-100 dark:bg-green-950', text: 'text-green-700 dark:text-green-400', border: 'border-green-300 dark:border-green-800' },
  grey: { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-border' },
};

// Connector status
export interface ConnectorStatus {
  id: string;
  name: string;
  status: 'connected' | 'manual' | 'off';
}

export const connectors: ConnectorStatus[] = [
  { id: 'ods', name: 'ODS', status: 'connected' },
  { id: 'gpps', name: 'GPPS', status: 'connected' },
  { id: 'fft', name: 'FFT', status: 'manual' },
  { id: 'qof', name: 'QOF', status: 'connected' },
  { id: 'gpad', name: 'GPAD', status: 'connected' },
  { id: 'nhs_app', name: 'NHS App', status: 'connected' },
];

// Format date for display
export function formatDataFreshness(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

// Calculate period label
export function getPeriodLabel(weeks: number = 8): string {
  return `Last ${weeks} weeks`;
}
