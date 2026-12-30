/** Public reads and the inquiry write. Falls back to starter content without a database. */
import { starterProjects, starterServices, starterSite } from '../content/starter';
import type { BookingValues } from './booking';
import { hasDatabase } from './env';
import { getSupabase } from './supabase';
import type { Profile, Project, Service, Settings, SiteData } from './types';
import { normalizePhone } from './whatsapp';

const PROFILE_COLUMNS =
  'full_name,headline,biography,profile_image,location,email,whatsapp_number,availability_status,social_links';

/** Fills gaps so a partly edited settings row can never break a page. */
export function mergeSettings(rows: { setting_key: string; setting_value: unknown }[]): Settings {
  const merged = structuredClone(starterSite.settings) as unknown as Record<string, object>;
  for (const row of rows) {
    if (row.setting_key in merged && row.setting_value && typeof row.setting_value === 'object') {
      merged[row.setting_key] = { ...merged[row.setting_key], ...row.setting_value };
    }
  }
  return merged as unknown as Settings;
}

export async function fetchSite(): Promise<SiteData> {
  if (!hasDatabase) return starterSite;
  const db = await getSupabase();
  const [profile, settings] = await Promise.all([
    db.from('profiles').select(PROFILE_COLUMNS).limit(1).maybeSingle<Profile>(),
    db.from('site_settings').select('setting_key,setting_value'),
  ]);
  if (profile.error) throw profile.error;
  if (settings.error) throw settings.error;
  return { profile: profile.data ?? starterSite.profile, settings: mergeSettings(settings.data) };
}

export async function fetchProjects(): Promise<Project[]> {
  if (!hasDatabase) return starterProjects;
  const db = await getSupabase();
  // The filter matters for a signed-in admin, who is allowed to read drafts too.
  const { data, error } = await db
    .from('projects')
    .select('*')
    .eq('published', true)
    .order('display_order')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Project[];
}

export async function fetchServices(): Promise<Service[]> {
  if (!hasDatabase) return starterServices;
  const db = await getSupabase();
  const { data, error } = await db.from('services').select('*').eq('active', true).order('display_order');
  if (error) throw error;
  return data as Service[];
}

export type SaveOutcome = 'saved' | 'invalid' | 'rate_limited' | 'rejected' | 'failed' | 'not_configured';

export async function saveInquiry(values: BookingValues): Promise<SaveOutcome> {
  if (!hasDatabase) return 'not_configured';
  try {
    const db = await getSupabase();
    const { data, error } = await db.rpc('submit_inquiry', {
      p_full_name: values.fullName,
      p_whatsapp_number: normalizePhone(values.whatsapp),
      p_email: values.email,
      p_service_slug: values.service,
      p_project_description: values.description,
      p_company: values.company || null,
      p_budget: values.budget || null,
      p_preferred_date: values.preferredDate || null,
      p_additional_requirements: values.additional || null,
      p_authorization_confirmed: values.authorized,
      p_website: values.website || null,
    });
    if (error) return 'failed';
    return (data as { status: SaveOutcome }).status;
  } catch {
    return 'failed';
  }
}
