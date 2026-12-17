import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, logAudit } from '@/lib/supabaseServer';
import { cleanText, sanitizeExternalUrl, toTitleCasePerson } from '@/lib/textUtils';
import { sendInstitutionalEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const cursoId = cleanText(data.cursoId, 60);
    const nombre = toTitleCasePerson(data.nombre);
    const dependencia = toTitleCasePerson(data.dependencia);
    const cargo = toTitleCasePerson(data.cargo);
    const numEmpleado = cleanText(data.numEmpleado, 40).toUpperCase();
    const correo = cleanText(data.correo || '', 160).toLowerCase();
    const esOcimConfirmado = cleanText(data.tipoAdscripcion || 'ayuntamiento', 40) === 'ocim';

    if (!data.aceptaPrivacidad || nombre.length < 4 || numEmpleado.length < 2 || dependencia.length < 3 || cargo.length < 3) {
      return NextResponse.json({ error: 'Completa todos los campos obligatorios y acepta el aviso de privacidad.' }, { status: 400 });
    }

    const sb = getSupabaseAdmin();
    const { data: cursoObj } = await sb.from('cursos').select('*').eq('id', cursoId).maybeSingle();
    if (!cursoObj) return NextResponse.json({ error: 'Curso no encontrado.' }, { status: 404 });

    // Validación estricta contra el padrón oficial del OCIM
    if (cursoObj.requiere_ocim) {
      if (!esOcimConfirmado) {
        return NextResponse.json({ error: 'Curso reservado exclusivamente para personal adscrito al OCIM.' }, { status: 403 });
      }
      const { data: padron } = await sb
        .from('personal_ocim')
        .select('id, nombre_completo')
        .eq('num_empleado', numEmpleado)
        .eq('activo', true)
        .maybeSingle();

      if (!padron) {
        return NextResponse.json(
          { error: `El número de empleado ${numEmpleado} no se encuentra activo en el padrón oficial del OCIM. Solicita tu alta al Administrador.` },
          { status: 403 }
        );
      }
    }

    const { count } = await sb.from('inscripciones_cursos').select('*', { count: 'exact', head: true });
    const folioRegistro = `REG-CAP-${new Date().getFullYear()}-${String((count || 0) + 1).padStart(5, '0')}`;
    const perfilTexto = esOcimConfirmado ? 'Personal Adscrito al OCIM' : 'Trabajador(a) del H. Ayuntamiento';

    const { error } = await sb.from('inscripciones_cursos').insert({
      folio_registro: folioRegistro,
      curso_id: cursoObj.id,
      curso_titulo: cursoObj.titulo,
      institucion: cursoObj.institucion,
      nombre_completo: nombre,
      dependencia,
      cargo,
      num_empleado: numEmpleado,
      correo,
      es_personal_ocim: perfilTexto,
      estatus: 'Registrado'
    });
    if (error) throw new Error(error.message);

    await sendInstitutionalEmail({
      to: process.env.OCIM_ADMIN_EMAIL || 'ocimchilpancingo@gmail.com',
      subject: `[Registro Capacitación · ${folioRegistro}] ${nombre}`,
      html: `<p><strong>Folio:</strong> ${folioRegistro}<br><strong>Servidor:</strong> ${nombre} (${numEmpleado})<br><strong>Dependencia:</strong> ${dependencia}<br><strong>Curso:</strong> ${cursoObj.titulo}</p>`
    });
    await logAudit(`${numEmpleado} (${nombre})`, 'Registro a curso', 'Capacitacion', folioRegistro, cursoObj.titulo);

    return NextResponse.json({
      ok: true,
      folioRegistro,
      courseUrl: sanitizeExternalUrl(cursoObj.url_curso),
      message: `✓ Registro confirmado con Folio ${folioRegistro}.`
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 });
  }
}