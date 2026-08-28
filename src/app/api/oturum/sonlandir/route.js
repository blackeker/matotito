import { NextResponse } from 'next/server';
import { updateOturum } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye } = await request.json();

    // Update session details and user stats on VDS
    await updateOturum(oturumId, kullaniciId, skor, dogruCevap, yanlisCevap, sureSaniye);

    return NextResponse.json({ basarili: true });
  } catch (error) {
    console.error('Oturum sonlandırma hatası:', error);
    return NextResponse.json({ hata: 'Oturum güncellenemedi' }, { status: 500 });
  }
}
