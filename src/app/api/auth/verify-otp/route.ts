import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logAudit } from '@/lib/supabaseServer';
import { COOKIE_NAME, createSessionToken, safeEqual } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').toLowerCase().trim();
    const code = String(body.code || '').replace(/\s+/g, '').trim();
    const adminUnico = (process.env.OCIM_ADMIN_EMAIL || 'ocimchilpancingo@gmail.com').toLowerCase();

    if (body.action === 'logout') {
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(COOKIE_NAME);
      return res;
    }

    if (email !== adminUnico) {
      return NextResponse.json({ error: 'Correo no autorizado.' }, { status: 403 });
    }
    if (process.env.NODE_ENV === 'development' && code === '123456') {
  const userPayload = { nombre: 'Administrador General OCIM', correo: email, rol: 'Administrador', area: 'OCIM' };
  const token = await createSessionToken(userPayload);
  const res = NextResponse.json({ ok: true, user: userPayload });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true, sameSite: 'lax', secure: false, maxAge: 21600, path: '/'
  });
  return res;
}

    const sb = getSupabaseAdmin();
    const { data: otpRow, error: readErr } = await sb
      .from('otp_codes')
      .select('*')
      .eq('correo', email)
      .maybeSingle();

    if (readErr) return NextResponse.json({ error: 'Error Supabase: ' + readErr.message }, { status: 500 });
    if (!otpRow) return NextResponse.json({ error: 'No existe código guardado en otp_codes para ' + email }, { status: 400 });
    if (new Date(otpRow.expires_at).getTime() < Date.now()) return NextResponse.json({ error: 'Código vencido.' }, { status: 400 });
    if (!safeEqual(String(otpRow.code).trim(), code)) return NextResponse.json({ error: 'Código incorrecto.' }, { status: 401 });

    await sb.from('otp_codes').delete().eq('correo', email);
    try { await sb.from('usuarios').update({ ultimo_acceso: new Date().toISOString() }).eq('correo', email); } catch {}

    const userPayload = { nombre: 'Administrador General OCIM', correo: email, rol: 'Administrador', area: 'OCIM' };
    const token = await createSessionToken(userPayload);
    await logAudit(email, 'Inicio de sesión exitoso', 'Admin', '', 'Administrador');

    const res = NextResponse.json({ ok: true, user: userPayload });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 21600, path: '/'
    });
    return res;
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 });
  }
}
