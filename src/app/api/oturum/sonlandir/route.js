import { NextResponse } from 'next/server';
import { dbGet, dbRun } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye } = await request.json();

    // 1. Update the session details
    await dbRun(
      'UPDATE oturumlar SET skor = ?, dogruCevap = ?, yanlisCevap = ?, sureSaniye = ? WHERE id = ?',
      [skor, dogruCevap, yanlisCevap, sureSaniye, oturumId]
    );

    // 2. Fetch current user
    const user = await dbGet('SELECT * FROM kullanicilar WHERE id = ?', [kullaniciId]);

    if (!user) {
      return NextResponse.json({ hata: 'Kullanıcı bulunamadı, istatistikler güncellenemedi' }, { status: 404 });
    }

    // 3. Calculate new level (1 level per 500 score)
    const yeniSkor = user.skor + skor;
    const yeniSeviye = Math.floor(yeniSkor / 500) + 1;

    // 4. Update user statistics
    await dbRun(
      'UPDATE kullanicilar SET skor = skor + ?, dogruCevap = dogruCevap + ?, yanlisCevap = yanlisCevap + ?, oyunSayisi = oyunSayisi + 1, seviye = ? WHERE id = ?',
      [skor, dogruCevap, yanlisCevap, yeniSeviye, kullaniciId]
    );

    return NextResponse.json({ basarili: true });
  } catch (error) {
    console.error('Oturum sonlandırma hatası:', error);
    return NextResponse.json({ hata: 'Oturum güncellenemedi' }, { status: 500 });
  }
}
