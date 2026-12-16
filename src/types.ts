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

export type ProjectCategory = 'branding' | 'store' | 'website' | 'seo';
export type BrandSector = 'commerce' | 'healthcare' | 'food' | 'services';

export interface PortfolioImage {
  src: string;
  width: number;
  height: number;
  kind: 'logo' | 'mockup' | 'screen';
  surface: 'light' | 'dark';
  label: Record<Language, string>;
}

export interface Project {
  id: string;
  category: ProjectCategory;
  title: Record<Language, string>;
  description: Record<Language, string>;
  image: PortfolioImage;
  gallery: PortfolioImage[];
  url?: string;
}

export interface BrandProject extends Project {
  sector: BrandSector;
}

export interface ClientProject {
  id: string;
  name: Record<Language, string>;
  url?: string;
  kind: 'store' | 'website' | 'seo';
  archived: boolean;
}
