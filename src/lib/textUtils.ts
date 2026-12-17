const PARTICULAS = ['de', 'del', 'la', 'las', 'los', 'y', 'e', 'san', 'santa'];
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
  const s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
  return maxLen ? s.slice(0, maxLen) : s;
}
export function toTitleCasePerson(str: unknown): string {
  const cleanStr = cleanText(str, 220).replace(/\s+/g, ' ');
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
  if (/^https?:\/\//i.test(u)) return u;
  return 'https://' + u.replace(/^\/+/, '');
}