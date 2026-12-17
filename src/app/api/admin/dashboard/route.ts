import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
import { requireStaff } from '@/lib/auth';
import { formatMxDate } from '@/lib/textUtils';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const s = await requireStaff();
    const sb = getSupabaseAdmin();

    const [
      filesRes,
      coursesRes,
      enrollRes,
      certsRes,
      pbrRes,
      usersRes,
      logsRes,
      reqRes,
      contactRes,
      orgRes,
      cfgRes,
      personalRes
    ] = await Promise.all([
      sb.from('archivos').select('*').order('fecha_subida', { ascending: false }).limit(80),
      sb.from('cursos').select('*').order('fecha_alta', { ascending: true }),
      sb.from('inscripciones_cursos').select('*').order('fecha_hora', { ascending: false }).limit(100),
      sb.from('constancias').select('*').order('fecha_emision', { ascending: false }).limit(60),
      sb.from('pbr_poa_mir').select('*').order('anio', { ascending: false }),
      sb.from('usuarios').select('*').order('nombre', { ascending: true }),
      sb.from('bitacora').select('*').order('fecha', { ascending: false }).limit(40),
      sb.from('solicitudes_ocim').select('*').order('fecha_recepcion', { ascending: false }).limit(100),
      sb.from('mensajes_contacto').select('*').order('created_at', { ascending: false }).limit(100),
      sb.from('organigrama').select('*').order('nivel', { ascending: true }).order('orden', { ascending: true }),
      sb.from('configuracion_portal').select('clave, valor'),
      sb.from('personal_ocim').select('*').order('nombre_completo', { ascending: true })
    ]);

    const cfgMap: Record<string, string> = {};
    (cfgRes.data || []).forEach((r) => (cfgMap[r.clave] = r.valor));

    return NextResponse.json({
      ok: true, user: s, isAdmin: true,
      files: (filesRes.data || []).map((r) => ({ id: r.id, module: r.modulo, category: r.categoria, title: r.titulo, description: r.descripcion, year: r.anio, fileName: r.nombre_archivo, url: r.url, date: formatMxDate(r.fecha_subida) })),
      courses: (coursesRes.data || []).map((r) => ({ id: r.id, title: r.titulo, description: r.descripcion, provider: r.institucion, mode: r.modalidad, hours: r.duracion_horas, audience: r.publico, category: r.categoria, url: r.url_curso, requiereOcim: Boolean(r.requiere_ocim), status: r.estado })),
      enrollments: (enrollRes.data || []).map((r) => ({ folio: r.folio_registro, fecha: formatMxDate(r.fecha_hora), curso: r.curso_titulo, nombre: r.nombre_completo, dependencia: r.dependencia, cargo: r.cargo, numEmpleado: r.num_empleado, tipo: r.es_personal_ocim })),
      certs: (certsRes.data || []).map((r) => ({ id: r.id, curso: r.curso_id, cursante: r.usuario_id, folio: r.folio, fecha: formatMxDate(r.fecha_emision), url: `/constancia/${encodeURIComponent(r.folio)}` })),
      pbr: (pbrRes.data || []).map((r) => ({ id: r.id, anio: r.anio, programa: r.programa, componente: r.componente, indicador: r.indicador, unidad: r.unidad, meta: r.meta_programada, avance: r.avance_alcanzado, pct: r.pct_avance, estatus: r.estatus })),
      requests: (reqRes.data || []).map((r) => ({ folio: r.folio, fecha: formatMxDate(r.fecha_recepcion), tipo: r.tipo, fechaHechos: r.fecha_hechos, area: r.area, lugar: r.lugar, descripcion: r.descripcion, evidencia: r.evidencia, estatus: r.estatus, responsable: r.responsable, notasInternas: r.notas_internas })),
      contacts: (contactRes.data || []).map((r) => ({ folio: r.folio, fecha: r.fecha_hora_completa, nombre: r.remitente_nombre, correo: r.remitente_correo, telefono: r.telefono, asunto: r.asunto, mensaje: r.mensaje, estatus: r.estatus })),
      orgNodes: (orgRes.data || []).map((r) => ({ id: r.id, nivel: r.nivel, orden: r.orden, area: r.area, puesto: r.puesto, titular: r.titular, funciones: r.funciones, color: r.color_fondo, textColor: r.color_texto })),
      personalOcim: (personalRes.data || []).map((r) => ({ id: r.id, numEmpleado: r.num_empleado, nombre: r.nombre_completo, puesto: r.puesto || '', correo: r.correo || '', activo: Boolean(r.activo) })),
      branding: { bgPalacioUrl: cfgMap.OCIM_BG_PALACIO_URL || '', logoAytoUrl: cfgMap.OCIM_LOGO_AYTO_URL || '', logoOcimUrl: cfgMap.OCIM_LOGO_OCIM_URL || '' },
      certConfig: {
        firmante1Nombre: cfgMap.OCIM_FIRM1_NOMBRE || 'Lic. Juan Manuel Olea Salmerón',
        firmante1Cargo: cfgMap.OCIM_FIRM1_CARGO || 'Titular del Órgano de Control Interno Municipal',
        firma1Url: cfgMap.OCIM_FIRMA1_URL || '',
        firmante2Nombre: cfgMap.OCIM_FIRM2_NOMBRE || 'Titular de la Unidad de Modernización Administrativa y Capacitación',
        firmante2Cargo: cfgMap.OCIM_FIRM2_CARGO || 'Órgano de Control Interno Municipal · Chilpancingo',
        firma2Url: cfgMap.OCIM_FIRMA2_URL || ''
      },
      users: (usersRes.data || []).map((r) => ({ id: r.id, nombre: r.nombre, correo: r.correo, rol: r.rol, area: r.area, activo: r.activo })),
      logs: (logsRes.data || []).map((r) => ({ fecha: formatMxDate(r.fecha), usuario: r.usuario, accion: r.accion, modulo: r.modulo, detalle: r.detalle }))
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'No autorizado' }, { status: 401 });
  }
}