'use client';
import React, { useEffect, useState } from 'react';

const HAPPY_PHRASES = [
  'Harikasın! 🌟',
  'Uçuyoruz! 🚀',
  'Çok Zekisin! 💡',
  'Süper Gidiyorsun! 🔥',
  'Mükemmel! ⭐',
  'Aferin Sana! 👏'
];

const ENCOURAGING_PHRASES = [
  'Neredeyse oluyordu! 💪',
  'Bir daha deneyelim! 😊',
  'Vazgeçmek yok! 🌟',
  'Halledersin! ⚡',
  'Bir sonrakinde kesin doğru! 👍'
];

const IDLE_PHRASES = [
  'Matematik Macerası Başlasın! 🗺️',
  'Soruları çöz, yıldızları topla! ⭐',
  'Hangi modu oynamak istersin? 🎮',
  'Odaklan ve eğlen! 🧠'
];

export default function AvatarBanner({ avatarChar, reaction }) {
  const [bubbleText, setBubbleText] = useState('');
  const [animationClass, setAnimationClass] = useState('');

  useEffect(() => {
    if (reaction === 'correct') {
      const phrase = HAPPY_PHRASES[Math.floor(Math.random() * HAPPY_PHRASES.length)];
      setBubbleText(phrase);
      setAnimationClass('animate-bounceCustom');
    } else if (reaction === 'wrong') {
      const phrase = ENCOURAGING_PHRASES[Math.floor(Math.random() * ENCOURAGING_PHRASES.length)];
      setBubbleText(phrase);
      setAnimationClass('animate-shake');
    } else {
      const phrase = IDLE_PHRASES[Math.floor(Math.random() * IDLE_PHRASES.length)];
      setBubbleText(phrase);
      setAnimationClass('');
    }

    // Reset animation class after it plays
    const timer = setTimeout(() => {
      setAnimationClass('');
    }, 1000);

    return () => clearTimeout(timer);
  }, [reaction]);

  return (
    <div className="flex items-center gap-4 p-4 bg-indigo-50/70 rounded-2xl border-2 border-indigo-100/50 mb-6">
      {/* Avatar Container with reaction animation */}
      <div className={`text-6xl select-none filter drop-shadow-md ${animationClass}`}>
        {avatarChar || '🦁'}
      </div>
      
      {/* Speech bubble */}
      <div className="relative flex-1 bg-white border-2 border-indigo-100 rounded-2xl p-3 text-slate-700 font-semibold text-sm sm:text-base shadow-sm">
        <div className="absolute left-0 top-1/2 -translate-x-2 -translate-y-1/2 w-4 h-4 bg-white border-l-2 border-b-2 border-indigo-100 transform rotate-45"></div>
        <p className="relative z-10">{bubbleText}</p>
      </div>
    </div>
  );
}
