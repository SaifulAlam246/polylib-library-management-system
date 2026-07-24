/**
 * PolyLib - Stat & Metric Card Component
 * Highlighting counts, metrics, and library trends.
 */

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({
  title,
  value,
  change,
  trend = 'up', // 'up' | 'down' | 'neutral'
  color = 'primary',
  icon: Icon
}) {
  const colorMap = {
    primary: 'border-primary/30 text-primary bg-primary/10',
    secondary: 'border-secondary/30 text-secondary bg-secondary/10',
    accent: 'border-accent/30 text-accent bg-accent/10',
    success: 'border-success/30 text-success bg-success/10',
    warning: 'border-warning/30 text-warning bg-warning/10',
    info: 'border-info/30 text-info bg-info/10'
  };

  const trendIconMap = {
    up: <TrendingUp className="w-3.5 h-3.5 text-success" />,
    down: <TrendingDown className="w-3.5 h-3.5 text-error" />,
    neutral: <Minus className="w-3.5 h-3.5 text-base-content/50" />
  };

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-5 hover:border-base-400 transition-all">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-base-content/60 uppercase tracking-wider">{title}</span>
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-base-content">{value}</div>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl border ${colorMap[color] || colorMap.primary}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {change && (
        <div className="mt-4 pt-3 border-t border-base-200 flex items-center gap-1.5 text-xs text-base-content/70">
          {trendIconMap[trend]}
          <span>{change}</span>
        </div>
      )}
    </div>
  );
}
