'use client';
import { useRef, useState, useCallback } from 'react';

export function useAudio() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef(null);

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  }, []);

  const playTone = useCallback((freq, type, duration) => {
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
    } catch (e) { /* Audio context error - ignore silently */ }
  }, [soundEnabled]);

  const playSuccessSound = useCallback(() => {
    playTone(523.25, 'sine', 0.15); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.2), 100); // E5
  }, [playTone]);

  const playFailSound = useCallback(() => {
    playTone(220, 'sawtooth', 0.25); // A3
  }, [playTone]);

  const playBadgeSound = useCallback(() => {
    playTone(523.25, 'sine', 0.15);
    setTimeout(() => playTone(659.25, 'sine', 0.15), 100);
    setTimeout(() => playTone(783.99, 'sine', 0.2), 200);
    setTimeout(() => playTone(1046.50, 'sine', 0.3), 300);
  }, [playTone]);

  const playTimerWarning = useCallback(() => {
    playTone(440, 'square', 0.1);
  }, [playTone]);

  return {
    soundEnabled,
    setSoundEnabled,
    initAudio,
    playSuccessSound,
    playFailSound,
    playBadgeSound,
    playTimerWarning,
  };
}
