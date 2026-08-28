import { NextResponse } from 'next/server';
import { createOturum } from '../../../../lib/db';

export async function POST(request) {
  try {
    const { kullaniciId, mod } = await request.json();

    const oturumId = await createOturum(kullaniciId, mod);

    return NextResponse.json({ oturumId });
  } catch (error) {
    console.error('Oturum başlatma hatası:', error);
    return NextResponse.json({ hata: 'Oturum oluşturulamadı' }, { status: 500 });
  }
}
