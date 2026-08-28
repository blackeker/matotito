import { NextResponse } from 'next/server';
import { saveSoru } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { oturumId, soru, dogruCevap, secilenCevap } = await request.json();

    await saveSoru(oturumId, soru, dogruCevap, secilenCevap);

    return NextResponse.json({ basarili: true, dogru: dogruCevap === secilenCevap });
  } catch (error) {
    console.error('Soru kaydetme hatası:', error);
    return NextResponse.json({ hata: 'Soru kaydedilemedi' }, { status: 500 });
  }
}
