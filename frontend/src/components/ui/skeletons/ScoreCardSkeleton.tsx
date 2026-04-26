import React from 'react';

export function ScoreCardSkeleton() {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-6 rounded-2xl shadow-xl w-full animate-pulse">
       <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-slate-700"></div>
          <div className="h-5 w-24 bg-slate-700 rounded"></div>
       </div>
       <div className="h-10 w-32 bg-slate-600 rounded mb-2"></div>
       <div className="h-4 w-20 bg-slate-700 rounded"></div>
    </div>
  );
}
