import { NextResponse } from 'next/server';
import { dbAll } from '../../../lib/db';

export async function GET() {
  try {
    const rows = await dbAll(
      'SELECT id, ad, avatar, skor, seviye, dogruCevap, yanlisCevap, oyunSayisi FROM kullanicilar ORDER BY skor DESC LIMIT 50'
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Liderlik tablosu hatası:', error);
    return NextResponse.json({ hata: 'Liderlik tablosu yüklenemedi' }, { status: 500 });
  }
}
