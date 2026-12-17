import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseServer';
import { formatMxDate } from '@/lib/textUtils';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  try {
    const sb = getSupabaseAdmin();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'branding';
    if (type === 'branding') {
      const { data } = await sb.from('configuracion_portal').select('clave, valor');
      const map: Record<string, string> = {};
      (data || []).forEach((r) => (map[r.clave] = r.valor));
      return NextResponse.json({ bgPalacioUrl: map.OCIM_BG_PALACIO_URL || '', logoAytoUrl: map.OCIM_LOGO_AYTO_URL || '', logoOcimUrl: map.OCIM_LOGO_OCIM_URL || '', titularOcim: map.OCIM_FIRM1_NOMBRE || 'Lic. Juan Manuel Olea Salmerón' });
    }
    if (type === 'module') {
      const mod = (searchParams.get('view') || 'normatividad').toLowerCase();
      const [filesRes, coursesRes, pbrRes] = await Promise.all([
        sb.from('archivos').select('*').eq('estado', 'Publicado').order('fecha_subida', { ascending: false }),
        sb.from('cursos').select('*').eq('estado', 'Publicado').order('fecha_alta', { ascending: true }),
        mod === 'umed' || mod === 'evaluacion' ? sb.from('pbr_poa_mir').select('*').order('anio', { ascending: false }) : Promise.resolve({ data: [] })
      ]);
      const allFiles = (filesRes.data || []).map((r) => ({ id: r.id, module: r.modulo, category: r.categoria, title: r.titulo, description: r.descripcion, year: r.anio, fileName: r.nombre_archivo, url: r.url || '', date: r.fecha_subida ? formatMxDate(r.fecha_subida) : '' }));
      const files = allFiles.filter((item) => mod === 'todos' || item.module === mod || (mod === 'normatividad' && (item.module === 'general' || item.module === 'normatividad')) || (mod === 'evaluacion' && (item.module === 'evaluacion' || item.module === 'umed')));
      const courses = (coursesRes.data || []).map((r) => ({ id: r.id, title: r.titulo, description: r.descripcion, provider: r.institucion, mode: r.modalidad, hours: r.duracion_horas, audience: r.publico, category: r.categoria, url: r.url_curso, requiereOcim: Boolean(r.requiere_ocim) }));
      const pbr = (pbrRes.data || []).map((r) => ({ id: r.id, anio: r.anio, programa: r.programa, componente: r.componente, indicador: r.indicador, unidad: r.unidad, metaProgramada: r.meta_programada, avanceAlcanzado: r.avance_alcanzado, pctAvance: r.pct_avance, estatus: r.estatus }));
      return NextResponse.json({ files, allFiles, courses, pbr });
    }
    if (type === 'organigrama') {
      const { data } = await sb.from('organigrama').select('*').eq('activo', true).order('nivel', { ascending: true }).order('orden', { ascending: true });
      return NextResponse.json((data || []).map((r) => ({ id: r.id, nivel: r.nivel, orden: r.orden, area: r.area, puesto: r.puesto, titular: r.titular, funciones: r.funciones, color: r.color_fondo || '#6E1437', textColor: r.color_texto || '#FFFFFF' })));
    }
    if (type === 'validate-cert') {
      const folio = (searchParams.get('folio') || '').toUpperCase().trim();
      const { data } = await sb.from('constancias').select('*').eq('folio', folio).maybeSingle();
      if (!data) return NextResponse.json({ valid: false, message: 'Folio no encontrado en la base oficial del OCIM.' });
      return NextResponse.json({ valid: true, folio: data.folio, curso: data.curso_id, usuario: data.usuario_id, fechaEmision: formatMxDate(data.fecha_emision) });
    }
    if (type === 'cert-render') {
      const folio = (searchParams.get('folio') || '').toUpperCase().trim();
      const [certRes, cfgRes] = await Promise.all([sb.from('constancias').select('*').eq('folio', folio).maybeSingle(), sb.from('configuracion_portal').select('clave, valor')]);
      if (!certRes.data) return NextResponse.json({ ok: false, message: `No se encontró la constancia con folio ${folio}` });
      const map: Record<string, string> = {};
      (cfgRes.data || []).forEach((r) => (map[r.clave] = r.valor));
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
      const c = certRes.data;
      return NextResponse.json({ ok: true, cert: { folio: c.folio, cursante: c.usuario_id, curso: c.curso_id, horas: c.horas, fechaTexto: c.fecha_texto, firmante1Nombre: c.firmante1_nombre || map.OCIM_FIRM1_NOMBRE, firmante1Cargo: c.firmante1_cargo || map.OCIM_FIRM1_CARGO, firmante2Nombre: c.firmante2_nombre || map.OCIM_FIRM2_NOMBRE, firmante2Cargo: c.firmante2_cargo || map.OCIM_FIRM2_CARGO }, branding: { logoAytoUrl: map.OCIM_LOGO_AYTO_URL || '', logoOcimUrl: map.OCIM_LOGO_OCIM_URL || '' }, firma1Url: map.OCIM_FIRMA1_URL || '', firma2Url: map.OCIM_FIRMA2_URL || '', validationUrl: `${siteUrl}/modulo/validar?folio=${encodeURIComponent(c.folio)}` });
    }
    return NextResponse.json({ error: 'Parámetro inválido' }, { status: 400 });
  } catch (err: unknown) { return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 }); }
}