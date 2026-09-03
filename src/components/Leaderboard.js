'use client';
import React, { useEffect, useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { getLocalLeaderboard } from '../lib/localStorageDb';

export default function Leaderboard({ isOpen, onClose }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchLeaders();
    }
  }, [isOpen]);

  const fetchLeaders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/liderlik');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setLeaders(data);
          setLoading(false);
          return;
        }
      }
      throw new Error('VDS Liderlik verisi yok veya sunucu kapalı');
    } catch (e) {
      console.warn('VDS kapalı, liderlik tablosu yerel verilerden yükleniyor');
      const localLeaders = getLocalLeaderboard();
      setLeaders(localLeaders);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border-4 border-amber-400 overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-amber-400 p-4 text-center font-bold text-xl sm:text-2xl text-slate-800 flex items-center justify-center gap-2 relative">
          <Trophy className="text-slate-800 w-6 h-6 sm:w-8 sm:h-8" />
          <span>Liderlik Tablosu 🏆</span>
          <button 
            onClick={onClose} 
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/40 hover:bg-white/60 p-1.5 rounded-full transition bouncy-btn"
          >
            <X className="w-5 h-5 text-slate-800" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-slate-500 font-bold">Liderler aranıyor... 🔍</div>
          ) : leaders.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-bold">Henüz lider yok, ilk sen ol! 🚀</div>
          ) : (
            leaders.map((leader, index) => {
              const isTopThree = index < 3;
              const rankColors = [
                'bg-amber-400 text-slate-800 scale-105 border-2 border-amber-500',
                'bg-slate-300 text-slate-800 scale-102 border-2 border-slate-400',
                'bg-amber-600 text-white border-2 border-amber-700'
              ];
              
              return (
                <div 
                  key={leader.id}
                  className={`flex items-center gap-3 p-3 rounded-2xl border transition-all duration-150 ${
                    isTopThree ? 'bg-indigo-50/50 font-bold' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  {/* Rank Badge */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-sm ${
                    isTopThree ? rankColors[index] : 'bg-slate-200 text-slate-600'
                  }`}>
                    {index + 1}
                  </div>
                  
                  {/* Avatar */}
                  <div className="text-3xl select-none filter drop-shadow-sm">{leader.avatar || '🦁'}</div>
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-700 truncate">{leader.ad}</p>
                    <p className="text-xs text-slate-400 font-semibold">Seviye {leader.seviye}</p>
                  </div>
                  
                  {/* Score */}
                  <div className="text-right">
                    <p className="text-indigo-600 font-bold">{leader.skor} Puan</p>
                    <p className="text-[10px] text-slate-400 font-semibold">{leader.oyunSayisi} Oyun</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
