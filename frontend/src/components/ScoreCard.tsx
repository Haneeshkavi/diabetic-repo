"use client";
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ScoreCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconClass?: string;
}

export default function ScoreCard({ title, value, subtitle, icon: Icon, iconClass = 'metric-icon-indigo' }: ScoreCardProps) {
  return (
    <div className="metric-card">
      <div>
        <p className="metric-label">{title}</p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '6px' }}>
          <span className="metric-value">{value}</span>
          {subtitle && <span className="metric-sub">{subtitle}</span>}
        </div>
      </div>
      <div className={`metric-icon ${iconClass}`}>
        <Icon size={18} />
      </div>
    </div>
  );
}
