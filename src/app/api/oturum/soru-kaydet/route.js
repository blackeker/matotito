import { NextResponse } from 'next/server';
import { dbRun } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { oturumId, soru, dogruCevap, secilenCevap } = await request.json();
    const dogru = dogruCevap === secilenCevap;

    await dbRun(
      'INSERT INTO sorular (oturumId, soru, dogruCevap, secilenCevap, dogru) VALUES (?, ?, ?, ?, ?)',
      [oturumId, soru, dogruCevap, secilenCevap, dogru ? 1 : 0]
    );

    return NextResponse.json({ basarili: true, dogru });
  } catch (error) {
    console.error('Soru kaydetme hatası:', error);
    return NextResponse.json({ hata: 'Soru kaydedilemedi' }, { status: 500 });
  }
}
