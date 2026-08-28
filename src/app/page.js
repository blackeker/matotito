'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Settings, Play, LogOut, Volume2, VolumeX, Sparkles, AlertCircle } from 'lucide-react';
import AvatarSelector from '../components/AvatarSelector';
import AvatarBanner from '../components/AvatarBanner';
import Leaderboard from '../components/Leaderboard';
import BalloonPop from '../components/modes/BalloonPop';
import MathMatch from '../components/modes/MathMatch';
import StarBurst from '../components/effects/StarBurst';

const THEMES = {
  candy: {
    name: 'Şeker Diyarı 🍬',
    bodyBg: 'from-pink-100 via-purple-100 to-sky-100',
    cardBorder: 'border-pink-300',
    primaryBtn: 'bg-pink-500 hover:bg-pink-600 border-pink-700 text-white',
    badgeBg: 'bg-purple-500 text-white',
    badgeText: 'text-purple-600'
  },
  space: {
    name: 'Uzay Macerası 🚀',
    bodyBg: 'from-slate-900 via-indigo-950 to-slate-900',
    cardBorder: 'border-indigo-500',
    primaryBtn: 'bg-indigo-600 hover:bg-indigo-500 border-indigo-800 text-white',
    badgeBg: 'bg-amber-400 text-slate-900',
    badgeText: 'text-amber-400'
  },
  safari: {
    name: 'Orman Keşfi 🌳',
    bodyBg: 'from-emerald-100 via-yellow-50 to-emerald-200',
    cardBorder: 'border-emerald-400',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-700 border-emerald-800 text-white',
    badgeBg: 'bg-amber-500 text-white',
    badgeText: 'text-emerald-700'
  }
};

