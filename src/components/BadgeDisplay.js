'use client';
import React, { useEffect, useState } from 'react';
import { X, Award } from 'lucide-react';
import { BADGES, getBadgeById } from '../lib/badges';

// Badge notification toast (appears when a new badge is earned)
export function BadgeToast({ badgeId, onDismiss }) {
  const badge = getBadgeById(badgeId);
  if (!badge) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] animate-bounceCustom">
      <div className="bg-white rounded-2xl p-4 border-4 border-amber-400 shadow-2xl flex items-center gap-3 min-w-[280px]">
        <span className="text-4xl animate-spin">{badge.emoji}</span>
        <div className="flex-1">
          <p className="text-xs font-bold text-amber-600 uppercase">Yeni Rozet!</p>
          <p className="text-lg font-bold text-slate-800">{badge.name}</p>
          <p className="text-xs text-slate-500 font-semibold">{badge.description}</p>
        </div>
        <button onClick={onDismiss} className="text-slate-400 hover:text-slate-600 p-1">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// Full badge collection modal
export default function BadgeDisplay({ isOpen, onClose, earnedBadges = [] }) {
  if (!isOpen) return null;

  const earnedSet = new Set(earnedBadges);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border-4 border-purple-400 overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-purple-400 p-4 text-center font-bold text-xl text-white flex items-center justify-center gap-2 relative">
          <Award className="w-6 h-6" />
          <span>Rozetlerim 🏅</span>
          <button
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 p-1.5 rounded-full transition bouncy-btn"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-4 pt-3 pb-1">
          <div className="flex justify-between items-center text-sm font-bold text-slate-600 mb-1">
            <span>İlerleme</span>
            <span className="text-purple-600">{earnedBadges.length} / {BADGES.length}</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-500"
              style={{ width: `${(earnedBadges.length / BADGES.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Badge Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-3 gap-3">
            {BADGES.map((badge) => {
              const isEarned = earnedSet.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                    isEarned
                      ? 'bg-amber-50 border-amber-300 shadow-sm'
                      : 'bg-slate-50 border-slate-100 opacity-40 grayscale'
                  }`}
                >
                  <span className={`text-3xl mb-1 ${isEarned ? '' : 'filter blur-[2px]'}`}>
                    {isEarned ? badge.emoji : '❓'}
                  </span>
                  <span className="text-xs font-bold text-slate-700 text-center leading-tight">
                    {isEarned ? badge.name : '???'}
                  </span>
                  {isEarned && (
                    <span className="text-[10px] text-slate-400 font-semibold text-center mt-0.5">
                      {badge.description}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
