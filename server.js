const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Veritabanı başlat
const db = new sqlite3.Database('oyun.db', (err) => {
  if (err) console.error(err);
  else console.log('✓ Veritabanı bağlandı');
});

// Tabloları oluştur
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS kullanicilar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT UNIQUE NOT NULL,
      skor INTEGER DEFAULT 0,
      seri INTEGER DEFAULT 0,
      dogruCevap INTEGER DEFAULT 0,
      yanlisCevap INTEGER DEFAULT 0,
      seviye INTEGER DEFAULT 1,
      oyunSayisi INTEGER DEFAULT 0,
      olusturulmaTarihi DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS oturumlar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kullaniciId INTEGER,
      mod TEXT,
      skor INTEGER,
      dogruCevap INTEGER,
      yanlisCevap INTEGER,
      sureSaniye INTEGER,
      olusturulmaTarihi DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(kullaniciId) REFERENCES kullanicilar(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sorular (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      oturumId INTEGER,
      soru TEXT,
      dogruCevap INTEGER,
      secilenCevap INTEGER,
      dogru BOOLEAN,
      FOREIGN KEY(oturumId) REFERENCES oturumlar(id)
    )
  `);
});

// === KULLANICI APİ'LERİ ===

// Kullanıcı kayıt / giriş
app.post('/api/kullanici/kayit', (req, res) => {
  const { ad } = req.body;
  if (!ad || ad.trim().length < 2) {
    return res.status(400).json({ hata: 'Geçerli bir ad girin' });
  }

  db.run(
    'INSERT OR IGNORE INTO kullanicilar (ad) VALUES (?)',
    [ad],
    function(err) {
      if (err) {
        return res.status(500).json({ hata: 'Veritabanı hatası' });
      }

      db.get('SELECT * FROM kullanicilar WHERE ad = ?', [ad], (err, row) => {
        if (err || !row) {
          return res.status(500).json({ hata: 'Kullanıcı bulunamadı' });
        }
        res.json(row);
      });
    }
  );
});

// Kullanıcı verilerini getir
app.get('/api/kullanici/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM kullanicilar WHERE id = ?', [id], (err, row) => {
    if (err || !row) {
      return res.status(404).json({ hata: 'Kullanıcı bulunamadı' });
    }
    res.json(row);
  });
});

// === OTURUM APİ'LERİ ===

// Yeni oturum başlat
app.post('/api/oturum/baslat', (req, res) => {
  const { kullaniciId, mod } = req.body;

  db.run(
    'INSERT INTO oturumlar (kullaniciId, mod, skor, dogruCevap, yanlisCevap, sureSaniye) VALUES (?, ?, 0, 0, 0, 0)',
    [kullaniciId, mod],
    function(err) {
      if (err) {
        return res.status(500).json({ hata: 'Oturum oluşturulamadı' });
      }
      res.json({ oturumId: this.lastID });
    }
  );
});

// Soruyu kaydet
app.post('/api/oturum/soru-kaydet', (req, res) => {
  const { oturumId, soru, dogruCevap, secilenCevap } = req.body;
  const dogru = dogruCevap === secilenCevap;

  db.run(
    'INSERT INTO sorular (oturumId, soru, dogruCevap, secilenCevap, dogru) VALUES (?, ?, ?, ?, ?)',
    [oturumId, soru, dogruCevap, secilenCevap, dogru ? 1 : 0],
    (err) => {
      if (err) {
        return res.status(500).json({ hata: 'Soru kaydedilemedi' });
      }
      res.json({ basarili: true, dogru });
    }
  );
});

// Oturumu sonlandır
app.post('/api/oturum/sonlandir', (req, res) => {
  const { oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye } = req.body;

  db.run(
    'UPDATE oturumlar SET skor = ?, dogruCevap = ?, yanlisCevap = ?, sureSaniye = ? WHERE id = ?',
    [skor, dogruCevap, yanlisCevap, sureSaniye, oturumId],
    (err) => {
      if (err) {
        return res.status(500).json({ hata: 'Oturum güncellenemedi' });
      }

      // Kullanıcı istatistiklerini güncelle
      db.get('SELECT * FROM kullanicilar WHERE id = ?', [kullaniciId], (err, user) => {
        if (err) {
          return res.status(500).json({ hata: 'Kullanıcı bulunamadı' });
        }
        if (user) {
          const yeniSeviye = Math.floor(user.skor / 500) + 1;
          db.run(
            'UPDATE kullanicilar SET skor = skor + ?, dogruCevap = dogruCevap + ?, yanlisCevap = yanlisCevap + ?, oyunSayisi = oyunSayisi + 1, seviye = ? WHERE id = ?',
            [skor, dogruCevap, yanlisCevap, yeniSeviye, kullaniciId],
            (err) => {
              if (err) {
                return res.status(500).json({ hata: 'İstatistik güncellenemedi' });
              }
              res.json({ basarili: true });
            }
          );
        } else {
          // User not found - still respond to prevent hanging request
          res.json({ basarili: true, uyari: 'Kullanıcı bulunamadı, sadece oturum güncellendi' });
        }
      });
    }
  );
});

// === LIDERLIK TABLOSU ===

app.get('/api/liderlik', (req, res) => {
  db.all(
    'SELECT id, ad, skor, seviye, dogruCevap, yanlisCevap, oyunSayisi FROM kullanicilar ORDER BY skor DESC LIMIT 50',
    (err, rows) => {
      if (err) {
        return res.status(500).json({ hata: 'Liderlik tablosu yüklenemedi' });
      }
      res.json(rows);
    }
  );
});

// === OYUN İSTATİSTİKLERİ ===

app.get('/api/istatistikler/:kullaniciId', (req, res) => {
  const { kullaniciId } = req.params;

  db.get(
    'SELECT * FROM kullanicilar WHERE id = ?',
    [kullaniciId],
    (err, row) => {
      if (err || !row) {
        return res.status(404).json({ hata: 'Kullanıcı bulunamadı' });
      }

      const dogru = row.dogruCevap;
      const yanlis = row.yanlisCevap;
      const toplam = dogru + yanlis;
      const basariOrani = toplam > 0 ? ((dogru / toplam) * 100).toFixed(1) : 0;

      res.json({
        ...row,
        basariOrani,
        toplam
      });
    }
  );
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ durum: 'Sunucu çalışıyor ✓' });
});

// Static files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ hata: 'Sunucu hatası' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Sunucu http://localhost:${PORT} adresinde çalışıyor\n`);
});