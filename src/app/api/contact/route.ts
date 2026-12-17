import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logAudit } from '@/lib/supabaseServer';
import { cleanText, toTitleCasePerson } from '@/lib/textUtils';
import { sendInstitutionalEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.website) return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
    const nombre = toTitleCasePerson(body.nombre);
    const correo = cleanText(body.correo, 160).toLowerCase();
    const telefono = cleanText(body.telefono, 40);
    const asunto = cleanText(body.asunto || 'Orientación Institucional OCIM', 200);
    const mensaje = cleanText(body.mensaje, 4000);

    if (nombre.length < 3 || !correo.includes('@') || mensaje.length < 10) {
      return NextResponse.json({ error: 'Completa nombre, correo válido y mensaje (mínimo 10 caracteres).' }, { status: 400 });
    }
    const sb = getSupabaseAdmin();
    const { count } = await sb.from('mensajes_contacto').select('*', { count: 'exact', head: true });
    const ahora = new Date();
    const anio = ahora.toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', year: 'numeric' });
    const diaSemana = ahora.toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City', weekday: 'long' });
    const selloTiempo = ahora.toLocaleString('es-MX', {
      timeZone: 'America/Mexico_City', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const folio = `CONT-OCIM-${anio}-${String((count || 0) + 1).padStart(5, '0')}`;
    const adminEmail = process.env.OCIM_ADMIN_EMAIL || 'ocimchilpancingo@gmail.com';

    const { error } = await sb.from('mensajes_contacto').insert({
      folio, fecha_hora_completa: selloTiempo,
      dia_semana: diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1),
      remitente_nombre: nombre, remitente_correo: correo, telefono, asunto, mensaje, estatus: 'Enviado a OCIM'
    });
    if (error) throw new Error(error.message);

    await sendInstitutionalEmail({
      to: adminEmail, replyTo: correo,
      subject: `[Contacto Portal OCIM · ${folio}] ${asunto}`,
      html: `<p><strong>Folio:</strong> ${folio}<br><strong>De:</strong> ${nombre} (${correo})<br><strong>Fecha:</strong> ${selloTiempo}</p><p>${mensaje}</p>`
    });
    await logAudit(correo, 'Mensaje de contacto enviado', 'Contacto', folio, selloTiempo);
    return NextResponse.json({ ok: true, folio, selloTiempo, message: `✓ Tu mensaje fue enviado a ${adminEmail} y registrado.` });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 });
  }
}