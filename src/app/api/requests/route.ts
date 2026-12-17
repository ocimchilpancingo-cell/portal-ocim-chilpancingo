import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin, logAudit } from '@/lib/supabaseServer';
import { cleanText, formatMxDate } from '@/lib/textUtils';
import { hashSecret, safeEqual } from '@/lib/auth';
import { sendInstitutionalEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sb = getSupabaseAdmin();
    if ((body.action || 'submit') === 'lookup') {
      const folio = cleanText(body.folio, 40).toUpperCase();
      const key = cleanText(body.key, 40).toUpperCase();
      const { data } = await sb.from('solicitudes_ocim').select('*').eq('folio', folio).maybeSingle();
      if (!data || !safeEqual(data.hash_clave, hashSecret(key))) return NextResponse.json({ ok: false });
      return NextResponse.json({ ok: true, folio: data.folio, received: formatMxDate(data.fecha_recepcion), type: data.tipo, status: data.estatus, updated: formatMxDate(data.ultima_actualizacion) });
    }
    if (body.website) return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
    const tipo = cleanText(body.type, 120);
    const narrative = cleanText(body.narrative, 5000);
    if (!tipo || !body.confirmed || narrative.length < 30) {
      return NextResponse.json({ error: 'Verifica el tipo, la confirmación y una narración de al menos 30 caracteres.' }, { status: 400 });
    }
    const { count } = await sb.from('solicitudes_ocim').select('*', { count: 'exact', head: true });
    const folio = `OCIM-${new Date().getFullYear()}-${String((count || 0) + 1).padStart(6, '0')}`;
    const trackingKey = crypto.randomBytes(6).toString('hex').toUpperCase();
    const { error } = await sb.from('solicitudes_ocim').insert({
      folio, tipo, fecha_hechos: cleanText(body.eventDate, 30), area: cleanText(body.area, 150),
      lugar: cleanText(body.place, 200), descripcion: narrative, evidencia: cleanText(body.evidence, 1500),
      hash_clave: hashSecret(trackingKey), estatus: 'Recibida', responsable: 'OCIM'
    });
    if (error) throw new Error(error.message);

    await sendInstitutionalEmail({
      to: process.env.OCIM_ADMIN_EMAIL || 'ocimchilpancingo@gmail.com',
      subject: `[Nueva Denuncia OCIM · ${folio}] ${tipo}`,
      html: `<p>Nueva comunicación registrada con folio <strong>${folio}</strong>. Consúltala en tu Panel Administrativo.</p>`
    });
    await logAudit('Anónimo', 'Registro de solicitud / denuncia', 'Denuncias', folio, tipo);
    return NextResponse.json({ ok: true, folio, trackingKey, message: 'Comunicación registrada oficialmente ante el OCIM.' });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 });
  }
}