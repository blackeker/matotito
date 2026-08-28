import { NextResponse } from 'next/server';
import { dbGet } from '../../../../lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const row = await dbGet('SELECT * FROM kullanicilar WHERE id = ?', [id]);

    if (!row) {
      return NextResponse.json({ hata: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(row);
  } catch (error) {
    console.error('Kullanıcı API hatası:', error);
    return NextResponse.json({ hata: 'Sunucu hatası' }, { status: 500 });
  }
}
