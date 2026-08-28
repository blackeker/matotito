import { kv } from '@vercel/kv';

// Fallback in-memory storage for local development if KV env variables are missing
const localMemoryStore = {
  users: {},
  sessions: {},
  questions: []
};

function isKvConfigured() {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

// User helper functions
export async function getKullaniciByName(ad) {
  if (isKvConfigured()) {
    try {
      const userStr = await kv.hget('matotito:users', ad.toLowerCase());
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      console.error('KV getKullaniciByName error:', e);
    }
  }
  
  // Local fallback
  return localMemoryStore.users[ad.toLowerCase()] || null;
}

export async function getKullaniciById(id) {
  if (isKvConfigured()) {
    try {
      // Search users hash to find matching ID
      const allUsers = await kv.hgetall('matotito:users');
      if (allUsers) {
        for (const key of Object.keys(allUsers)) {
          const user = JSON.parse(allUsers[key]);
          if (user.id === parseInt(id)) {
            return user;
          }
        }
      }
      return null;
    } catch (e) {
      console.error('KV getKullaniciById error:', e);
    }
  }

  // Local fallback
  return Object.values(localMemoryStore.users).find(u => u.id === parseInt(id)) || null;
}

export async function saveKullanici(user) {
  if (isKvConfigured()) {
    try {
      await kv.hset('matotito:users', {
        [user.ad.toLowerCase()]: JSON.stringify(user)
      });
      return user;
    } catch (e) {
      console.error('KV saveKullanici error:', e);
    }
  }

  // Local fallback
  localMemoryStore.users[user.ad.toLowerCase()] = user;
  return user;
}

export async function createOturum(kullaniciId, mod) {
  const oturumId = Date.now();
  const oturum = {
    id: oturumId,
    kullaniciId,
    mod,
    skor: 0,
    dogruCevap: 0,
    yanlisCevap: 0,
    sureSaniye: 0
  };

  if (isKvConfigured()) {
    try {
      await kv.hset('matotito:sessions', {
        [oturumId.toString()]: JSON.stringify(oturum)
      });
      return oturumId;
    } catch (e) {
      console.error('KV createOturum error:', e);
    }
  }

  // Local fallback
  localMemoryStore.sessions[oturumId.toString()] = oturum;
  return oturumId;
}

export async function updateOturum(oturumId, skor, dogruCevap, yanlisCevap, sureSaniye) {
  if (isKvConfigured()) {
    try {
      const oturumStr = await kv.hget('matotito:sessions', oturumId.toString());
      if (oturumStr) {
        const oturum = JSON.parse(oturumStr);
        oturum.skor = skor;
        oturum.dogruCevap = dogruCevap;
        oturum.yanlisCevap = yanlisCevap;
        oturum.sureSaniye = sureSaniye;
        await kv.hset('matotito:sessions', {
          [oturumId.toString()]: JSON.stringify(oturum)
        });
      }
      return true;
    } catch (e) {
      console.error('KV updateOturum error:', e);
    }
  }

  // Local fallback
  const oturum = localMemoryStore.sessions[oturumId.toString()];
  if (oturum) {
    oturum.skor = skor;
    oturum.dogruCevap = dogruCevap;
    oturum.yanlisCevap = yanlisCevap;
    oturum.sureSaniye = sureSaniye;
  }
  return true;
}

export async function saveSoru(oturumId, soru, dogruCevap, secilenCevap) {
  const soruObj = {
    oturumId,
    soru,
    dogruCevap,
    secilenCevap,
    dogru: dogruCevap === secilenCevap
  };

  if (isKvConfigured()) {
    try {
      await kv.lpush('matotito:questions', JSON.stringify(soruObj));
      return true;
    } catch (e) {
      console.error('KV saveSoru error:', e);
    }
  }

  // Local fallback
  localMemoryStore.questions.push(soruObj);
  return true;
}

export async function getLiderlik() {
  if (isKvConfigured()) {
    try {
      const allUsers = await kv.hgetall('matotito:users');
      if (allUsers) {
        const users = Object.values(allUsers).map(uStr => JSON.parse(uStr));
        return users.sort((a, b) => b.skor - a.skor).slice(0, 50);
      }
      return [];
    } catch (e) {
      console.error('KV getLiderlik error:', e);
    }
  }

  // Local fallback
  return Object.values(localMemoryStore.users).sort((a, b) => b.skor - a.skor).slice(0, 50);
}
