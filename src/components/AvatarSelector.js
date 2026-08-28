'use client';
import React from 'react';

export const AVATARS = [
  { char: '🦁', name: 'Aslan' },
  { char: '🐼', name: 'Panda' },
  { char: '🐰', name: 'Tavşan' },
  { char: '🐵', name: 'Maymun' },
  { char: '🦊', name: 'Tilki' },
  { char: '🐨', name: 'Koala' },
  { char: '🐧', name: 'Penguen' },
  { char: '🐻', name: 'Ayı' },
  { char: '🐱', name: 'Kedi' },
  { char: '🐶', name: 'Köpek' }
];

export default function AvatarSelector({ selected, onSelect }) {
  return (
    <div className="w-full">
      <label className="block text-slate-600 font-bold mb-2 text-center text-sm sm:text-base">
        Karakterini Seç! 🦊
      </label>
      <div className="grid grid-cols-5 gap-2 sm:gap-3 p-2 bg-indigo-50/50 rounded-2xl border-2 border-indigo-100">
        {AVATARS.map((avatar) => (
          <button
            key={avatar.char}
            type="button"
            onClick={() => onSelect(avatar.char)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl text-3xl sm:text-4xl transition-all duration-150 bouncy-btn ${
              selected === avatar.char
                ? 'bg-amber-400 border-4 border-amber-500 scale-105 shadow-md'
                : 'bg-white hover:bg-indigo-50 border-2 border-slate-200'
            }`}
          >
            <span>{avatar.char}</span>
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 mt-1">{avatar.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
