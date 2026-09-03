'use client';
import React from 'react';
import { Target } from 'lucide-react';

const DAILY_TARGET = 20; // questions per day

export default function DailyGoal({ progress = 0 }) {
  const percentage = Math.min(100, Math.round((progress / DAILY_TARGET) * 100));
  const isComplete = progress >= DAILY_TARGET;

  return (
    <div className={`w-full p-3 rounded-2xl border-2 transition-all ${
      isComplete
        ? 'bg-emerald-50 border-emerald-300'
        : 'bg-amber-50/50 border-amber-200/50'
    }`}>
      <div className="flex items-center gap-2 mb-1.5">
        <Target className={`w-4 h-4 ${isComplete ? 'text-emerald-600' : 'text-amber-600'}`} />
        <span className="text-xs font-bold text-slate-600">
          Günlük Hedef
        </span>
        <span className={`text-xs font-bold ml-auto ${
          isComplete ? 'text-emerald-600' : 'text-amber-600'
        }`}>
          {isComplete ? '✅ Tamamlandı!' : `${progress}/${DAILY_TARGET}`}
        </span>
      </div>
      <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden border border-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isComplete
              ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
              : 'bg-gradient-to-r from-amber-400 to-orange-400'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {!isComplete && progress > 0 && (
        <p className="text-[10px] text-slate-400 font-semibold mt-1 text-center">
          {DAILY_TARGET - progress} soru daha — yapabilirsin! 💪
        </p>
      )}
    </div>
  );
}

export { DAILY_TARGET };
