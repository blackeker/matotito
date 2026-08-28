import { NextResponse } from 'next/server';
import { getLiderlik } from '../../../lib/db';

export async function GET() {
  try {
    const rows = await getLiderlik();
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Liderlik tablosu hatası:', error);
    return NextResponse.json({ hata: 'Liderlik tablosu yüklenemedi' }, { status: 500 });
  }
}
