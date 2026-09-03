'use client';
import React, { useEffect, useState } from 'react';

export default function BalloonPop({ question, difficulty, onAnswer, currentAnswer }) {
  const [balloons, setBalloons] = useState([]);
  const [poppedId, setPoppedId] = useState(null);

  useEffect(() => {
    // Generate answers (with infinite loop protection)
    const correct = currentAnswer;
    const options = new Set([correct]);
    let attempts = 0;
    while (options.size < 4 && attempts < 50) {
      attempts++;
      const range = Math.max(10, Math.ceil(correct * 0.5));
      let fake = correct + Math.floor(Math.random() * (range * 2 + 1)) - range;
      if (fake > 0 && fake !== correct) {
        options.add(fake);
      }
    }
    // Fallback: add sequential numbers if needed
    let fallback = Math.max(1, correct - 3);
    while (options.size < 4) {
      if (fallback > 0 && !options.has(fallback)) {
        options.add(fallback);
      }
      fallback++;
    }
    const optionArray = Array.from(options).sort(() => Math.random() - 0.5);

    // Create balloons with floating parameters
    const colors = [
      'bg-red-400 border-red-500 shadow-red-200',
      'bg-sky-400 border-sky-500 shadow-sky-200',
      'bg-lime-400 border-lime-500 shadow-lime-200',
      'bg-amber-400 border-amber-500 shadow-amber-200'
    ];

    const newBalloons = optionArray.map((val, idx) => ({
      id: idx,
      value: val,
      color: colors[idx % colors.length],
      // Position horizontally (spaced out)
      left: `${15 + idx * 22}%`,
      // Custom speed
      delay: `${idx * 0.25}s`,
      speed: 8 + Math.random() * 4 // seconds to float up
    }));

    setBalloons(newBalloons);
    setPoppedId(null);
  }, [question, currentAnswer]);

  const handlePop = (balloon, e) => {
    if (poppedId !== null) return; // Locked while processing

    setPoppedId(balloon.id);
    
    // Get mouse position relative to container for StarBurst effect if desired
    const rect = e.currentTarget.parentNode.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    onAnswer(balloon.value, x, y);
  };

  return (
    <div className="relative w-full h-[320px] bg-sky-50 rounded-3xl border-4 border-sky-100 overflow-hidden shadow-inner flex flex-col justify-between p-4">
      {/* Sky clouds background */}
      <div className="absolute inset-0 pointer-events-none select-none opacity-20 z-0">
        <div className="absolute top-4 left-6 text-4xl">☁️</div>
        <div className="absolute top-12 right-12 text-6xl">☁️</div>
        <div className="absolute bottom-16 left-24 text-5xl">☁️</div>
      </div>

      <div className="relative z-10 text-center">
        <h3 className="text-xl font-bold text-sky-700 bg-white/70 px-4 py-1.5 rounded-full inline-block border-2 border-sky-100 shadow-sm">
          Doğru Balonu Patlat! 🎈
        </h3>
      </div>

      {/* Floating area */}
      <div className="relative flex-1 w-full overflow-hidden">
        {balloons.map((b) => {
          const isPopped = poppedId === b.id;
          return (
            <button
              key={b.id}
              onClick={(e) => handlePop(b, e)}
              className={`absolute bottom-[-100px] w-20 h-24 rounded-full flex flex-col items-center justify-center font-bold text-white border-2 border-b-8 shadow-lg cursor-pointer transform transition-all duration-300 bouncy-btn select-none ${b.color} ${
                isPopped ? 'scale-0 opacity-0 duration-150' : ''
              }`}
              style={{
                left: b.left,
                animation: `floatUp ${b.speed}s linear infinite`,
                animationDelay: b.delay,
              }}
            >
              {/* Balloon node value */}
              <span className="text-2xl drop-shadow-md select-none">{b.value}</span>
              
              {/* Balloon string */}
              <div className="absolute bottom-[-12px] left-1/2 -translate-x-1/2 w-1 h-3 bg-slate-400/50 rounded-full"></div>
            </button>
          );
        })}
      </div>

      {/* Inject floating animation style block */}
      <style jsx global>{`
        @keyframes floatUp {
          0% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-200px) rotate(4deg);
          }
          100% {
            transform: translateY(-480px) rotate(-4deg);
          }
        }
      `}</style>
    </div>
  );
}
