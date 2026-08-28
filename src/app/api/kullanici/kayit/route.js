import { NextResponse } from 'next/server';
import { dbGet, dbRun } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { ad, avatar } = await request.json();

    if (!ad || ad.trim().length < 2) {
      return NextResponse.json({ hata: 'Geçerli bir ad girin (en az 2 karakter)' }, { status: 400 });
    }

    const selectedAvatar = avatar || '🦁';

    // INSERT OR IGNORE
    await dbRun(
      'INSERT OR IGNORE INTO kullanicilar (ad, avatar) VALUES (?, ?)',
      [ad, selectedAvatar]
    );

    // Get the user (either existing or newly inserted)
    const user = await dbGet('SELECT * FROM kullanicilar WHERE ad = ?', [ad]);

    // If the user already existed but had a different avatar, we can optionally update it, or keep it. Let's update it if requested.
    if (avatar && user.avatar !== avatar) {
      await dbRun('UPDATE kullanicilar SET avatar = ? WHERE id = ?', [avatar, user.id]);
      user.avatar = avatar;
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Kayıt API hatası:', error);
    return NextResponse.json({ hata: 'Veritabanı hatası' }, { status: 500 });
  }
}
