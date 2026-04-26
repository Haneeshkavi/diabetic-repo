import React from 'react';

export function LeaderboardSkeleton() {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 w-full animate-pulse">
      <div className="h-6 w-32 bg-slate-700 rounded-md mb-6 mx-auto"></div>
      
      {/* Podium Skeleton */}
      <div className="flex items-end justify-center gap-4 h-48 mb-8 border-b border-slate-700/50 pb-4">
        <div className="w-24 h-32 bg-slate-700 rounded-t-lg"></div>
        <div className="w-28 h-40 bg-slate-600 rounded-t-lg"></div>
        <div className="w-24 h-24 bg-slate-700 rounded-t-lg"></div>
      </div>

      {/* Rows Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-slate-600 rounded-md"></div>
              <div className="w-32 h-4 bg-slate-600 rounded"></div>
            </div>
            <div className="w-16 h-4 bg-slate-600 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
