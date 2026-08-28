import { NextResponse } from 'next/server';
import { dbRun } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { kullaniciId, mod } = await request.json();

    const result = await dbRun(
      'INSERT INTO oturumlar (kullaniciId, mod, skor, dogruCevap, yanlisCevap, sureSaniye) VALUES (?, ?, 0, 0, 0, 0)',
      [kullaniciId, mod]
    );

    return NextResponse.json({ oturumId: result.lastID });
  } catch (error) {
    console.error('Oturum başlatma hatası:', error);
    return NextResponse.json({ hata: 'Oturum oluşturulamadı' }, { status: 500 });
  }
}
