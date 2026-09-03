'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Play, LogOut, Volume2, VolumeX, Sparkles, AlertCircle, Award, Timer, Grid } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';
import { useGameSession } from '../hooks/useGameSession';
import { checkBadges, getNewBadges } from '../lib/badges';
import AvatarSelector from '../components/AvatarSelector';
import AvatarBanner from '../components/AvatarBanner';
import Leaderboard from '../components/Leaderboard';
import BadgeDisplay, { BadgeToast } from '../components/BadgeDisplay';
import DailyGoal from '../components/DailyGoal';
import EndGameModal from '../components/EndGameModal';
import BalloonPop from '../components/modes/BalloonPop';
import MathMatch from '../components/modes/MathMatch';
import TimedChallenge from '../components/modes/TimedChallenge';
import MultiplicationChartModal from '../components/MultiplicationChartModal';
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
  // Custom hooks
  const { soundEnabled, setSoundEnabled, initAudio, playSuccessSound, playFailSound, playBadgeSound } = useAudio();
  const { login, startSession: apiStartSession, saveQuestion, endSession: apiEndSession, getUser } = useGameSession();

  // User states
  const [user, setUser] = useState(null);
  const [userNameInput, setUserNameInput] = useState('');
  const [userAvatar, setUserAvatar] = useState('🦁');
  const [loginError, setLoginError] = useState('');

  // Game configuration states
  const [gameMode, setGameMode] = useState(null);
  const [difficulty, setDifficulty] = useState('easy');
  const [selectedTableNum, setSelectedTableNum] = useState(2);
  const [selectedOp, setSelectedOp] = useState('+');
  const [activeTheme, setActiveTheme] = useState('safari');

  // Game play states
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [question, setQuestion] = useState('? × ?');
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [options, setOptions] = useState([]);
  const [selectedVal, setSelectedVal] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  // Badge & Daily Goal states
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [newBadgeQueue, setNewBadgeQueue] = useState([]);
  const [showingBadge, setShowingBadge] = useState(null);
  const [dailyProgress, setDailyProgress] = useState(0);

  // FX / Modals
  const [reaction, setReaction] = useState('idle');
  const [activeBursts, setActiveBursts] = useState([]);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isBadgeDisplayOpen, setIsBadgeDisplayOpen] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [isChartOpen, setIsChartOpen] = useState(false);
  const [showVisualHint, setShowVisualHint] = useState(false);
  const [lastNewBadges, setLastNewBadges] = useState([]);

  // Refs
  const timerRef = useRef(null);

  // Load daily progress from localStorage
  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const stored = localStorage.getItem('dailyProgress');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.date === today) {
          setDailyProgress(parsed.count);
        }
      }
    } catch (e) { /* localStorage not available */ }
  }, []);

  // Badge toast queue handler
  useEffect(() => {
    if (newBadgeQueue.length > 0 && !showingBadge) {
      setShowingBadge(newBadgeQueue[0]);
      setNewBadgeQueue(prev => prev.slice(1));
      playBadgeSound();
      // Auto-dismiss after 3 seconds
      setTimeout(() => setShowingBadge(null), 3000);
    }
  }, [newBadgeQueue, showingBadge, playBadgeSound]);

  // Timer effect
  useEffect(() => {
    if (gameStarted && gameMode !== 'timed') {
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
  }, [gameStarted, gameMode]);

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
      const data = await login(userNameInput, userAvatar);
      setUser(data);
      // Load previous badges
      const prevBadges = checkBadges(data);
      setEarnedBadges(prevBadges);
      resetGameStats();
    } catch (err) {
      setLoginError(err.message || 'Sunucuya bağlanılamadı.');
    }
  };

  // Start game session
  const startGameSession = async (uid) => {
    if (!gameMode) return;
    try {
      const sid = await apiStartSession(uid, gameMode);
      setSessionId(sid);
      setGameStarted(true);
      if (gameMode !== 'balloon' && gameMode !== 'match' && gameMode !== 'timed') {
        generateQuestion(gameMode);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const resetGameStats = () => {
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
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
    setEarnedBadges([]);
  };

  // Save daily progress to localStorage
  const incrementDailyProgress = () => {
    const today = new Date().toISOString().slice(0, 10);
    const newCount = dailyProgress + 1;
    setDailyProgress(newCount);
    try {
      localStorage.setItem('dailyProgress', JSON.stringify({ date: today, count: newCount }));
    } catch (e) { /* localStorage not available */ }
  };

  // Generate math question
  const generateQuestion = (modeStr = gameMode) => {
    if (modeStr === 'balloon' || modeStr === 'match' || modeStr === 'timed') return;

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
        const xMin = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 5 : 10;
        const xMax = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20;
        const x = Math.floor(Math.random() * (xMax - xMin + 1)) + xMin;
        const y = Math.floor(Math.random() * (xMax - xMin + 1)) + xMin;
        qText = `${x} × ${y}`;
        ans = x * y;
      } else if (selectedOp === '÷') {
        const dMin = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 5 : 10;
        const dMax = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20;
        const divider = Math.floor(Math.random() * (dMax - dMin + 1)) + dMin;
        const mult = Math.floor(Math.random() * 10) + 1;
        const mainVal = divider * mult;
        qText = `${mainVal} ÷ ${divider}`;
        ans = mult;
      }
    }

    setCorrectAnswer(ans);
    setQuestion(`${qText} = ?`);

    // Safe options generator
    const opts = new Set([ans]);
    let attempts = 0;
    while (opts.size < 4 && attempts < 50) {
      attempts++;
      const range = Math.max(10, Math.ceil(ans * 0.5));
      let fake = ans + Math.floor(Math.random() * (range * 2 + 1)) - range;
      if (fake > 0 && fake !== ans) {
        opts.add(fake);
      }
    }
    let fallback = Math.max(1, ans - 3);
    while (opts.size < 4) {
      if (fallback > 0 && !opts.has(fallback)) {
        opts.add(fallback);
      }
      fallback++;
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
      setStreak(prev => {
        const newStreak = prev + 1;
        setMaxStreak(ms => Math.max(ms, newStreak));
        return newStreak;
      });
      setCorrectCount(prev => prev + 1);
      incrementDailyProgress();

      if (burstX !== null && burstY !== null) {
        const newBurst = { id: Date.now(), x: burstX, y: burstY };
        setActiveBursts(prev => [...prev, newBurst]);
        setTimeout(() => {
          setActiveBursts(prev => prev.filter(b => b.id !== newBurst.id));
        }, 1500);
      }
    } else {
      playFailSound();
      setStreak(0);
      setWrongCount(prev => prev + 1);
      incrementDailyProgress();
    }

    // Save to API
    const cleanQuestion = question.replace(' = ?', '');
    await saveQuestion(sessionId, cleanQuestion, correctAnswer, selected);

    // Load next question
    if (gameMode !== 'match' && gameMode !== 'timed') {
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
    incrementDailyProgress();
    const newBurst = { id: Date.now(), x, y };
    setActiveBursts(prev => [...prev, newBurst]);
    setTimeout(() => {
      setActiveBursts(prev => prev.filter(b => b.id !== newBurst.id));
    }, 1500);
  };

  const handleMatchAnswerLogged = async (expr, expected, val) => {
    await saveQuestion(sessionId, expr, expected, val);
  };

  // Timed mode handlers
  const handleTimedScoreBonus = (bonus, x, y) => {
    playSuccessSound();
    setScore(prev => prev + bonus);
    setCorrectCount(prev => prev + 1);
    incrementDailyProgress();
    const newBurst = { id: Date.now(), x, y };
    setActiveBursts(prev => [...prev, newBurst]);
    setTimeout(() => {
      setActiveBursts(prev => prev.filter(b => b.id !== newBurst.id));
    }, 1500);
  };

  const handleTimedAnswerLogged = async (expr, expected, val) => {
    if (val !== expected) {
      setWrongCount(prev => prev + 1);
    }
    incrementDailyProgress();
    await saveQuestion(sessionId, expr, expected, val);
  };

  const handleTimedTimeUp = (correct, total) => {
    setTimeElapsed(60);
  };

  // Complete game
  const endGame = async () => {
    if (!gameStarted) return;
    setGameStarted(false);

    try {
      await apiEndSession(sessionId, user.id, score, correctCount, wrongCount, timeElapsed);

      // Update user data
      const updated = await getUser(user.id);
      if (updated) {
        setUser(updated);

        // Check for new badges
        const sessionStats = {
          maxStreak,
          perfectGame: wrongCount === 0 && correctCount >= 5,
          timedScore: gameMode === 'timed' ? correctCount : 0
        };
        const currentBadges = checkBadges(updated, sessionStats);
        const newlyEarned = getNewBadges(currentBadges, earnedBadges);

        setEarnedBadges(currentBadges);
        setLastNewBadges(newlyEarned);

        // Queue badge notifications
        if (newlyEarned.length > 0) {
          setNewBadgeQueue(prev => [...prev, ...newlyEarned]);
        }
      }

      setIsEndModalOpen(true);
    } catch (e) {
      console.error(e);
    }
  };

  const restartGame = async () => {
    setIsEndModalOpen(false);
    setLastNewBadges([]);
    resetGameStats();
    await startGameSession(user.id);
  };

  // Mode change (only when game not started)
  const handleModeChange = (mode) => {
    if (gameStarted) return;
    setGameMode(mode);
  };

  const activeThemeObj = THEMES[activeTheme] || THEMES.safari;

  return (
    <div className={`flex flex-col items-center justify-center p-4 min-h-screen bg-gradient-to-br transition-all duration-500 ${activeThemeObj.bodyBg}`}>

      {/* Absolute bursts overlay */}
      <StarBurst activeBursts={activeBursts} />

      {/* Badge toast notification */}
      {showingBadge && (
        <BadgeToast badgeId={showingBadge} onDismiss={() => setShowingBadge(null)} />
      )}

      {/* Main card */}
      <div className={`w-full max-w-[500px] bg-white rounded-[32px] p-6 border-4 shadow-xl transition-all duration-300 ${activeThemeObj.cardBorder} relative overflow-hidden`}>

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
              <div className="flex gap-1.5 sm:gap-2">
                <button
                  onClick={() => setIsChartOpen(true)}
                  className="p-2 bg-indigo-100 hover:bg-indigo-200 rounded-xl bouncy-btn text-indigo-700"
                  title="Çarpım Cetveli 📊"
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl bouncy-btn text-slate-600"
                  title="Ses Aç/Kapat"
                >
                  {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setIsBadgeDisplayOpen(true)}
                  className="p-2 bg-purple-100 hover:bg-purple-200 rounded-xl bouncy-btn text-purple-600"
                  title="Rozetlerim"
                >
                  <Award className="w-5 h-5" />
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

            {/* Daily Goal Widget */}
            {!gameStarted && <DailyGoal progress={dailyProgress} />}

            {/* Game mode picker */}
            {!gameStarted ? (
              <div className="space-y-6 py-4">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-slate-800">Maceranı Seç! 🎮</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-1">
                    {gameMode ? 'Harika seçim! Şimdi ayarlarına göz at ve başla.' : 'Oynamak istediğin moda tıkla! 👇'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { mode: 'multiplication', icon: '✖️', label: 'Çarpım Tablosu' },
                    { mode: 'mixed', icon: '🧮', label: '4 İşlem Testi' },
                    { mode: 'balloon', icon: '🎈', label: 'Balon Patlatma' },
                    { mode: 'match', icon: '🧠', label: 'Hafıza Kartları' },
                    { mode: 'timed', icon: '⏱️', label: 'Zamanlı Yarış' },
                  ].map(({ mode, icon, label }) => {
                    const isSelected = gameMode === mode;
                    return (
                      <button
                        key={mode}
                        onClick={() => handleModeChange(mode)}
                        className={`p-4 rounded-2xl font-bold border-2 transition-all flex flex-col items-center bouncy-btn relative ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md ring-2 ring-indigo-300 scale-102'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-600 opacity-80 hover:opacity-100'
                        } ${mode === 'timed' ? 'col-span-2' : ''}`}
                      >
                        {isSelected && (
                          <span className="absolute top-2 right-2 text-xs bg-indigo-600 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold">✓</span>
                        )}
                        <span className="text-3xl mb-1">{icon}</span>
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Sub configuration options depending on mode */}
                {gameMode === 'multiplication' && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 animate-fadeIn">
                    <label className="block text-slate-600 font-bold mb-2 text-center text-sm">Hangi Sayıyı Çalışacaksın?</label>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                        <button
                          key={n}
                          onClick={() => setSelectedTableNum(n)}
                          className={`w-9 h-9 rounded-xl font-bold transition bouncy-btn ${
                            selectedTableNum === n ? 'bg-amber-400 text-slate-800 shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {gameMode === 'mixed' && (
                  <div className="flex gap-2 justify-center bg-slate-50 p-4 rounded-2xl border border-slate-100 animate-fadeIn">
                    {['+', '-', '×', '÷'].map(op => (
                      <button
                        key={op}
                        onClick={() => setSelectedOp(op)}
                        className={`w-12 h-12 rounded-2xl text-xl font-bold transition bouncy-btn ${
                          selectedOp === op ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                )}

                {/* Difficulty selector - only if a mode is selected */}
                {gameMode && gameMode !== 'match' && (
                  <div className="flex flex-col items-center gap-2 animate-fadeIn">
                    <label className="text-xs font-bold text-slate-500">Zorluk Seviyesi</label>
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
                            difficulty === d.val ? 'border-amber-400 bg-amber-50 text-amber-700 shadow-sm' : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          {d.name}
                        </button>
                      ))}
                    </div>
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
                  disabled={!gameMode}
                  onClick={() => startGameSession(user.id)}
                  className={`w-full py-4 rounded-2xl text-lg font-bold shadow-md bouncy-btn flex items-center justify-center gap-2 border-b-4 active:border-b-0 transition-all ${
                    gameMode
                      ? activeThemeObj.primaryBtn
                      : 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed opacity-60'
                  }`}
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{gameMode ? 'Maceraya Başla! 🚀' : 'Önce Bir Oyun Seç 🎮'}</span>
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
                ) : gameMode === 'timed' ? (
                  <TimedChallenge
                    difficulty={difficulty}
                    onScoreBonus={(bonus, x, y) => handleTimedScoreBonus(bonus, x, y)}
                    onAnswerLogged={(expr, expected, val) => handleTimedAnswerLogged(expr, expected, val)}
                    onTimeUp={handleTimedTimeUp}
                  />
                ) : (
                  /* CLASSIC QUESTION / ANSWER BOX */
                  <div className="flex flex-col items-center">
                    <div className="h-20 flex items-center justify-center text-4xl sm:text-5xl font-black text-slate-800 select-none">
                      {question}
                    </div>

                    {/* Visual grouping helper for multiplication */}
                    {question.includes('×') && (
                      <div className="mb-3 flex flex-col items-center w-full">
                        <button
                          type="button"
                          onClick={() => setShowVisualHint(!showVisualHint)}
                          className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200 hover:bg-indigo-100 transition bouncy-btn"
                        >
                          {showVisualHint ? '🙈 Görsel İpucunu Gizle' : '💡 Görsel İpucu Göster (Gruplama)'}
                        </button>

                        {showVisualHint && (
                          <div className="mt-2 bg-amber-50/90 border border-amber-200 p-2.5 rounded-2xl text-center w-full max-w-full overflow-x-auto animate-fadeIn">
                            {(() => {
                              const parts = question.replace(' = ?', '').split('×').map(s => parseInt(s.trim()));
                              const groupCount = parts[0];
                              const itemPerGroup = parts[1];
                              if (groupCount > 0 && itemPerGroup > 0 && groupCount <= 10 && itemPerGroup <= 10) {
                                return (
                                  <div>
                                    <p className="text-[11px] font-bold text-amber-800 mb-1">
                                      {groupCount} grup × {itemPerGroup} öğe:
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-1.5">
                                      {Array.from({ length: groupCount }).map((_, gIdx) => (
                                        <div key={gIdx} className="bg-white px-2 py-1 rounded-xl border border-amber-300 shadow-xs flex gap-0.5 text-xs">
                                          {Array.from({ length: itemPerGroup }).map((_, iIdx) => (
                                            <span key={iIdx}>⭐</span>
                                          ))}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        )}
                      </div>
                    )}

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

                    {/* Step-by-step addition hint on wrong answer */}
                    {isLocked && reaction === 'wrong' && question.includes('×') && (
                      <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold text-center w-full animate-shake">
                        💡 İpucu: {question.replace(' = ?', '')} = {(() => {
                          const parts = question.replace(' = ?', '').split('×').map(s => parseInt(s.trim()));
                          if (parts[0] > 0 && parts[1] > 0 && parts[0] <= 10) {
                            return Array.from({ length: parts[0] }, () => parts[1]).join(' + ') + ` = ${correctAnswer}`;
                          }
                          return correctAnswer;
                        })()}
                      </div>
                    )}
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

      {/* Rozet Koleksiyonu Modalı */}
      <BadgeDisplay
        isOpen={isBadgeDisplayOpen}
        onClose={() => setIsBadgeDisplayOpen(false)}
        earnedBadges={earnedBadges}
      />

      {/* Oyun Bitiş Modalı */}
      <EndGameModal
        isOpen={isEndModalOpen}
        score={score}
        correctCount={correctCount}
        wrongCount={wrongCount}
        timeElapsed={timeElapsed}
        newBadges={lastNewBadges}
        onRestart={restartGame}
        onLeaderboard={() => {
          setIsEndModalOpen(false);
          setIsLeaderboardOpen(true);
        }}
        onClose={() => setIsEndModalOpen(false)}
      />
      {/* İnteraktif Çarpım Cetveli Modalı */}
      <MultiplicationChartModal
        isOpen={isChartOpen}
        onClose={() => setIsChartOpen(false)}
      />
    </div>
  );
}
