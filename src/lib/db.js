const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(process.cwd(), 'oyun.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Veritabanı bağlantı hatası:', err);
  } else {
    console.log('✓ SQLite Veritabanı bağlandı:', dbPath);
  }
});

db.serialize(() => {
  // Kullanıcılar tablosunu oluştur
  db.run(`
    CREATE TABLE IF NOT EXISTS kullanicilar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT UNIQUE NOT NULL,
      avatar TEXT DEFAULT '🦁',
      skor INTEGER DEFAULT 0,
      seri INTEGER DEFAULT 0,
      dogruCevap INTEGER DEFAULT 0,
      yanlisCevap INTEGER DEFAULT 0,
      seviye INTEGER DEFAULT 1,
      oyunSayisi INTEGER DEFAULT 0,
      olusturulmaTarihi DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (!err) {
      // Eğer tablo zaten varsa ve avatar kolonu yoksa ekle
      db.run("ALTER TABLE kullanicilar ADD COLUMN avatar TEXT DEFAULT '🦁'", (err) => {
        // Hata alırsak büyük ihtimalle kolon zaten vardır, görmezden gelebiliriz.
      });
    }
  });

  // Oturumlar tablosunu oluştur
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

  // Sorular tablosunu oluştur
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

// Helper functions using promises to avoid nesting/hanging callback hell
const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

module.exports = {
  db,
  dbGet,
  dbAll,
  dbRun
};
