export type Language = 'ar' | 'en';
export type ServiceId = 'branding' | 'social' | 'motion';

export interface Project {
  id: string;
  category: ServiceId;
  title: Record<Language, string>;
  description: Record<Language, string>;
  image: string;
  gallery: string[];
  deliverables: Record<Language, string[]>;
}
