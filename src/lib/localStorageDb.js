// LocalStorage fallback database for Matematik Macerası
const USERS_KEY = 'mat_kullanicilar';
const SESSIONS_KEY = 'mat_oturumlar';
const QUESTIONS_KEY = 'mat_sorular';

function getItem(key, defaultValue = []) {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

function setItem(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage yazma hatası:', e);
  }
}

export function saveLocalUser(ad, avatar = '🦁') {
  const nameTrimmed = ad.trim();
  const users = getItem(USERS_KEY, []);
  let user = users.find(u => u.ad.toLowerCase() === nameTrimmed.toLowerCase());

  if (!user) {
    user = {
      id: Date.now(),
      ad: nameTrimmed,
      avatar: avatar || '🦁',
      skor: 0,
      seviye: 1,
      dogruCevap: 0,
      yanlisCevap: 0,
      oyunSayisi: 0,
      olusturulmaTarihi: new Date().toISOString()
    };
    users.push(user);
    setItem(USERS_KEY, users);
  } else if (avatar && user.avatar !== avatar) {
    user.avatar = avatar;
    setItem(USERS_KEY, users);
  }
  return user;
}

export function getLocalUserById(id) {
  const users = getItem(USERS_KEY, []);
  return users.find(u => String(u.id) === String(id)) || null;
}

export function createLocalSession(kullaniciId, mod) {
  const sessions = getItem(SESSIONS_KEY, []);
  const oturumId = Date.now();
  const session = {
    id: oturumId,
    kullaniciId: parseInt(kullaniciId),
    mod,
    skor: 0,
    dogruCevap: 0,
    yanlisCevap: 0,
    sureSaniye: 0,
    olusturulmaTarihi: new Date().toISOString()
  };
  sessions.push(session);
  setItem(SESSIONS_KEY, sessions);
  return oturumId;
}

export function saveLocalQuestion(oturumId, soru, dogruCevap, secilenCevap) {
  const questions = getItem(QUESTIONS_KEY, []);
  questions.push({
    id: Date.now() + Math.random(),
    oturumId: parseInt(oturumId),
    soru,
    dogruCevap,
    secilenCevap,
    dogru: dogruCevap === secilenCevap
  });
  setItem(QUESTIONS_KEY, questions);
}

export function endLocalSession(oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye) {
  const users = getItem(USERS_KEY, []);
  const user = users.find(u => String(u.id) === String(kullaniciId));
  if (user) {
    user.skor = (user.skor || 0) + skor;
    user.dogruCevap = (user.dogruCevap || 0) + dogruCevap;
    user.yanlisCevap = (user.yanlisCevap || 0) + yanlisCevap;
    user.oyunSayisi = (user.oyunSayisi || 0) + 1;
    user.seviye = Math.floor((user.skor || 0) / 500) + 1;
    setItem(USERS_KEY, users);
  }

  const sessions = getItem(SESSIONS_KEY, []);
  const session = sessions.find(s => String(s.id) === String(oturumId));
  if (session) {
    session.skor = skor;
    session.dogruCevap = dogruCevap;
    session.yanlisCevap = yanlisCevap;
    session.sureSaniye = sureSaniye;
    setItem(SESSIONS_KEY, sessions);
  }
}

export function getLocalLeaderboard() {
  const users = getItem(USERS_KEY, []);
  return [...users]
    .map(({ id, ad, avatar, skor, seviye, dogruCevap, yanlisCevap, oyunSayisi }) => ({
      id, ad, avatar, skor, seviye, dogruCevap, yanlisCevap, oyunSayisi
    }))
    .sort((a, b) => (b.skor || 0) - (a.skor || 0))
    .slice(0, 50);
}
