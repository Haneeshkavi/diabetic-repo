import React from 'react';

export function GlucoseChartSkeleton() {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-6 rounded-2xl shadow-xl w-full animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <div className="h-6 w-48 bg-slate-700 rounded-md"></div>
        <div className="h-6 w-16 bg-slate-700 rounded-full"></div>
      </div>
      <div className="h-72 w-full bg-slate-700/50 rounded-xl relative overflow-hidden">
        {/* Shimmer effect */}
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-slate-600/20 to-transparent"></div>
      </div>
    </div>
  );
}
