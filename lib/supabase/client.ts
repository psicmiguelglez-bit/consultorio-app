'use client';
import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_KEY } from './config';
import { fetchPresentacion } from '@/lib/presentacion';

export function crearClienteNavegador() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY, { global: { fetch: fetchPresentacion } });
}
