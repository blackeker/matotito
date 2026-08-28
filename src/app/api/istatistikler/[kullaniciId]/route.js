import { NextResponse } from 'next/server';
import { getKullaniciById } from '../../../../lib/db';

export async function GET(request, { params }) {
  try {
    const { kullaniciId } = params;

    const user = await getKullaniciById(kullaniciId);

    if (!user) {
      return NextResponse.json({ hata: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    const dogru = user.dogruCevap || 0;
    const yanlis = user.yanlisCevap || 0;
    const toplam = dogru + yanlis;
    const basariOrani = toplam > 0 ? ((dogru / toplam) * 100).toFixed(1) : 0;

    return NextResponse.json({
      ...user,
      basariOrani,
      toplam
    });
  } catch (error) {
    console.error('İstatistik API hatası:', error);
    return NextResponse.json({ hata: 'Sunucu hatası' }, { status: 500 });
  }
}
