import { NextResponse } from 'next/server';
import { getKullaniciByName, saveKullanici } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { ad, avatar } = await request.json();

    if (!ad || ad.trim().length < 2) {
      return NextResponse.json({ hata: 'Geçerli bir ad girin (en az 2 karakter)' }, { status: 400 });
    }

    const nameLower = ad.trim();
    let user = await getKullaniciByName(nameLower);

    const selectedAvatar = avatar || '🦁';

    if (!user) {
      // Create new user
      user = {
        id: Date.now(),
        ad: nameLower,
        avatar: selectedAvatar,
        skor: 0,
        seviye: 1,
        dogruCevap: 0,
        yanlisCevap: 0,
        oyunSayisi: 0
      };
      await saveKullanici(user);
    } else if (avatar && user.avatar !== avatar) {
      // Update existing user avatar
      user.avatar = avatar;
      await saveKullanici(user);
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Kayıt API hatası:', error);
    return NextResponse.json({ hata: 'Veritabanı hatası' }, { status: 500 });
  }
}
