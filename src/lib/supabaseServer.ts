import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

import { createClient } from '@supabase/supabase-js';

export function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) throw new Error('Faltan variables de entorno de Supabase en .env.local');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function logAudit(usuario: string, accion: string, modulo: string, folio: string, detalle: string) {
  try {
    const sb = getSupabaseAdmin();
    await sb.from('bitacora_auditoria').insert({ usuario, accion, modulo, folio, detalle });
  } catch {}
}