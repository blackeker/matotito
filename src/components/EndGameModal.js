'use client';
import React from 'react';
import { getBadgeById } from '../lib/badges';

export default function EndGameModal({
  isOpen,
  score,
  correctCount,
  wrongCount,
  timeElapsed,
  newBadges = [],
  onRestart,
  onLeaderboard,
  onClose
}) {
  if (!isOpen) return null;

  const accuracy = (correctCount + wrongCount) > 0
    ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
    : 0;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-[32px] p-6 w-full max-w-sm border-4 border-amber-400 shadow-2xl text-center">
        <span className="text-6xl block mb-4 animate-bounceCustom">
          {accuracy >= 80 ? '🏆' : accuracy >= 50 ? '🎉' : '💪'}
        </span>
        <h2 className="text-2xl font-black text-slate-800 mb-2">
          {accuracy >= 80 ? 'Muhteşem Oyun!' : accuracy >= 50 ? 'Harika Oyun!' : 'İyi Deneme!'}
        </h2>

        <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 mb-4 space-y-2">
          <p className="text-slate-600 font-bold">
            Toplam Puan: <strong className="text-indigo-600 text-2xl">{score}</strong>
          </p>
          <div className="flex justify-center gap-4 text-xs sm:text-sm text-slate-500 font-semibold">
            <span>✅ Doğru: <strong className="text-emerald-600">{correctCount}</strong></span>
            <span>❌ Yanlış: <strong className="text-rose-600">{wrongCount}</strong></span>
            <span>⏱️ Süre: <strong>{Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</strong></span>
          </div>
          {accuracy > 0 && (
            <div className="pt-1">
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    accuracy >= 80 ? 'bg-emerald-400' : accuracy >= 50 ? 'bg-amber-400' : 'bg-rose-400'
                  }`}
                  style={{ width: `${accuracy}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">Başarı Oranı: %{accuracy}</p>
            </div>
          )}
        </div>

        {/* New Badges */}
        {newBadges.length > 0 && (
          <div className="bg-purple-50 p-3 rounded-2xl border border-purple-100 mb-4">
            <p className="text-xs font-bold text-purple-600 mb-2">🏅 Yeni Rozetler Kazandın!</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {newBadges.map(badgeId => {
                const badge = getBadgeById(badgeId);
                if (!badge) return null;
                return (
                  <div key={badgeId} className="flex flex-col items-center bg-white p-2 rounded-xl border border-purple-200">
                    <span className="text-2xl">{badge.emoji}</span>
                    <span className="text-[10px] font-bold text-slate-600">{badge.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onLeaderboard}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl bouncy-btn transition"
          >
            🏆 Sıralama
          </button>
          <button
            onClick={onRestart}
            className="flex-1 py-3 bg-amber-400 hover:bg-amber-500 text-slate-800 font-bold rounded-2xl bouncy-btn transition border-b-4 border-amber-600 active:border-b-0"
          >
            Yeniden Oyna 🔄
          </button>
        </div>
      </div>
    </div>
  );
}
