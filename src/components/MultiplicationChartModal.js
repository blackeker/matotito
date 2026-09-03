'use client';
import React, { useState } from 'react';
import { X, Grid, Sparkles } from 'lucide-react';

export default function MultiplicationChartModal({ isOpen, onClose }) {
  const [selectedNum, setSelectedNum] = useState(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border-4 border-indigo-400 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-indigo-600 p-4 text-center font-bold text-white flex items-center justify-between relative">
          <div className="flex items-center gap-2 text-lg sm:text-xl">
            <Grid className="w-6 h-6 text-amber-300" />
            <span>İnteraktif Çarpım Cetveli 📊</span>
          </div>
          <button
            onClick={onClose}
            className="bg-white/20 hover:bg-white/40 p-1.5 rounded-full transition bouncy-btn"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Selected row info banner */}
        <div className="bg-indigo-50 p-3 text-center border-b border-indigo-100">
          {selectedNum ? (
            <div className="flex items-center justify-center gap-2 text-indigo-800 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
              <span><strong>{selectedNum}'ler Tablosu:</strong> {Array.from({ length: 10 }, (_, i) => selectedNum * (i + 1)).join(', ')}</span>
            </div>
          ) : (
            <p className="text-slate-500 text-xs font-semibold">
              Bir sayının üzerine dokunarak katlarını keşfet! 💡
            </p>
          )}
        </div>

        {/* 10x10 Matrix Grid */}
        <div className="flex-1 overflow-auto p-3">
          <div className="grid grid-cols-11 gap-1 text-center font-bold text-xs sm:text-sm min-w-[320px]">
            {/* Top Header Row (x, 1..10) */}
            <div className="bg-indigo-600 text-white rounded-lg p-1.5 flex items-center justify-center">×</div>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(col => (
              <button
                key={`header-${col}`}
                onClick={() => setSelectedNum(selectedNum === col ? null : col)}
                className={`rounded-lg p-1.5 transition ${
                  selectedNum === col ? 'bg-amber-400 text-slate-900 scale-105 shadow' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                }`}
              >
                {col}
              </button>
            ))}

            {/* Matrix Body (Rows 1..10) */}
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(row => (
              <React.Fragment key={`row-${row}`}>
                {/* Left Header Col */}
                <button
                  onClick={() => setSelectedNum(selectedNum === row ? null : row)}
                  className={`rounded-lg p-1.5 font-bold transition ${
                    selectedNum === row ? 'bg-amber-400 text-slate-900 scale-105 shadow' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                  }`}
                >
                  {row}
                </button>

                {/* Cells 1..10 */}
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(col => {
                  const val = row * col;
                  const isHighlighted = selectedNum === row || selectedNum === col;
                  const isSquare = row === col;

                  return (
                    <div
                      key={`cell-${row}-${col}`}
                      className={`p-1.5 rounded-lg border transition-all text-center select-none text-[11px] sm:text-xs flex items-center justify-center ${
                        isHighlighted
                          ? 'bg-amber-300 border-amber-400 text-slate-900 font-black shadow-sm scale-102'
                          : isSquare
                          ? 'bg-purple-100 border-purple-300 text-purple-800 font-bold'
                          : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                      }`}
                      title={`${row} × ${col} = ${val}`}
                    >
                      {val}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="bg-slate-50 p-3 text-center border-t border-slate-100 text-xs text-slate-500 font-semibold flex justify-between items-center">
          <span>🟣 Mor Kutular: Kare Sayılar (2x2, 3x3...)</span>
          <button
            onClick={() => setSelectedNum(null)}
            className="text-indigo-600 hover:underline font-bold"
          >
            Temizle
          </button>
        </div>
      </div>
    </div>
  );
}
