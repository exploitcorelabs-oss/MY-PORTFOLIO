export const CATEGORIES = [
  { value: 'software-development', label: 'Software Development' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'web-applications', label: 'Web Applications' },
  { value: 'ai-automation', label: 'AI and Automation' },
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'research', label: 'Research' },
] as const;
export type Category = (typeof CATEGORIES)[number]['value'];

export const PROJECT_STATUSES = [
  { value: 'completed', label: 'Completed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'research', label: 'Research' },
  { value: 'archived', label: 'Archived' },
  { value: 'concept', label: 'Concept' },
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]['value'];

export const INQUIRY_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'in_discussion', label: 'In discussion' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number]['value'];

export const SOCIALS = [
  { key: 'github', label: 'GitHub' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'x', label: 'X' },
  { key: 'instagram', label: 'Instagram' },
] as const;
export type SocialKey = (typeof SOCIALS)[number]['key'];

export interface GalleryImage {
  url: string;
  alt: string;
  caption: string;
}

export interface ProjectUpdate {
  date: string;
  title: string;
  body: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  problem: string;
  solution: string;
  implementation: string;
  challenges: string;
  category: Category;
  status: ProjectStatus | null;
  technologies: string[];
  thumbnail_url: string | null;
  thumbnail_alt: string;
  gallery: GalleryImage[];
  updates: ProjectUpdate[];
  github_url: string | null;
  live_url: string | null;
  documentation_url: string | null;
  featured: boolean;
  published: boolean;
  published_at: string | null;
  display_order: number;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  deliverables: string[];
  client_type: string;
  starting_price: number | null;
  currency: string;
  requires_authorization: boolean;
  active: boolean;
  display_order: number;
}

export interface Profile {
  full_name: string;
  headline: string;
  biography: string;
  profile_image: string | null;
  location: string;
  email: string | null;
  whatsapp_number: string | null;
  availability_status: string;
  social_links: Partial<Record<SocialKey, string>>;
}

export interface Settings {
  hero: { eyebrow: string; heading: string[]; description: string };
  about: {
    statement: string;
    journey: { period: string; title: string; body: string }[];
    philosophy: { title: string; body: string }[];
    skills: { title: string; items: string[] }[];
  };
  seo: { title: string; description: string };
  footer: { tagline: string; note: string };
}
export type SettingKey = keyof Settings;

export interface SiteData {
  profile: Profile;
  settings: Settings;
}

export interface Inquiry {
  id: string;
  full_name: string;
  whatsapp_number: string;
  email: string;
  company: string | null;
  service_name: string;
  project_description: string;
  additional_requirements: string | null;
  budget: string | null;
  preferred_date: string | null;
  authorization_confirmed: boolean;
  status: InquiryStatus;
  created_at: string;
}

export const labelOf = (list: readonly { value: string; label: string }[], value: string | null) =>
  list.find((item) => item.value === value)?.label ?? '';
