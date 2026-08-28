import { NextResponse } from 'next/server';
import { getKullaniciById, saveKullanici, updateOturum } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye } = await request.json();

    // 1. Update the session details
    await updateOturum(oturumId, skor, dogruCevap, yanlisCevap, sureSaniye);

    // 2. Fetch current user
    const user = await getKullaniciById(kullaniciId);

    if (!user) {
      return NextResponse.json({ hata: 'Kullanıcı bulunamadı, istatistikler güncellenemedi' }, { status: 404 });
    }

    // 3. Calculate new level (1 level per 500 score)
    const yeniSkor = (user.skor || 0) + skor;
    const yeniSeviye = Math.floor(yeniSkor / 500) + 1;

    // 4. Update user statistics
    user.skor = yeniSkor;
    user.dogruCevap = (user.dogruCevap || 0) + dogruCevap;
    user.yanlisCevap = (user.yanlisCevap || 0) + yanlisCevap;
    user.oyunSayisi = (user.oyunSayisi || 0) + 1;
    user.seviye = yeniSeviye;

    await saveKullanici(user);

    return NextResponse.json({ basarili: true });
  } catch (error) {
    console.error('Oturum sonlandırma hatası:', error);
    return NextResponse.json({ hata: 'Oturum güncellenemedi' }, { status: 500 });
  }
}
