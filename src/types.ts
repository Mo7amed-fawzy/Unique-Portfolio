export type Language = 'ar' | 'en';
export type ServiceId = 'branding' | 'social' | 'motion';
export type ContactServiceId =
  | ServiceId
  | 'web-development'
  | 'app-development'
  | 'systems-development'
  | 'accounting'
  | 'video-editing'
  | 'company-profile'
  | 'packaging'
  | 'print-design'
  | 'commerce-platforms'
  | 'content-writing';

export interface Project {
  id: string;
  category: ServiceId;
  title: Record<Language, string>;
  description: Record<Language, string>;
  image: string;
  gallery: string[];
  deliverables: Record<Language, string[]>;
}
