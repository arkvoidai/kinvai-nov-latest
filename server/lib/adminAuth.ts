import type { SupabaseClient } from '@supabase/supabase-js';

export interface AdminProfileLike {
  is_admin?: boolean | null;
  role?: string | null;
}

/**
 * Single authoritative admin predicate across Kinvai.
 * Accepts either `profiles.is_admin === true` or `profiles.role === 'admin'`.
 */
export function isAdminProfile(profile: AdminProfileLike | null | undefined): boolean {
  if (!profile) return false;
  if (profile.is_admin === true) return true;
  if (typeof profile.role === 'string' && profile.role.trim().toLowerCase() === 'admin') {
    return true;
  }
  return false;
}

/**
 * Defensively queries `profiles` using named columns only.
 * Tolerates databases where either optional `role` or `is_admin` column does not exist yet.
 */
export async function checkUserIsAdmin(
  supabaseAdmin: SupabaseClient,
  userId: string
): Promise<boolean> {
  // Primary query: request both named columns
  const primary = await supabaseAdmin
    .from('profiles')
    .select('id, is_admin, role')
    .eq('id', userId)
    .maybeSingle();

  if (!primary.error) {
    return isAdminProfile(primary.data as AdminProfileLike | null);
  }

  // Fallback 1: database only defines `is_admin`
  const byFlag = await supabaseAdmin
    .from('profiles')
    .select('id, is_admin')
    .eq('id', userId)
    .maybeSingle();

  if (!byFlag.error) {
    return isAdminProfile(byFlag.data as AdminProfileLike | null);
  }

  // Fallback 2: database only defines `role`
  const byRole = await supabaseAdmin
    .from('profiles')
    .select('id, role')
    .eq('id', userId)
    .maybeSingle();

  if (!byRole.error) {
    return isAdminProfile(byRole.data as AdminProfileLike | null);
  }

  return false;
}
