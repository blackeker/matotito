'use client';
import { useCallback } from 'react';
import {
  saveLocalUser,
  getLocalUserById,
  createLocalSession,
  saveLocalQuestion,
  endLocalSession
} from '../lib/localStorageDb';

export function useGameSession() {
  const login = useCallback(async (name, avatar) => {
    try {
      const res = await fetch('/api/kullanici/kayit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ad: name.trim(), avatar })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.hata || `Sunucu hatası (${res.status})`);
      }
      const data = await res.json();
      if (data && data.id) {
        // Synchronize server user to localStorage for offline cache
        saveLocalUser(data.ad, data.avatar);
        return data;
      }
      throw new Error(data.hata || 'Giriş yapılamadı.');
    } catch (err) {
      console.warn('VDS / API erişilemedi, localStorage kullanılıyor:', err.message);
      // Fallback to localStorage
      const localUser = saveLocalUser(name, avatar);
      return localUser;
    }
  }, []);

  const startSession = useCallback(async (uid, gameMode) => {
    try {
      const res = await fetch('/api/oturum/baslat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kullaniciId: uid, mod: gameMode })
      });
      if (!res.ok) throw new Error('Oturum başlatılamadı');
      const data = await res.json();
      if (data && data.oturumId) {
        return data.oturumId;
      }
      throw new Error('Oturum Id geçersiz');
    } catch (e) {
      console.warn('VDS erişilemedi, oturum localStorage üzerinde başlatılıyor');
      return createLocalSession(uid, gameMode);
    }
  }, []);

  const saveQuestion = useCallback(async (sessionId, question, correctAnswer, selectedAnswer) => {
    try {
      await fetch('/api/oturum/soru-kaydet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oturumId: sessionId,
          soru: question,
          dogruCevap: correctAnswer,
          secilenCevap: selectedAnswer
        })
      });
    } catch (e) {
      console.warn('VDS erişilemedi, soru localStorage üzerine kaydediliyor');
    }
    // Always store in localStorage as well to maintain local question log
    saveLocalQuestion(sessionId, question, correctAnswer, selectedAnswer);
  }, []);

  const endSession = useCallback(async (sessionId, userId, score, correctCount, wrongCount, timeElapsed) => {
    let serverUpdated = false;
    try {
      const res = await fetch('/api/oturum/sonlandir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oturumId: sessionId,
          kullaniciId: userId,
          skor: score,
          dogruCevap: correctCount,
          yanlisCevap: wrongCount,
          sureSaniye: timeElapsed
        })
      });
      if (res.ok) serverUpdated = true;
    } catch (e) {
      console.warn('VDS erişilemedi, oturum localStorage üzerinde sonlandırılıyor');
    }
    // Always update local storage so user data remains available offline
    endLocalSession(sessionId, userId, score, correctCount, wrongCount, timeElapsed);
    return true;
  }, []);

  const getUser = useCallback(async (userId) => {
    try {
      const res = await fetch(`/api/kullanici/${userId}`);
      if (res.ok) {
        const user = await res.json();
        if (user && user.id) return user;
      }
    } catch (e) {
      // Ignore network errors and fallback
    }
    return getLocalUserById(userId);
  }, []);

  return { login, startSession, saveQuestion, endSession, getUser };
}
