import crypto from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export interface StaffSession { nombre: string; correo: string; rol: string; area: string; }
export const COOKIE_NAME = 'ocim_admin_session';

function getSecretKey() {
  return new TextEncoder().encode(process.env.JWT_SECRET || 'OCIM_CHILPANCINGO_FALLBACK_SECRET_2026');
}
export function hashSecret(val: string): string {
  const pepper = process.env.OCIM_PEPPER || 'OCIM_2024_2027';
  return crypto.createHash('sha256').update(`${pepper}:${val}`).digest('hex');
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
export async function requireAdmin(): Promise<StaffSession> { return await requireStaff(); }