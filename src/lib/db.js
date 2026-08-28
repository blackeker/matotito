const VDS_URL = 'http://111.235.150.203:8081/api';

// Helper to make fetch requests to VDS storage server
async function fetchVds(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(`${VDS_URL}${endpoint}`, options);
    if (!res.ok) {
      throw new Error(`VDS storage error: ${res.statusText}`);
    }
    return await res.json();
  } catch (e) {
    console.error(`VDS fetch failed for ${endpoint}:`, e);
    throw e;
  }
}

export async function getKullaniciByName(ad) {
  try {
    // In VDS server, registration checks for existing user and returns it
    // But we can check if it exists via custom flow
    const res = await fetch(`${VDS_URL}/kullanici/kayit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ad })
    });
    if (res.ok) {
      return await res.json();
    }
    return null;
  } catch (e) {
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
