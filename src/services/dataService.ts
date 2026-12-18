import { MockRepository } from './mockRepository';
import type { DataRepository } from './repository';
import { isSupabaseConfigured } from './supabaseClient';
import { SupabaseRepository } from './supabaseRepository';

/**
 * Selecciona automáticamente SupabaseRepository cuando existen
 * VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY; en caso contrario usa MockRepository.
 */
export const dataRepository: DataRepository = isSupabaseConfigured
  ? new SupabaseRepository()
  : new MockRepository();
