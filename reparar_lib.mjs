import fs from 'fs';
import path from 'path';

const files = {
  'tsconfig.json': `{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}`,
  import dns from 'node:dns';
  dns.setDefaultResultOrder('ipv4first');
  
  'src/lib/supabaseServer.ts': `import { createClient } from '@supabase/supabase-js';

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Faltan variables de entorno de Supabase en .env.local');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function logAudit(usuario: string, accion: string, modulo: string, registroId = '', detalle = '') {
  try {
    const sb = getSupabaseAdmin();
    await sb.from('bitacora').insert({ usuario, accion, modulo, registro_id: registroId, detalle });
  } catch {}
}`,

  'src/lib/auth.ts': `import crypto from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export interface StaffSession { nombre: string; correo: string; rol: string; area: string; }
export const COOKIE_NAME = 'ocim_admin_session';

function getSecretKey() {
  return new TextEncoder().encode(process.env.JWT_SECRET || 'OCIM_CHILPANCINGO_FALLBACK_SECRET_2026');
}
export function hashSecret(val: string): string {
  const pepper = process.env.OCIM_PEPPER || 'OCIM_2024_2027';
  return crypto.createHash('sha256').update(\`\${pepper}:\${val}\`).digest('hex');
}
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
export async function createSessionToken(user: StaffSession): Promise<string> {
  return await new SignJWT({ ...user }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('6h').sign(getSecretKey());
}
export async function getStaffSession(): Promise<StaffSession | null> {
  try {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, getSecretKey());
    const correo = String(payload.correo || '').toLowerCase();
    const adminUnico = (process.env.OCIM_ADMIN_EMAIL || 'ocimchilpancingo@gmail.com').toLowerCase();
    if (correo !== adminUnico) return null;
    return { nombre: String(payload.nombre || 'Administrador OCIM'), correo, rol: 'Administrador', area: 'OCIM' };
  } catch { return null; }
}
export async function requireStaff(): Promise<StaffSession> {
  const s = await getStaffSession();
  if (!s) throw new Error('Sesión expirada o no autorizada.');
  return s;
}
export async function requireAdmin(): Promise<StaffSession> { return await requireStaff(); }`,

  'src/lib/textUtils.ts': `const PARTICULAS = ['de', 'del', 'la', 'las', 'los', 'y', 'e', 'san', 'santa'];
export const DICCIONARIO_ACENTOS_ES: Record<string, string> = {
  jose: 'José', maria: 'María', jesus: 'Jesús', angel: 'Ángel', angeles: 'Ángeles',
  andres: 'Andrés', raul: 'Raúl', oscar: 'Óscar', hector: 'Héctor', victor: 'Víctor',
  cesar: 'César', ruben: 'Rubén', adrian: 'Adrián', fabian: 'Fabián', martin: 'Martín',
  ramon: 'Ramón', simon: 'Simón', joaquin: 'Joaquín', efrain: 'Efraín', moises: 'Moisés',
  lopez: 'López', perez: 'Pérez', hernandez: 'Hernández', martinez: 'Martínez',
  gonzalez: 'González', rodriguez: 'Rodríguez', sanchez: 'Sánchez', ramirez: 'Ramírez',
  garcia: 'García', organo: 'Órgano', tesoreria: 'Tesorería', auditoria: 'Auditoría',
  administracion: 'Administración', direccion: 'Dirección', publica: 'Pública',
  planeacion: 'Planeación', evaluacion: 'Evaluación', capacitacion: 'Capacitación',
  investigacion: 'Investigación', substanciacion: 'Substanciación', resolucion: 'Resolución'
};
export function cleanText(v: unknown, maxLen = 500): string {
  const s = String(v == null ? '' : v).replace(/[\\u0000-\\u001F\\u007F]/g, ' ').trim();
  return maxLen ? s.slice(0, maxLen) : s;
}
export function toTitleCasePerson(str: unknown): string {
  const cleanStr = cleanText(str, 220).replace(/\\s+/g, ' ');
  if (!cleanStr) return '';
  return cleanStr.split(' ').map((word, idx) => {
    if (word.length >= 2 && word === word.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(word)) return word;
    const lower = word.toLowerCase();
    if (idx > 0 && PARTICULAS.includes(lower)) return lower;
    if (DICCIONARIO_ACENTOS_ES[lower]) return DICCIONARIO_ACENTOS_ES[lower];
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(' ');
}
export function formatMxDate(d: string | Date): string {
  return new Date(d).toLocaleString('es-MX', { timeZone: 'America/Mexico_City', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
export function sanitizeExternalUrl(rawUrl: string): string {
  const u = cleanText(rawUrl, 1000);
  if (!u) return '';
  if (/^https?:\\/\\//i.test(u)) return u;
  return 'https://' + u.replace(/^\\/+/, '');
}`,

  'src/lib/mailer.ts': `import { Resend } from 'resend';
export async function sendInstitutionalEmail(params: { to: string; subject: string; html: string; replyTo?: string; }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { simulated: true };
  const resend = new Resend(apiKey);
  const from = process.env.EMAIL_FROM || 'Portal OCIM Chilpancingo <onboarding@resend.dev>';
  const { error } = await resend.emails.send({ from, to: params.to, subject: params.subject, html: params.html, replyTo: params.replyTo });
  if (error) throw new Error('Error enviando correo: ' + error.message);
  return { sent: true };
}`,

  'src/app/api/public/route.ts': `import { NextRequest, NextResponse } from 'next/server';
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
      if (!certRes.data) return NextResponse.json({ ok: false, message: \`No se encontró la constancia con folio \${folio}\` });
      const map: Record<string, string> = {};
      (cfgRes.data || []).forEach((r) => (map[r.clave] = r.valor));
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\\/$/, '');
      const c = certRes.data;
      return NextResponse.json({ ok: true, cert: { folio: c.folio, cursante: c.usuario_id, curso: c.curso_id, horas: c.horas, fechaTexto: c.fecha_texto, firmante1Nombre: c.firmante1_nombre || map.OCIM_FIRM1_NOMBRE, firmante1Cargo: c.firmante1_cargo || map.OCIM_FIRM1_CARGO, firmante2Nombre: c.firmante2_nombre || map.OCIM_FIRM2_NOMBRE, firmante2Cargo: c.firmante2_cargo || map.OCIM_FIRM2_CARGO }, branding: { logoAytoUrl: map.OCIM_LOGO_AYTO_URL || '', logoOcimUrl: map.OCIM_LOGO_OCIM_URL || '' }, firma1Url: map.OCIM_FIRMA1_URL || '', firma2Url: map.OCIM_FIRMA2_URL || '', validationUrl: \`\${siteUrl}/modulo/validar?folio=\${encodeURIComponent(c.folio)}\` });
    }
    return NextResponse.json({ error: 'Parámetro inválido' }, { status: 400 });
  } catch (err: unknown) { return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 }); }
}`
};

for (const [relPath, content] of Object.entries(files)) {
  const fullPath = path.join(process.cwd(), relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('✓ Reparado:', relPath);
}