/** Dashboard reads and writes. The database decides what is allowed; see the RLS policies. */
import { starterSite } from '../content/starter';
import { mergeSettings } from '../lib/data';
import { getSupabase } from '../lib/supabase';
import type { Inquiry, InquiryStatus, Profile, Project, Service, SettingKey, Settings } from '../lib/types';
import { removeImages } from './images';

/** Turns database errors into something a person can act on. */
function explain(error: { code?: string; message: string }): Error {
  if (error.code === '23505') return new Error('That web address (slug) is already used. Choose a different one.');
  if (error.code === '23514') return new Error('One of the values was not accepted. Check links, numbers and the slug.');
  if (error.code === '42501' || error.code === 'PGRST116')
    return new Error('The change was refused. Your account may no longer have admin access.');
  return new Error(error.message || 'Something went wrong. Try again.');
}

function unwrap<T>({ data, error }: { data: T | null; error: { code?: string; message: string } | null }): T {
  if (error) throw explain(error);
  return data as T;
}

/* ---------------------------------------------------------------- projects */

export async function listProjects(): Promise<Project[]> {
  const db = await getSupabase();
  return unwrap(await db.from('projects').select('*').order('display_order').order('created_at', { ascending: false }));
}

export async function getProject(id: string): Promise<Project | null> {
  const db = await getSupabase();
  return unwrap(await db.from('projects').select('*').eq('id', id).maybeSingle<Project>());
}

export async function saveProject(id: string | null, values: Partial<Project>): Promise<Project> {
  const db = await getSupabase();
  const table = db.from('projects');
  const query = id ? table.update(values).eq('id', id) : table.insert(values);
  return unwrap(await query.select().single<Project>());
}

export async function deleteProject(project: Project) {
  const db = await getSupabase();
  unwrap(await db.from('projects').delete().eq('id', project.id).select('id').single());
  await removeImages([project.thumbnail_url, ...project.gallery.map((image) => image.url)]);
}

/* ---------------------------------------------------------------- services */

export async function listServices(): Promise<Service[]> {
  const db = await getSupabase();
  return unwrap(await db.from('services').select('*').order('display_order'));
}

export async function saveService(id: string | null, values: Partial<Service>): Promise<Service> {
  const db = await getSupabase();
  const table = db.from('services');
  const query = id ? table.update(values).eq('id', id) : table.insert(values);
  return unwrap(await query.select().single<Service>());
}

export async function deleteService(id: string) {
  const db = await getSupabase();
  unwrap(await db.from('services').delete().eq('id', id).select('id').single());
}

/** Saves the order shown on screen, touching only the rows whose position changed. */
export async function saveOrder(table: 'projects' | 'services', rows: { id: string; display_order: number }[]) {
  const db = await getSupabase();
  const changed = rows.flatMap((row, i) => (row.display_order === i + 1 ? [] : [{ id: row.id, position: i + 1 }]));
  const results = await Promise.all(
    changed.map(({ id, position }) =>
      db.from(table).update({ display_order: position }).eq('id', id).select('id').single(),
    ),
  );
  results.forEach(unwrap);
}

/* --------------------------------------------------------------- inquiries */

export const INQUIRY_PAGE = 50;

export async function listInquiries(status: InquiryStatus | '', page: number) {
  const db = await getSupabase();
  let query = db
    .from('inquiries')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(0, (page + 1) * INQUIRY_PAGE - 1);
  if (status) query = query.eq('status', status);
  const result = await query;
  return { rows: unwrap(result) as Inquiry[], total: result.count ?? 0 };
}

export async function setInquiryStatus(id: string, status: InquiryStatus) {
  const db = await getSupabase();
  unwrap(await db.from('inquiries').update({ status }).eq('id', id).select('id').single());
}

export async function deleteInquiry(id: string) {
  const db = await getSupabase();
  unwrap(await db.from('inquiries').delete().eq('id', id).select('id').single());
}

/* ---------------------------------------------------------------- overview */

export async function loadOverview() {
  const db = await getSupabase();
  const count = (table: string) => db.from(table).select('id', { count: 'exact', head: true });
  const [total, published, drafts, active, inquiries, unread, recent] = await Promise.all([
    count('projects'),
    count('projects').eq('published', true),
    count('projects').eq('published', false),
    count('projects').eq('status', 'in_progress'),
    count('inquiries'),
    count('inquiries').eq('status', 'new'),
    db.from('inquiries').select('*').order('created_at', { ascending: false }).limit(5),
  ]);
  for (const result of [total, published, drafts, active, inquiries, unread]) unwrap(result);
  return {
    total: total.count ?? 0,
    published: published.count ?? 0,
    drafts: drafts.count ?? 0,
    active: active.count ?? 0,
    inquiries: inquiries.count ?? 0,
    unread: unread.count ?? 0,
    recent: unwrap(recent) as Inquiry[],
  };
}

/* ----------------------------------------------------- profile and settings */

export async function loadSite(): Promise<{ profile: Profile & { id?: string }; settings: Settings }> {
  const db = await getSupabase();
  const [profile, settings] = await Promise.all([
    db.from('profiles').select('*').limit(1).maybeSingle(),
    db.from('site_settings').select('setting_key,setting_value'),
  ]);
  return {
    profile: unwrap(profile) ?? starterSite.profile,
    settings: mergeSettings(unwrap(settings) as { setting_key: string; setting_value: unknown }[]),
  };
}

export async function saveProfile(values: Partial<Profile>) {
  const db = await getSupabase();
  unwrap(
    await db.from('profiles').upsert({ singleton: true, ...values }, { onConflict: 'singleton' }).select('id').single(),
  );
}

export async function saveSetting<K extends SettingKey>(key: K, value: Settings[K]) {
  const db = await getSupabase();
  unwrap(
    await db
      .from('site_settings')
      .upsert({ setting_key: key, setting_value: value, is_public: true }, { onConflict: 'setting_key' })
      .select('id')
      .single(),
  );
}
