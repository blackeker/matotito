const VDS_URL = process.env.VDS_URL || process.env.NEXT_PUBLIC_VDS_URL || 'http://localhost:8081/api';

// Helper to make fetch requests to VDS storage server with 2.5s timeout
async function fetchVds(endpoint, method = 'GET', body = null) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    signal: controller.signal
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(`${VDS_URL}${endpoint}`, options);
    clearTimeout(timeoutId);
    if (!res.ok) {
      throw new Error(`VDS storage error: ${res.statusText}`);
    }
    return await res.json();
  } catch (e) {
    clearTimeout(timeoutId);
    console.error(`VDS fetch failed for ${endpoint}:`, e.message || e);
    throw e;
  }
}

export async function getKullaniciByName(ad) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(`${VDS_URL}/kullanici/ara?ad=${encodeURIComponent(ad)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const user = await res.json();
      return user || null;
    }
    return null;
  } catch (e) {
    clearTimeout(timeoutId);
    return null;
  }
}

export async function getKullaniciById(id) {
  return await fetchVds(`/kullanici/${id}`);
}

export async function saveKullanici(user) {
  return await fetchVds('/kullanici/kayit', 'POST', { ad: user.ad, avatar: user.avatar });
}

export async function createOturum(kullaniciId, mod) {
  const data = await fetchVds('/oturum/baslat', 'POST', { kullaniciId, mod });
  return data.oturumId;
}

export async function updateOturum(oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye) {
  return await fetchVds('/oturum/sonlandir', 'POST', {
    oturumId,
    kullaniciId,
    skor,
    dogruCevap,
    yanlisCevap,
    sureSaniye
  });
}

export async function saveSoru(oturumId, soru, dogruCevap, secilenCevap) {
  return await fetchVds('/oturum/soru-kaydet', 'POST', {
    oturumId,
    soru,
    dogruCevap,
    secilenCevap
  });
}

export async function getLiderlik() {
  try {
    return await fetchVds('/liderlik');
  } catch (e) {
    return [];
  }
}
