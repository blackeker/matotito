import { NextResponse } from 'next/server';
import { dbGet } from '../../../../lib/db';

export async function GET(request, { params }) {
  try {
    const { kullaniciId } = params;

    const row = await dbGet('SELECT * FROM kullanicilar WHERE id = ?', [kullaniciId]);

    if (!row) {
      return NextResponse.json({ hata: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    const dogru = row.dogruCevap;
    const yanlis = row.yanlisCevap;
    const toplam = dogru + yanlis;
    const basariOrani = toplam > 0 ? ((dogru / toplam) * 100).toFixed(1) : 0;

    return NextResponse.json({
      ...row,
      basariOrani,
      toplam
    });
  } catch (error) {
    console.error('İstatistik API hatası:', error);
    return NextResponse.json({ hata: 'Sunucu hatası' }, { status: 500 });
  }
}