export default function GamePage() {
  // User states
  const [user, setUser] = useState(null);
  const [userNameInput, setUserNameInput] = useState('');
  const [userAvatar, setUserAvatar] = useState('🦁');
  const [loginError, setLoginError] = useState('');

  // Game configuration states
  const [gameMode, setGameMode] = useState('multiplication'); // multiplication, mixed, balloon, match
  const [difficulty, setDifficulty] = useState('easy'); // easy, medium, hard
  const [selectedTableNum, setSelectedTableNum] = useState(2);
  const [selectedOp, setSelectedOp] = useState('+');
  const [activeTheme, setActiveTheme] = useState('safari');

  // Game play states
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [question, setQuestion] = useState('? × ?');
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [options, setOptions] = useState([]);
  const [selectedVal, setSelectedVal] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  // FX / Audio / Modals
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reaction, setReaction] = useState('idle'); // idle, correct, wrong
  const [activeBursts, setActiveBursts] = useState([]);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  
  // Refs
  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);

  // Initialize Web Audio API on click
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  const playTone = (freq, type, duration) => {
    if (!soundEnabled || !audioCtxRef.current) return;
    try {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, audioCtxRef.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      osc.stop(audioCtxRef.current.currentTime + duration);
    } catch (e) {}
  };

  const playSuccessSound = () => {
    playTone(523.25, 'sine', 0.15); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.2), 100); // E5
  };

  const playFailSound = () => {
    playTone(220, 'sawtooth', 0.25); // A3
  };

  // Timer effect
  useEffect(() => {
    if (gameStarted) {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStarted]);

  // Handle registration/login
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!userNameInput.trim() || userNameInput.trim().length < 2) {
      setLoginError('Lütfen en az 2 harfli bir ad yaz!');
      return;
    }
    initAudio();
    setLoginError('');

    try {
      const res = await fetch('/api/kullanici/kayit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ad: userNameInput.trim(), avatar: userAvatar })
      });
      const data = await res.json();
      if (data.id) {
        setUser(data);
        resetGameStats();
        await startSession(data.id);
      } else {
        setLoginError(data.hata || 'Giriş yapılamadı.');
      }
    } catch (err) {
      console.error(err);
      setLoginError('Sunucuya bağlanılamadı.');
    }
  };

  // Start API session
  const startSession = async (uid) => {
    try {
      const res = await fetch('/api/oturum/baslat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kullaniciId: uid, mod: gameMode })
      });
      const data = await res.json();
      setSessionId(data.oturumId);
      setGameStarted(true);
      generateQuestion(gameMode);
    } catch (e) {
      console.error(e);
    }
  };

  const resetGameStats = () => {
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setTimeElapsed(0);
    setSelectedVal(null);
    setIsLocked(false);
  };

  const handleLogout = () => {
    setUser(null);
    setGameStarted(false);
    setSessionId(null);
    setUserNameInput('');
  };

  // Generate math question
  const generateQuestion = (modeStr = gameMode) => {
    setIsLocked(false);
    setSelectedVal(null);
    setReaction('idle');

    let qText = '';
    let ans = 0;

    let min = 1, max = 10;
    if (difficulty === 'medium') { min = 10; max = 50; }
    if (difficulty === 'hard') { min = 50; max = 100; }

    if (modeStr === 'multiplication') {
      const factor = Math.floor(Math.random() * 10) + 1;
      qText = `${selectedTableNum} × ${factor}`;
      ans = selectedTableNum * factor;
    } else {
      const a = Math.floor(Math.random() * (max - min + 1)) + min;
      const b = Math.floor(Math.random() * (max - min + 1)) + min;

      if (selectedOp === '+') {
        qText = `${a} + ${b}`;
        ans = a + b;
      } else if (selectedOp === '-') {
        const large = Math.max(a, b);
        const small = Math.min(a, b);
        qText = `${large} − ${small}`;
        ans = large - small;
      } else if (selectedOp === '×') {
        const x = Math.floor(Math.random() * 8) + 2;
        const y = Math.floor(Math.random() * 8) + 2;
        qText = `${x} × ${y}`;
        ans = x * y;
      } else if (selectedOp === '÷') {
        const divider = Math.floor(Math.random() * 8) + 2;
        const mult = Math.floor(Math.random() * 10) + 1;
        const mainVal = divider * mult;
        qText = `${mainVal} ÷ ${divider}`;
        ans = mult;
      }
    }

    setCorrectAnswer(ans);
    setQuestion(`${qText} = ?`);

    // Options generator
    const opts = new Set([ans]);
    while (opts.size < 4) {
      let fake = ans + Math.floor(Math.random() * 17) - 8;
      if (fake > 0 && fake !== ans) {
        opts.add(fake);
      }
    }
    setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
  };

  // Submit answer
  const submitAnswer = async (selected, burstX = null, burstY = null) => {
    if (isLocked) return;
    setIsLocked(true);
    setSelectedVal(selected);

    const isCorrect = selected === correctAnswer;
    setReaction(isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      playSuccessSound();
      setScore(prev => prev + 10);
      setStreak(prev => prev + 1);
      setCorrectCount(prev => prev + 1);
      
      // Spawn starburst particles
      if (burstX !== null && burstY !== null) {
        const newBurst = { id: Date.now(), x: burstX, y: burstY };
        setActiveBursts(prev => [...prev, newBurst]);
        // cleanup particles
        setTimeout(() => {
          setActiveBursts(prev => prev.filter(b => b.id !== newBurst.id));
        }, 1500);
      }
    } else {
      playFailSound();
      setStreak(0);
      setWrongCount(prev => prev + 1);
    }

    // Save to Database via API
    try {
      const cleanQuestion = question.replace(' = ?', '');
      await fetch('/api/oturum/soru-kaydet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oturumId: sessionId,
          soru: cleanQuestion,
          dogruCevap: correctAnswer,
          secilenCevap: selected
        })
      });
    } catch (e) {
      console.error(e);
    }

    // Load next question
    if (gameMode !== 'match') {
      setTimeout(() => {
        generateQuestion();
      }, 1000);
    }
  };

  // Match mode helpers
  const handleMatchScoreBonus = (bonus, x, y) => {
    playSuccessSound();
    setScore(prev => prev + bonus);
    setCorrectCount(prev => prev + 1);
    const newBurst = { id: Date.now(), x, y };
    setActiveBursts(prev => [...prev, newBurst]);
    setTimeout(() => {
      setActiveBursts(prev => prev.filter(b => b.id !== newBurst.id));
    }, 1500);
  };

  const handleMatchAnswerLogged = async (expr, expected, val) => {
    try {
      await fetch('/api/oturum/soru-kaydet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oturumId: sessionId,
          soru: expr,
          dogruCevap: expected,
          secilenCevap: val
        })
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Complete game
  const endGame = async () => {
    if (!gameStarted) return;
    setGameStarted(false);

    try {
      await fetch('/api/oturum/sonlandir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oturumId: sessionId,
          kullaniciId: user.id,
          skor: score,
          dogruCevap: correctCount,
          yanlisCevap: wrongCount,
          sureSaniye: timeElapsed
        })
      });

      // Update user levels locally
      const res = await fetch(`/api/kullanici/${user.id}`);
      const updated = await res.json();
      setUser(updated);

      setIsEndModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const restartGame = async () => {
    setIsEndModalOpen(false);
    resetGameStats();
    await startSession(user.id);
  };

  // Quick settings handler
  const handleModeChange = (mode) => {
    setGameMode(mode);
    if (gameStarted) {
      generateQuestion(mode);
    }
  };

  const activeThemeObj = THEMES[activeTheme] || THEMES.safari;

  return (
    <div className={`flex flex-col items-center justify-center p-4 min-h-screen bg-gradient-to-br transition-all duration-500 ${activeThemeObj.bodyBg}`}>
      
      {/* Absolute bursts overlay */}
      <StarBurst activeBursts={activeBursts} />

      {/* Main card */}
      <div className={`w-full max-w-[500px] bg-white rounded-[32px] p-6 border-4 shadow-xl transition-all duration-300 ${activeThemeObj.cardBorder} relative overflow-hidden`}>
        
        {/* Sparkle background elements for candy/space themes */}
        {activeTheme === 'space' && (
          <div className="absolute top-2 right-4 text-slate-800/20 text-4xl select-none">✨</div>
        )}

        {/* LOGGED IN GAME PANEL */}
        {user ? (
          <>
            {/* Top user bar */}
            <div className="flex justify-between items-center pb-4 mb-4 border-b-2 border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-3xl select-none">{user.avatar}</span>
                <div>
                  <h4 className="font-bold text-slate-800 leading-tight">{user.ad}</h4>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${activeThemeObj.badgeBg}`}>
                    Seviye {user.seviye}
                  </span>
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex gap-2">
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl bouncy-btn text-slate-600"
                  title="Ses Aç/Kapat"
                >
                  {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setIsLeaderboardOpen(true)}
                  className="p-2 bg-amber-100 hover:bg-amber-200 rounded-xl bouncy-btn text-amber-600"
                  title="Liderlik"
                >
                  <Trophy className="w-5 h-5" />
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 bg-rose-50 hover:bg-rose-100 rounded-xl bouncy-btn text-rose-600"
                  title="Çıkış"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Avatar & Reaction Banner */}
            <AvatarBanner avatarChar={user.avatar} reaction={reaction} />

            {/* Game mode picker */}
            {!gameStarted ? (
              <div className="space-y-6 py-4">
                <h2 className="text-xl font-bold text-center text-slate-800">Maceranı Seç! 🎮</h2>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleModeChange('multiplication')}
                    className={`p-4 rounded-2xl font-bold border-2 transition-all flex flex-col items-center bouncy-btn ${
                      gameMode === 'multiplication' 
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-3xl mb-1">✖️</span>
                    <span>Çarpım Tablosu</span>
                  </button>
                  <button
                    onClick={() => handleModeChange('mixed')}
                    className={`p-4 rounded-2xl font-bold border-2 transition-all flex flex-col items-center bouncy-btn ${
                      gameMode === 'mixed' 
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-3xl mb-1">🧮</span>
                    <span>4 İşlem Testi</span>
                  </button>
                  <button
                    onClick={() => handleModeChange('balloon')}
                    className={`p-4 rounded-2xl font-bold border-2 transition-all flex flex-col items-center bouncy-btn ${
                      gameMode === 'balloon' 
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-3xl mb-1">🎈</span>
                    <span>Balon Patlatma</span>
                  </button>
                  <button
                    onClick={() => handleModeChange('match')}
                    className={`p-4 rounded-2xl font-bold border-2 transition-all flex flex-col items-center bouncy-btn ${
                      gameMode === 'match' 
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="text-3xl mb-1">🧠</span>
                    <span>Hafıza Kartları</span>
                  </button>
                </div>

                {/* Sub configuration options depending on mode */}
                {gameMode === 'multiplication' && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <label className="block text-slate-600 font-bold mb-2 text-center text-sm">Hangi Sayıyı Çalışacaksın?</label>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                        <button
                          key={n}
                          onClick={() => setSelectedTableNum(n)}
                          className={`w-9 h-9 rounded-xl font-bold transition bouncy-btn ${
                            selectedTableNum === n ? 'bg-amber-400 text-slate-800' : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {gameMode === 'mixed' && (
                  <div className="flex gap-2 justify-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    {['+', '-', '×', '÷'].map(op => (
                      <button
                        key={op}
                        onClick={() => setSelectedOp(op)}
                        className={`w-12 h-12 rounded-2xl text-xl font-bold transition bouncy-btn ${
                          selectedOp === op ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                )}

                {/* Difficulty selector (shared) */}
                {gameMode !== 'match' && (
                  <div className="flex gap-2 justify-center">
                    {[
                      { val: 'easy', name: 'Kolay 🟢' },
                      { val: 'medium', name: 'Orta 🟡' },
                      { val: 'hard', name: 'Zor 🔴' }
                    ].map(d => (
                      <button
                        key={d.val}
                        onClick={() => setDifficulty(d.val)}
                        className={`py-2 px-4 rounded-xl font-bold border-2 transition bouncy-btn text-sm ${
                          difficulty === d.val ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* Theme selector */}
                <div className="text-center pt-2">
                  <label className="block text-slate-400 font-bold mb-2 text-xs">Arkaplan Teması 🎨</label>
                  <div className="flex justify-center gap-2">
                    {Object.keys(THEMES).map(themeKey => (
                      <button
                        key={themeKey}
                        onClick={() => setActiveTheme(themeKey)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition bouncy-btn ${
                          activeTheme === themeKey ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {THEMES[themeKey].name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Start Button */}
                <button
                  onClick={() => startSession(user.id)}
                  className={`w-full py-4 rounded-2xl text-lg font-bold shadow-md bouncy-btn flex items-center justify-center gap-2 border-b-4 active:border-b-0 ${activeThemeObj.primaryBtn}`}
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Maceraya Başla!</span>
                </button>
              </div>
            ) : (
              /* ACTIVE GAME VIEW */
              <div className="space-y-6">
                {/* Score bar */}
                <div className="flex justify-between items-center p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/50 font-bold text-slate-700 text-sm sm:text-base">
                  <div className="flex items-center gap-1.5">
                    <span>⭐ Puan:</span>
                    <span className="text-indigo-600">{score}</span>
                  </div>
                  
                  {/* Streak and combo animation */}
                  <div className={`flex items-center gap-1 px-3 py-1 rounded-xl transition ${
                    streak >= 5 ? 'animate-pulseGlow bg-red-100 text-red-600 font-bold' : 'text-slate-500'
                  }`}>
                    <span>🔥 Seri:</span>
                    <span>{streak}</span>
                  </div>

                  <div>
                    <span>⏱️ {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</span>
                  </div>
                </div>

                {/* GAME GRAPHICS PER MODE */}
                {gameMode === 'balloon' ? (
                  <BalloonPop
                    question={question}
                    difficulty={difficulty}
                    currentAnswer={correctAnswer}
                    onAnswer={(val, x, y) => submitAnswer(val, x, y)}
                  />
                ) : gameMode === 'match' ? (
                  <MathMatch
                    difficulty={difficulty}
                    onScoreBonus={(bonus, x, y) => handleMatchScoreBonus(bonus, x, y)}
                    onAnswerLogged={(expr, expected, val) => handleMatchAnswerLogged(expr, expected, val)}
                  />
                ) : (
                  /* CLASSIC QUESTION / ANSWER BOX */
                  <div className="flex flex-col items-center">
                    <div className="h-24 flex items-center justify-center text-4xl sm:text-5xl font-black text-slate-800 select-none">
                      {question}
                    </div>

                    <div className="grid grid-cols-2 gap-3 w-full">
                      {options.map((option, idx) => {
                        const isCorrect = option === correctAnswer;
                        const isSelected = option === selectedVal;
                        
                        let btnStyle = 'bg-white border-slate-200 border-b-4 hover:border-slate-300 text-slate-800';
                        if (isLocked) {
                          if (isSelected) {
                            btnStyle = isCorrect ? 'bg-emerald-500 border-emerald-700 text-white scale-98' : 'bg-rose-500 border-rose-700 text-white scale-98';
                          } else if (isCorrect) {
                            btnStyle = 'bg-emerald-100 border-emerald-300 text-emerald-700';
                          } else {
                            btnStyle = 'bg-slate-50 border-slate-200 opacity-60 pointer-events-none';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={isLocked}
                            onClick={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              submitAnswer(option, rect.left + rect.width / 2, rect.top + rect.height / 2);
                            }}
                            className={`py-4 px-6 text-2xl sm:text-3xl font-extrabold rounded-2xl border-2 transition-all bouncy-btn ${btnStyle}`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  onClick={endGame}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl bouncy-btn transition"
                >
                  🛑 Oyunu Bitir
                </button>
              </div>
            )}
          </>
        ) : (
          /* LOGIN PANEL */
          <form onSubmit={handleLogin} className="space-y-6 py-4">
            <div className="text-center">
              <h1 className="text-2xl sm:text-3xl font-black text-indigo-600 mb-1 flex items-center justify-center gap-1.5">
                <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-amber-400 fill-amber-400 animate-spin" />
                Matematik Dünyası
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm font-semibold">Oynayarak öğren, yıldızları kap! ⭐</p>
            </div>

            {/* User Input name */}
            <div>
              <label className="block text-slate-600 font-bold mb-2 text-center text-sm sm:text-base">Adın Nedir?</label>
              <input
                type="text"
                maxLength={18}
                value={userNameInput}
                onChange={(e) => setUserNameInput(e.target.value)}
                placeholder="Örn: Yusuf..."
                className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-100 focus:border-indigo-400 focus:outline-none font-bold text-center text-lg shadow-inner text-slate-700"
              />
            </div>

            {/* Avatar picker grid */}
            <AvatarSelector selected={userAvatar} onSelect={setUserAvatar} />

            {loginError && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs sm:text-sm font-semibold">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-4 rounded-2xl text-lg font-bold shadow-md bouncy-btn border-b-4 active:border-b-0 ${activeThemeObj.primaryBtn}`}
            >
              Hemen Başla! 🚀
            </button>
          </form>
        )}

      </div>

      {/* Liderlik Tablosu Modalı */}
      <Leaderboard isOpen={isLeaderboardOpen} onClose={() => setIsLeaderboardOpen(false)} />

      {/* Oyun Bitiş Modalı */}
      {isEndModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-[32px] p-6 w-full max-w-sm border-4 border-amber-400 shadow-2xl text-center">
            <span className="text-6xl block mb-4 animate-bounceCustom">🎉</span>
            <h2 className="text-2xl font-black text-slate-800 mb-2">Harika Oyun!</h2>
            
            <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 mb-6 space-y-2">
              <p className="text-slate-600 font-bold">Toplam Puan: <strong className="text-indigo-600 text-2xl">{score}</strong></p>
              <div className="flex justify-center gap-4 text-xs sm:text-sm text-slate-500 font-semibold">
                <span>✅ Doğru: <strong className="text-emerald-600">{correctCount}</strong></span>
                <span>❌ Yanlış: <strong className="text-rose-600">{wrongCount}</strong></span>
                <span>⏱️ Süre: <strong>{Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</strong></span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsEndModalOpen(false);
                  setIsLeaderboardOpen(true);
                }}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl bouncy-btn transition"
              >
                🏆 Sıralama
              </button>
              <button
                onClick={restartGame}
                className="flex-1 py-3 bg-amber-400 hover:bg-amber-500 text-slate-800 font-bold rounded-2xl bouncy-btn transition border-b-4 border-amber-600 active:border-b-0"
              >
                Yeniden Oyna 🔄
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
