'use client';
import React, { useEffect, useState } from 'react';
import { Sparkles, Eye, Trophy, RefreshCw } from 'lucide-react';

export default function MathMatch({ difficulty = 'easy', onScoreBonus, onAnswerLogged }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [solved, setSolved] = useState([]);
  const [isLocked, setIsLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(1);
  const [peekActive, setPeekActive] = useState(false);
  const [mismatchIds, setMismatchIds] = useState([]);

  useEffect(() => {
    generateGame();
  }, [difficulty]);

  const generateGame = () => {
    // Number of pairs based on difficulty
    let pairCount = 4; // Easy: 8 cards
    if (difficulty === 'medium') pairCount = 6; // Medium: 12 cards
    if (difficulty === 'hard') pairCount = 8; // Hard: 16 cards

    const pairs = [];
    let count = 0;
    let maxNum = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 9 : 12;

    while (count < pairCount) {
      let a = Math.floor(Math.random() * (maxNum - 1)) + 2;
      let b = Math.floor(Math.random() * 9) + 2;
      let qStr = `${a} × ${b}`;
      let ans = (a * b).toString();

      if (!pairs.some(p => p.q === qStr)) {
        pairs.push({ q: qStr, a: ans });
        count++;
      }
    }

    const cardItems = [];
    pairs.forEach((pair, idx) => {
      cardItems.push({
        id: `q-${idx}`,
        pairId: idx,
        content: pair.q,
        type: 'question',
        val: parseInt(pair.a)
      });
      cardItems.push({
        id: `a-${idx}`,
        pairId: idx,
        content: pair.a,
        type: 'answer',
        val: parseInt(pair.a)
      });
    });

    const shuffled = cardItems.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setSolved([]);
    setMismatchIds([]);
    setIsLocked(false);
    setMoves(0);
    setHintsLeft(1);
    setPeekActive(false);
  };

  const handleCardClick = (card, e) => {
    if (isLocked || peekActive || flipped.includes(card.id) || solved.includes(card.id)) return;

    const newFlipped = [...flipped, card.id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      setMoves(m => m + 1);
      const firstCard = cards.find(c => c.id === newFlipped[0]);
      const secondCard = card;

      // Match check
      if (firstCard.pairId === secondCard.pairId && firstCard.type !== secondCard.type) {
        // MATCH!
        setTimeout(() => {
          setSolved(prev => [...prev, firstCard.id, secondCard.id]);
          setFlipped([]);
          setIsLocked(false);

          const rect = e.currentTarget.parentNode.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const bonus = difficulty === 'hard' ? 20 : difficulty === 'medium' ? 15 : 10;
          onScoreBonus(bonus, x, y);
          onAnswerLogged(firstCard.content + ' = ' + secondCard.content, firstCard.val, secondCard.val);
        }, 400);
      } else {
        // NO MATCH - Shake animation
        setMismatchIds([firstCard.id, secondCard.id]);
        setTimeout(() => {
          setFlipped([]);
          setMismatchIds([]);
          setIsLocked(false);
        }, 900);
      }
    }
  };

  const handlePeekHint = () => {
    if (hintsLeft <= 0 || peekActive || isLocked) return;
    setHintsLeft(prev => prev - 1);
    setPeekActive(true);
    setTimeout(() => {
      setPeekActive(false);
    }, 1500);
  };

  const isAllSolved = solved.length === cards.length && cards.length > 0;
  const targetMoves = cards.length;
  const starRating = moves <= targetMoves ? 3 : moves <= targetMoves * 1.5 ? 2 : 1;

  // Grid column class
  const gridColsClass = cards.length <= 8 ? 'grid-cols-4' : cards.length <= 12 ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-4';

  return (
    <div className="w-full flex flex-col items-center gap-3">
      {/* Header bar with info */}
      <div className="w-full flex items-center justify-between px-2">
        <h3 className="text-sm sm:text-base font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-100 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <span>Hafıza Kartları 🧠</span>
        </h3>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <span className="bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
            🎯 Hamle: <strong className="text-purple-600">{moves}</strong>
          </span>
          <button
            onClick={handlePeekHint}
            disabled={hintsLeft <= 0 || peekActive}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl font-bold transition bouncy-btn ${
              hintsLeft > 0 && !peekActive
                ? 'bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-60'
            }`}
            title="Tüm kartlara 1.5 saniye göz at!"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>İpucu ({hintsLeft})</span>
          </button>
        </div>
      </div>

      {isAllSolved ? (
        <div className="w-full h-[290px] bg-gradient-to-b from-purple-50 to-emerald-50 rounded-3xl border-4 border-purple-200 shadow-inner flex flex-col items-center justify-center p-6 text-center animate-bounceCustom">
          <div className="flex gap-2 text-4xl mb-2">
            {[...Array(starRating)].map((_, i) => (
              <span key={i} className="animate-bounce">⭐</span>
            ))}
          </div>
          <h4 className="text-2xl font-black text-purple-700 mb-1">Mükemmel Hafıza! 🎉</h4>
          <p className="text-slate-600 text-sm mb-1 font-semibold">
            Tüm {cards.length / 2} çifti <strong className="text-purple-600">{moves} hamlede</strong> çözdün!
          </p>
          <p className="text-xs text-amber-600 font-bold mb-4">
            Değerlendirme: {starRating === 3 ? '🏆 Muhteşem (3 Yıldız)' : starRating === 2 ? '🌟 Harika (2 Yıldız)' : '👍 İyi (1 Yıldız)'}
          </p>
          <button
            onClick={generateGame}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-6 rounded-2xl shadow-md border-b-4 border-purple-800 active:border-b-0 bouncy-btn flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Yeni Oyuna Başla</span>
          </button>
        </div>
      ) : (
        <div className={`grid ${gridColsClass} gap-2 w-full max-w-md perspective-1000 p-1`}>
          {cards.map((card) => {
            const isFlipped = peekActive || flipped.includes(card.id) || solved.includes(card.id);
            const isSolved = solved.includes(card.id);
            const isMismatch = mismatchIds.includes(card.id);
            const isQuestion = card.type === 'question';

            return (
              <button
                key={card.id}
                onClick={(e) => handleCardClick(card, e)}
                disabled={isSolved || isLocked || peekActive}
                className={`w-full aspect-[3/4] rounded-2xl cursor-pointer transform-style-3d transition-all duration-300 outline-none select-none relative bouncy-btn ${
                  isMismatch ? 'animate-shake' : ''
                }`}
                style={{
                  transform: isFlipped ? 'rotateY(180deg)' : 'none'
                }}
              >
                {/* Back side of card (Initial face down state) */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl border-2 border-white/80 shadow-md flex flex-col items-center justify-center text-white backface-hidden">
                  <span className="text-2xl">❓</span>
                  <span className="text-[10px] font-extrabold opacity-70 mt-1">MAT</span>
                </div>

                {/* Front side of card (Revealed card content) */}
                <div
                  className={`absolute inset-0 rounded-2xl border-2 shadow-md flex items-center justify-center rotate-y-180 backface-hidden font-extrabold px-1 text-center transition-all ${
                    isSolved
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-800 shadow-emerald-100'
                      : isMismatch
                      ? 'bg-rose-100 border-rose-400 text-rose-700'
                      : isQuestion
                      ? 'bg-amber-50 border-amber-300 text-amber-900 text-sm sm:text-base'
                      : 'bg-sky-50 border-sky-300 text-sky-900 text-lg sm:text-xl'
                  }`}
                >
                  <span>{card.content}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
