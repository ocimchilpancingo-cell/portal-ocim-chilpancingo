import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin, logAudit } from '@/lib/supabaseServer';
import { hashSecret, requireAdmin, requireStaff } from '@/lib/auth';
import { cleanText, sanitizeExternalUrl, toTitleCasePerson } from '@/lib/textUtils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;
    const sb = getSupabaseAdmin();

    if (action === 'updateRequest') {
      const s = await requireStaff();
      const folio = cleanText(payload.folio, 40).toUpperCase();
      const estatus = cleanText(payload.estatus, 60);
      const responsable = cleanText(payload.responsable, 120) || s.nombre;
      const notasInternas = cleanText(payload.notasInternas, 2000);
      const esCierre = estatus === 'Concluida' || estatus === 'Archivada';
      const { error } = await sb.from('solicitudes_ocim').update({
        estatus, responsable, notas_internas: notasInternas,
        fecha_cierre: esCierre ? new Date().toISOString() : null,
        ultima_actualizacion: new Date().toISOString()
      }).eq('folio', folio);
      if (error) throw new Error(error.message);
      await logAudit(s.correo, 'Actualizar seguimiento solicitud', 'Denuncias', folio, estatus);
      return NextResponse.json({ ok: true, message: `✓ Folio ${folio} actualizado a "${estatus}".` });
    }

    if (action === 'updateContact') {
      const s = await requireStaff();
      const folio = cleanText(payload.folio, 40).toUpperCase();
      await sb.from('mensajes_contacto').update({ estatus: payload.estatus }).eq('folio', folio);
      await logAudit(s.correo, 'Actualizar contacto', 'Contacto', folio, payload.estatus);
      return NextResponse.json({ ok: true, message: `✓ Mensaje ${folio} marcado como "${payload.estatus}".` });
    }

    if (action === 'saveCourse') {
      const s = await requireStaff();
      const id = payload.id || `CUR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const record = {
        id, titulo: cleanText(payload.title, 220), descripcion: cleanText(payload.description, 1500),
        institucion: cleanText(payload.provider, 180), modalidad: cleanText(payload.mode, 80),
        duracion_horas: Number(payload.hours) || 20, publico: cleanText(payload.audience, 180),
        categoria: cleanText(payload.category, 100), url_curso: sanitizeExternalUrl(payload.url),
        requiere_ocim: Boolean(payload.requiereOcim), estado: payload.published ? 'Publicado' : 'Borrador', alta_por: s.correo
      };
      const { error } = await sb.from('cursos').upsert(record);
      if (error) throw new Error(error.message);
      await logAudit(s.correo, 'Guardar curso', 'Capacitacion', id, record.titulo);
      return NextResponse.json({ ok: true, message: '✓ Curso guardado y sincronizado en el portal.' });
    }

    if (action === 'deleteCourse') {
      const s = await requireStaff();
      await sb.from('cursos').delete().eq('id', payload.id);
      return NextResponse.json({ ok: true, message: 'Curso eliminado.' });
    }

    if (action === 'saveDocument') {
      const s = await requireStaff();
      let finalUrl = sanitizeExternalUrl(payload.externalUrl || '');
      let fileName = cleanText(payload.fileName || 'Ficha_Oficial_OCIM.pdf', 160);
      if (payload.base64DataUrl && String(payload.base64DataUrl).includes('base64,')) {
        const parts = String(payload.base64DataUrl).split(',');
        const mime = (parts[0].match(/data:(.*?);base64/) || [])[1] || 'application/pdf';
        const buffer = Buffer.from(parts[1], 'base64');
        const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const storagePath = `documentos/${safeName}`;
        const { error: upErr } = await sb.storage.from('ocim-assets').upload(storagePath, buffer, { contentType: mime, upsert: true });
        if (upErr) throw new Error(upErr.message);
        const { data: pub } = sb.storage.from('ocim-assets').getPublicUrl(storagePath);
        finalUrl = pub.publicUrl;
      }
      const id = payload.editId || `DOC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const record: Record<string, unknown> = {
        id, modulo: cleanText(payload.module, 60), categoria: cleanText(payload.category || 'Normatividad OCIM', 100),
        titulo: cleanText(payload.title, 220) || fileName, descripcion: cleanText(payload.description, 1500),
        anio: Number(payload.year) || 2026, nombre_archivo: fileName, subido_por: s.correo, estado: 'Publicado'
      };
      if (finalUrl) record.url = finalUrl;
      const { error } = await sb.from('archivos').upsert(record);
      if (error) throw new Error(error.message);
      return NextResponse.json({ ok: true, message: `✓ Documento "${record.titulo}" publicado.` });
    }

    if (action === 'deleteDocument') {
      const s = await requireStaff();
      await sb.from('archivos').delete().eq('id', payload.id);
      return NextResponse.json({ ok: true, message: 'Documento eliminado.' });
    }

    if (action === 'issueCertificate') {
      const s = await requireStaff();
      const cursante = toTitleCasePerson(payload.cursante);
      const curso = cleanText(payload.curso, 260);
      if (cursante.length < 4 || curso.length < 4) return NextResponse.json({ error: 'Captura el nombre completo y el curso.' }, { status: 400 });
      const anio = new Date().getFullYear();
      const folio = `OCIM-CAP-${anio}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const id = crypto.randomUUID();
      const { error } = await sb.from('constancias').insert({
        id, curso_id: curso, usuario_id: cursante, folio,
        tipo: `${Number(payload.horas) || 0} hrs · ${payload.fechaTexto}`,
        url_pdf: `/constancia/${encodeURIComponent(folio)}`,
        hash_validacion: hashSecret(folio), emitida_por: s.correo,
        horas: Number(payload.horas) || 0, fecha_texto: cleanText(payload.fechaTexto, 160),
        firmante1_nombre: cleanText(payload.firmante1Nombre, 160), firmante1_cargo: cleanText(payload.firmante1Cargo, 180),
        firmante2_nombre: cleanText(payload.firmante2Nombre, 160), firmante2_cargo: cleanText(payload.firmante2Cargo, 180)
      });
      if (error) throw new Error(error.message);
      return NextResponse.json({ ok: true, folio, printUrl: `/constancia/${encodeURIComponent(folio)}` });
    }

    if (action === 'saveOrgNode') {
      const s = await requireStaff();
      const id = payload.id || `ORG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      await sb.from('organigrama').upsert({
        id, nivel: Number(payload.nivel) || 2, orden: Number(payload.orden) || 1,
        area: cleanText(payload.area, 100), puesto: cleanText(payload.puesto, 180),
        titular: cleanText(payload.titular, 160) || 'Por designar', funciones: cleanText(payload.funciones, 600), activo: true
      });
      return NextResponse.json({ ok: true, message: '✓ Puesto guardado.' });
    }

    if (action === 'deleteOrgNode') {
      const s = await requireStaff();
      await sb.from('organigrama').delete().eq('id', payload.id);
      return NextResponse.json({ ok: true, message: 'Puesto eliminado.' });
    }

    if (action === 'savePbr') {
      const s = await requireStaff();
      const meta = Number(payload.metaProgramada) || 0;
      const avance = Number(payload.avanceAlcanzado) || 0;
      const pct = meta > 0 ? Math.round((avance / meta) * 1000) / 10 : 0;
      const id = payload.id || `PBR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await sb.from('pbr_poa_mir').upsert({
        id, anio: Number(payload.anio) || 2026, programa: cleanText(payload.programa, 200),
        componente: cleanText(payload.componente, 200), indicador: cleanText(payload.indicador, 250),
        unidad: cleanText(payload.unidad, 80), meta_programada: meta, avance_alcanzado: avance,
        pct_avance: pct, estatus: cleanText(payload.estatus, 60) || 'En proceso', fecha_actualizacion: new Date().toISOString()
      });
      return NextResponse.json({ ok: true, message: `✓ Indicador UMED guardado (${pct}% avance).` });
    }

    if (action === 'uploadBranding') {
      const s = await requireAdmin();
      const map: Record<string, string> = {
        palacio: 'OCIM_BG_PALACIO_URL', ayto: 'OCIM_LOGO_AYTO_URL', ocim: 'OCIM_LOGO_OCIM_URL',
        firma1: 'OCIM_FIRMA1_URL', firma2: 'OCIM_FIRMA2_URL'
      };
      const clave = map[payload.assetType];
      if (!clave || !payload.base64DataUrl?.startsWith('data:image/')) return NextResponse.json({ error: 'Imagen no válida.' }, { status: 400 });
      const parts = String(payload.base64DataUrl).split(',');
      const mime = (parts[0].match(/data:(.*?);base64/) || [])[1] || 'image/png';
      const buffer = Buffer.from(parts[1], 'base64');
      const ext = mime.includes('jpeg') ? 'jpg' : 'png';
      const storagePath = `branding/${payload.assetType}_${Date.now()}.${ext}`;
      const { error: upErr } = await sb.storage.from('ocim-assets').upload(storagePath, buffer, { contentType: mime, upsert: true });
      if (upErr) throw new Error(upErr.message);
      const { data: pub } = sb.storage.from('ocim-assets').getPublicUrl(storagePath);
      await sb.from('configuracion_portal').upsert({ clave, valor: pub.publicUrl });
      return NextResponse.json({ ok: true, url: pub.publicUrl, message: '✓ Imagen guardada y aplicada.' });
    }

    if (action === 'savePersonalOcim') {
      const s = await requireAdmin();
      const numEmpleado = cleanText(payload.numEmpleado, 40).toUpperCase();
      const nombre = toTitleCasePerson(payload.nombre);
      if (numEmpleado.length < 2 || nombre.length < 4) {
        return NextResponse.json({ error: 'Captura el número de empleado y el nombre completo.' }, { status: 400 });
      }
      const record = {
        num_empleado: numEmpleado,
        nombre_completo: nombre,
        puesto: cleanText(payload.puesto, 160),
        correo: cleanText(payload.correo || '', 160).toLowerCase(),
        activo: payload.activo !== false
      };
      const { error } = await sb.from('personal_ocim').upsert(record, { onConflict: 'num_empleado' });
      if (error) throw new Error(error.message);
      await logAudit(s.correo, 'Guardar personal OCIM', 'Capacitacion', numEmpleado, nombre);
      return NextResponse.json({ ok: true, message: `✓ ${nombre} (${numEmpleado}) actualizado en el padrón OCIM.` });
    }

    if (action === 'deletePersonalOcim') {
      const s = await requireAdmin();
      await sb.from('personal_ocim').delete().eq('id', payload.id);
      await logAudit(s.correo, 'Eliminar personal OCIM', 'Capacitacion', String(payload.id), 'Baja del padrón');
      return NextResponse.json({ ok: true, message: 'Integrante eliminado del padrón OCIM.' });
    }

    return NextResponse.json({ error: 'Acción no reconocida.' }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 });
  }
}