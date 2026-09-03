const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8081;

// Counter for unique IDs (avoids Date.now() collisions)
let idCounter = 0;
function generateId() {
  idCounter++;
  return Date.now() * 1000 + idCounter;
}

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database Path
const dbPath = path.join(__dirname, 'db.json');

// Initialize database file
function initDb() {
  if (!fs.existsSync(dbPath)) {
    const initialData = {
      kullanicilar: [],
      oturumlar: [],
      sorular: []
    };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

// Read database
function readDb() {
  initDb();
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading database file:', e);
    return { kullanicilar: [], oturumlar: [], sorular: [] };
  }
}

// Write database
function writeDb(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Error writing database file:', e);
  }
}

// === USER API ===
app.post('/api/kullanici/kayit', (req, res) => {
  const { ad, avatar } = req.body;
  if (!ad || ad.trim().length < 2) {
    return res.status(400).json({ hata: 'Geçerli bir ad girin' });
  }

  const nameTrimmed = ad.trim();
  const selectedAvatar = avatar || '🦁';

  const db = readDb();
  let user = db.kullanicilar.find(u => u.ad.toLowerCase() === nameTrimmed.toLowerCase());

  if (!user) {
    user = {
      id: generateId(),
      ad: nameTrimmed,
      avatar: selectedAvatar,
      skor: 0,
      seri: 0,
      dogruCevap: 0,
      yanlisCevap: 0,
      seviye: 1,
      oyunSayisi: 0,
      olusturulmaTarihi: new Date().toISOString()
    };
    db.kullanicilar.push(user);
    writeDb(db);
  } else if (avatar && user.avatar !== avatar) {
    user.avatar = avatar;
    writeDb(db);
  }

  res.json(user);
});

// Search user by name (GET - does NOT create users)
// IMPORTANT: Must be defined BEFORE /:id to prevent Express from matching 'ara' as an ID
app.get('/api/kullanici/ara', (req, res) => {
  const { ad } = req.query;
  if (!ad) {
    return res.status(400).json({ hata: 'Ad parametresi gerekli' });
  }

  const db = readDb();
  const user = db.kullanicilar.find(u => u.ad.toLowerCase() === ad.trim().toLowerCase());

  if (!user) {
    return res.status(404).json(null);
  }
  res.json(user);
});

app.get('/api/kullanici/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const db = readDb();
  const user = db.kullanicilar.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({ hata: 'Kullanıcı bulunamadı' });
  }
  res.json(user);
});

app.get('/api/istatistikler/:kullaniciId', (req, res) => {
  const kullaniciId = parseInt(req.params.kullaniciId);
  const db = readDb();
  const user = db.kullanicilar.find(u => u.id === kullaniciId);

  if (!user) {
    return res.status(404).json({ hata: 'Kullanıcı bulunamadı' });
  }

  const dogru = user.dogruCevap || 0;
  const yanlis = user.yanlisCevap || 0;
  const toplam = dogru + yanlis;
  const basariOrani = toplam > 0 ? ((dogru / toplam) * 100).toFixed(1) : 0;

  res.json({
    ...user,
    basariOrani,
    toplam
  });
});

// === SESSION API ===
app.post('/api/oturum/baslat', (req, res) => {
  const { kullaniciId, mod } = req.body;
  const oturumId = generateId();

  const db = readDb();
  const oturum = {
    id: oturumId,
    kullaniciId: parseInt(kullaniciId),
    mod,
    skor: 0,
    dogruCevap: 0,
    yanlisCevap: 0,
    sureSaniye: 0,
    olusturulmaTarihi: new Date().toISOString()
  };

  db.oturumlar.push(oturum);
  writeDb(db);

  res.json({ oturumId });
});

app.post('/api/oturum/soru-kaydet', (req, res) => {
  const { oturumId, soru, dogruCevap, secilenCevap } = req.body;
  const dogru = dogruCevap === secilenCevap;

  const db = readDb();
  const soruObj = {
    id: generateId(),
    oturumId: parseInt(oturumId),
    soru,
    dogruCevap,
    secilenCevap,
    dogru
  };

  db.sorular.push(soruObj);
  writeDb(db);

  res.json({ basarili: true, dogru });
});

app.post('/api/oturum/sonlandir', (req, res) => {
  const { oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye } = req.body;

  const db = readDb();
  const oturum = db.oturumlar.find(o => o.id === parseInt(oturumId));
  if (oturum) {
    oturum.skor = skor;
    oturum.dogruCevap = dogruCevap;
    oturum.yanlisCevap = yanlisCevap;
    oturum.sureSaniye = sureSaniye;
  }

  const user = db.kullanicilar.find(u => u.id === parseInt(kullaniciId));
  if (user) {
    user.skor = (user.skor || 0) + skor;
    user.dogruCevap = (user.dogruCevap || 0) + dogruCevap;
    user.yanlisCevap = (user.yanlisCevap || 0) + yanlisCevap;
    user.oyunSayisi = (user.oyunSayisi || 0) + 1;
    user.seviye = Math.floor(user.skor / 500) + 1;
  }

  writeDb(db);
  res.json({ basarili: true });
});

// === LEADERBOARD API ===
app.get('/api/liderlik', (req, res) => {
  const db = readDb();
  const sorted = db.kullanicilar
    .map(({ id, ad, avatar, skor, seviye, dogruCevap, yanlisCevap, oyunSayisi }) => ({
      id, ad, avatar, skor, seviye, dogruCevap, yanlisCevap, oyunSayisi
    }))
    .sort((a, b) => b.skor - a.skor)
    .slice(0, 50);

  res.json(sorted);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', database: 'json-file' });
});

app.listen(PORT, () => {
  console.log(`🚀 Matotito JSON-File Storage Server running on port ${PORT}`);
});
