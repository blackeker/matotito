'use client';
import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function MathMatch({ difficulty, onScoreBonus, onAnswerLogged }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [solved, setSolved] = useState([]);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    generateGame();
  }, [difficulty]);

  const generateGame = () => {
    // Generate 6 random equations and their answers based on difficulty
    const pairs = [];
    let count = 0;
    
    while (count < 6) {
      let a = Math.floor(Math.random() * 9) + 2;
      let b = Math.floor(Math.random() * 9) + 2;
      let qStr = `${a} × ${b}`;
      let ans = a * b;
      
      // Prevent duplicates
      if (!pairs.some(p => p.q === qStr)) {
        pairs.push({ q: qStr, a: ans.toString() });
        count++;
      }
    }

    // Double the items (one is question, one is answer)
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

    // Shuffle cards
    const shuffled = cardItems.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setSolved([]);
    setIsLocked(false);
  };

  const handleCardClick = (card, e) => {
    if (isLocked || flipped.includes(card.id) || solved.includes(card.id)) return;

    const newFlipped = [...flipped, card.id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      const firstCard = cards.find(c => c.id === newFlipped[0]);
      const secondCard = card;

      // Check if match
      if (firstCard.pairId === secondCard.pairId && firstCard.type !== secondCard.type) {
        // MATCH!
        setTimeout(() => {
          setSolved(prev => [...prev, firstCard.id, secondCard.id]);
          setFlipped([]);
          setIsLocked(false);
          
          // Play pop/starburst effects
          const rect = e.currentTarget.parentNode.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          
          onScoreBonus(15, x, y); // Match bonus points
          onAnswerLogged(firstCard.content + ' = ' + secondCard.content, firstCard.val, secondCard.val);
        }, 500);
      } else {
        // NO MATCH
        setTimeout(() => {
          setFlipped([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  };

  const isAllSolved = solved.length === cards.length && cards.length > 0;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="text-center">
        <h3 className="text-lg sm:text-xl font-bold text-purple-700 bg-white/70 px-4 py-1.5 rounded-full inline-block border-2 border-purple-100 shadow-sm flex items-center gap-2 justify-center">
          <Sparkles className="w-5 h-5 text-purple-500 animate-spin" />
          <span>Hafıza Kartı Eşleştirme! 🧠</span>
        </h3>
      </div>

      {isAllSolved ? (
        <div className="w-full h-[280px] bg-emerald-50 rounded-3xl border-4 border-emerald-100 shadow-inner flex flex-col items-center justify-center p-6 text-center animate-bounceCustom">
          <span className="text-6xl mb-4">🏆</span>
          <h4 className="text-2xl font-bold text-emerald-700 mb-2">Tebrikler!</h4>
          <p className="text-slate-600 mb-4 font-semibold">Tüm kartları başarıyla eşleştirdin!</p>
          <button 
            onClick={generateGame}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 px-6 rounded-2xl shadow-md border-b-4 border-emerald-700 active:border-b-0 bouncy-btn"
          >
            Yeni Kartlar Aç 🔄
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-sm perspective-1000">
          {cards.map((card) => {
            const isFlipped = flipped.includes(card.id) || solved.includes(card.id);
            const isSolved = solved.includes(card.id);
            
            return (
              <button
                key={card.id}
                onClick={(e) => handleCardClick(card, e)}
                disabled={isSolved}
                className="w-full aspect-[3/4] rounded-2xl cursor-pointer transform-style-3d transition-transform duration-500 hover:scale-102 outline-none select-none relative bouncy-btn"
                style={{
                  transform: isFlipped ? 'rotateY(180deg)' : 'none'
                }}
              >
                {/* Back side of card (facing user initially) */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl border-2 border-white shadow-md flex items-center justify-center text-white backface-hidden text-2xl">
                  ❓
                </div>

                {/* Front side of card (revealed) */}
                <div className={`absolute inset-0 rounded-2xl border-2 shadow-md flex items-center justify-center text-slate-800 rotate-y-180 backface-hidden text-sm sm:text-base md:text-lg font-bold ${
                  isSolved 
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-700' 
                    : 'bg-white border-purple-200'
                }`}>
                  {card.content}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
