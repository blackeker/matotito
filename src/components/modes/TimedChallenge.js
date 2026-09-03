'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Timer, Zap } from 'lucide-react';

const GAME_DURATION = 60; // seconds

function generateTimedQuestion() {
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, ans, qText;

  if (op === '+') {
    a = Math.floor(Math.random() * 50) + 1;
    b = Math.floor(Math.random() * 50) + 1;
    qText = `${a} + ${b}`;
    ans = a + b;
  } else if (op === '-') {
    a = Math.floor(Math.random() * 50) + 10;
    b = Math.floor(Math.random() * a) + 1;
    qText = `${a} − ${b}`;
    ans = a - b;
  } else {
    a = Math.floor(Math.random() * 12) + 2;
    b = Math.floor(Math.random() * 12) + 2;
    qText = `${a} × ${b}`;
    ans = a * b;
  }

  // Safe options generation
  const opts = new Set([ans]);
  let attempts = 0;
  while (opts.size < 4 && attempts < 50) {
    attempts++;
    const range = Math.max(10, Math.ceil(ans * 0.5));
    let fake = ans + Math.floor(Math.random() * (range * 2 + 1)) - range;
    if (fake > 0 && !opts.has(fake)) opts.add(fake);
  }
  let fallback = Math.max(1, ans - 3);
  while (opts.size < 4) {
    if (fallback > 0 && !opts.has(fallback)) opts.add(fallback);
    fallback++;
  }

  return {
    question: `${qText} = ?`,
    answer: ans,
    expression: qText,
    options: Array.from(opts).sort(() => Math.random() - 0.5)
  };
}

export default function TimedChallenge({ onScoreBonus, onAnswerLogged, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [currentQ, setCurrentQ] = useState(null);
  const [selectedVal, setSelectedVal] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef(null);

  // Start game
  useEffect(() => {
    setCurrentQ(generateTimedQuestion());
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Handle time up
  useEffect(() => {
    if (timeLeft === 0 && !isFinished) {
      setIsFinished(true);
      if (onTimeUp) onTimeUp(correctInSession, questionsAnswered);
    }
  }, [timeLeft, isFinished, onTimeUp, correctInSession, questionsAnswered]);

  const handleAnswer = useCallback((val, e) => {
    if (isLocked || !currentQ || isFinished) return;
    setIsLocked(true);
    setSelectedVal(val);

    const isCorrect = val === currentQ.answer;
    setQuestionsAnswered(prev => prev + 1);

    if (isCorrect) {
      setCorrectInSession(prev => prev + 1);
      const rect = e.currentTarget.getBoundingClientRect();
      onScoreBonus(10, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    onAnswerLogged(currentQ.expression, currentQ.answer, val);

    // Quick transition for timed mode
    setTimeout(() => {
      setCurrentQ(generateTimedQuestion());
      setSelectedVal(null);
      setIsLocked(false);
    }, 400);
  }, [isLocked, currentQ, isFinished, onScoreBonus, onAnswerLogged]);

  const timePercentage = (timeLeft / GAME_DURATION) * 100;
  const isUrgent = timeLeft <= 10;

  if (!currentQ) return null;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Timer Bar */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-1">
          <div className={`flex items-center gap-1.5 font-bold text-sm ${
            isUrgent ? 'text-rose-600 animate-pulse' : 'text-indigo-600'
          }`}>
            <Timer className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-500">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>{correctInSession}/{questionsAnswered}</span>
          </div>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              isUrgent
                ? 'bg-gradient-to-r from-rose-400 to-red-500'
                : 'bg-gradient-to-r from-indigo-400 to-purple-500'
            }`}
            style={{ width: `${timePercentage}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="h-20 flex items-center justify-center text-4xl sm:text-5xl font-black text-slate-800 select-none">
        {isFinished ? '⏰ Süre Doldu!' : currentQ.question}
      </div>

      {/* Options */}
      {!isFinished && (
        <div className="grid grid-cols-2 gap-3 w-full">
          {currentQ.options.map((option, idx) => {
            const isCorrect = option === currentQ.answer;
            const isSelected = option === selectedVal;

            let btnStyle = 'bg-white border-slate-200 border-b-4 hover:border-slate-300 text-slate-800';
            if (isLocked) {
              if (isSelected) {
                btnStyle = isCorrect
                  ? 'bg-emerald-500 border-emerald-700 text-white scale-98'
                  : 'bg-rose-500 border-rose-700 text-white scale-98';
              } else if (isCorrect) {
                btnStyle = 'bg-emerald-100 border-emerald-300 text-emerald-700';
              } else {
                btnStyle = 'bg-slate-50 border-slate-200 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                disabled={isLocked || isFinished}
                onClick={(e) => handleAnswer(option, e)}
                className={`py-4 px-6 text-2xl sm:text-3xl font-extrabold rounded-2xl border-2 transition-all bouncy-btn ${btnStyle}`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}

      {isFinished && (
        <div className="text-center p-4 bg-indigo-50 rounded-2xl border border-indigo-100 w-full">
          <p className="text-lg font-bold text-indigo-700">
            ⚡ {correctInSession} doğru / {questionsAnswered} soru
          </p>
          <p className="text-sm text-slate-500 font-semibold mt-1">
            Oyunu bitirip sonuçları görebilirsin!
          </p>
        </div>
      )}
    </div>
  );
}
