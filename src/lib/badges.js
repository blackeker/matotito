// Badge definitions for Matematik Macerası
export const BADGES = [
  {
    id: 'first_game',
    name: 'İlk Adım',
    emoji: '👣',
    description: 'İlk oyununu tamamla',
    check: (user) => user.oyunSayisi >= 1
  },
  {
    id: 'games_5',
    name: 'Meraklı Öğrenci',
    emoji: '📖',
    description: '5 oyun oyna',
    check: (user) => user.oyunSayisi >= 5
  },
  {
    id: 'games_10',
    name: 'Sadık Oyuncu',
    emoji: '🎮',
    description: '10 oyun oyna',
    check: (user) => user.oyunSayisi >= 10
  },
  {
    id: 'games_25',
    name: 'Matematik Tutkunu',
    emoji: '💖',
    description: '25 oyun oyna',
    check: (user) => user.oyunSayisi >= 25
  },
  {
    id: 'correct_25',
    name: 'Çırak',
    emoji: '🔰',
    description: '25 doğru cevap ver',
    check: (user) => user.dogruCevap >= 25
  },
  {
    id: 'correct_100',
    name: 'Matematik Ustası',
    emoji: '🎓',
    description: '100 doğru cevap ver',
    check: (user) => user.dogruCevap >= 100
  },
  {
    id: 'correct_500',
    name: 'Matematik Dehası',
    emoji: '🧠',
    description: '500 doğru cevap ver',
    check: (user) => user.dogruCevap >= 500
  },
  {
    id: 'score_500',
    name: 'Yükselen Yıldız',
    emoji: '⭐',
    description: '500 puan topla',
    check: (user) => user.skor >= 500
  },
  {
    id: 'score_2000',
    name: 'Süper Yıldız',
    emoji: '🌟',
    description: '2000 puan topla',
    check: (user) => user.skor >= 2000
  },
  {
    id: 'score_5000',
    name: 'Efsane',
    emoji: '👑',
    description: '5000 puan topla',
    check: (user) => user.skor >= 5000
  },
  {
    id: 'level_5',
    name: 'Seviye Atlayan',
    emoji: '🚀',
    description: 'Seviye 5\'e ulaş',
    check: (user) => user.seviye >= 5
  },
  {
    id: 'level_10',
    name: 'Uzman',
    emoji: '🏅',
    description: 'Seviye 10\'a ulaş',
    check: (user) => user.seviye >= 10
  },
  {
    id: 'streak_5',
    name: 'Ateş Topu',
    emoji: '🔥',
    description: '5 doğru cevap serisi yap',
    check: (user, sessionStats) => sessionStats?.maxStreak >= 5
  },
  {
    id: 'streak_10',
    name: 'Durdurulamaz',
    emoji: '⚡',
    description: '10 doğru cevap serisi yap',
    check: (user, sessionStats) => sessionStats?.maxStreak >= 10
  },
  {
    id: 'perfect_game',
    name: 'Mükemmeliyetçi',
    emoji: '💎',
    description: 'Bir oyunda hiç hata yapma (en az 5 soru)',
    check: (user, sessionStats) => sessionStats?.perfectGame === true
  },
  {
    id: 'speed_demon',
    name: 'Hız Canavarı',
    emoji: '💨',
    description: 'Zamanlı modda 15+ puan kazan',
    check: (user, sessionStats) => sessionStats?.timedScore >= 15
  }
];

// Check which badges the user has earned
export function checkBadges(user, sessionStats = {}) {
  return BADGES.filter(badge => badge.check(user, sessionStats)).map(b => b.id);
}

// Find newly earned badges
export function getNewBadges(currentBadges, previousBadges = []) {
  const prevSet = new Set(previousBadges);
  return currentBadges.filter(id => !prevSet.has(id));
}

// Get badge info by ID
export function getBadgeById(id) {
  return BADGES.find(b => b.id === id) || null;
}
