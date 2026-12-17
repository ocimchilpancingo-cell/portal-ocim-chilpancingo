import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logAudit } from '@/lib/supabaseServer';
import { sendInstitutionalEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').toLowerCase().trim();
    const adminUnico = (process.env.OCIM_ADMIN_EMAIL || 'ocimchilpancingo@gmail.com').toLowerCase();
    if (email !== adminUnico) {
      return NextResponse.json({ error: 'Acceso exclusivo para el Administrador titular del OCIM.' }, { status: 403 });
    }
    const sb = getSupabaseAdmin();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    await sb.from('otp_codes').upsert({ correo: email, code, channel: 'correo', expires_at: expiresAt });

    await sendInstitutionalEmail({
      to: email,
      subject: `Código Provisional de Acceso [${code}] | Portal Institucional OCIM`,
      html: `<div style="font-family:Segoe UI,Arial,sans-serif;border:2px solid #6E1437;border-radius:12px;padding:20px;max-width:480px">
        <h2 style="color:#6E1437;margin-top:0">Portal Institucional OCIM · Chilpancingo</h2>
        <p>Tu código provisional de acceso exclusivo al Panel Administrativo es:</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:6px;color:#1A4B7C;background:#F9F1DF;padding:12px;text-align:center;border-radius:8px">${code}</div>
        <p style="font-size:12px;color:#555;margin-top:14px">Vigencia: 10 minutos.</p>
      </div>`
    });
    await logAudit(email, 'Enviar código provisional OTP', 'Admin', 'CORREO', email);
    return NextResponse.json({ ok: true, message: `✓ Código provisional de 6 dígitos enviado a ${email}.` });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 });
  }
}