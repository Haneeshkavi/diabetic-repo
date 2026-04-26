"use client";
import { useMemo } from 'react';
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export interface Reading {
  value: number;
  recorded_at: string;
}

function _GlucoseChart({ readings }: { readings: Reading[] }) {
  const data = {
    labels: readings.map(r => new Date(r.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
    datasets: [
      {
        label: 'Glucose',
        data: readings.map(r => r.value),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.08)',
        borderWidth: 1.5,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHitRadius: 10,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(19, 22, 29, 0.95)',
        titleColor: '#f1f3f7',
        bodyColor: '#8891a5',
        borderColor: 'rgba(255,255,255,0.07)',
        borderWidth: 1,
        padding: 10,
        titleFont: { size: 12, weight: 600 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (ctx: any) => ` ${ctx.parsed.y} mg/dL`
        }
      },
    },
    animation: false as const,
    normalized: true,
    spanGaps: true,
    scales: {
      y: {
        min: 40,
        max: 300,
        grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
        ticks: { color: '#4d5567', font: { size: 11 }, stepSize: 50 },
        border: { display: false }
      },
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: '#4d5567', font: { size: 11 }, maxTicksLimit: 8 },
        border: { display: false }
      }
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false
    }
  };

  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <p className="section-title">Glucose Trend</p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Real-time readings (mg/dL)</p>
        </div>
        <span className="badge badge-green">
          <span className="live-dot" />
          Live
        </span>
      </div>
      <div style={{ height: '240px', width: '100%' }}>
        {readings.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Waiting for glucose data…</p>
          </div>
        ) : (
          <Line data={data} options={options as any} />
        )}
      </div>
    </div>
  );
}

export const GlucoseChart = React.memo(_GlucoseChart, (prevProps, nextProps) => {
  return prevProps.readings.length === nextProps.readings.length;
});
