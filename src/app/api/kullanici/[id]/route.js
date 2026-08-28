import { NextResponse } from 'next/server';
import { getKullaniciById } from '../../../../lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const user = await getKullaniciById(id);

    if (!user) {
      return NextResponse.json({ hata: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Kullanıcı API hatası:', error);
    return NextResponse.json({ hata: 'Sunucu hatası' }, { status: 500 });
  }
}
