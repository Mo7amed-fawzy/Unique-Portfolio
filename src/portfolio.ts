import brands from '../content/projects.json';
import digital from '../content/digital-projects.json';
import type { BrandProject, BrandSector, Language, Project, ProjectCategory } from './types';

export const brandProjects: BrandProject[] = brands.map((project) => ({
  ...project,
  category: 'branding',
  sector: project.sector as BrandSector,
  image: { ...project.image, kind: 'logo', surface: project.image.surface as 'light' | 'dark' },
  gallery: project.gallery.map((image) => ({ ...image, kind: 'logo', surface: image.surface as 'light' | 'dark' })),
}));

export const digitalProjects: Project[] = digital.map((project) => ({
  ...project,
  category: project.category as ProjectCategory,
  image: { ...project.image, kind: 'mockup', surface: 'light' },
  gallery: project.gallery.map((image) => ({ ...image, kind: image.kind as 'logo' | 'mockup' | 'screen', surface: image.surface as 'light' | 'dark' })),
}));

export const projectCategoryLabels: Record<ProjectCategory, Record<Language, string>> = {
  branding: { ar: 'تصميم الشعارات', en: 'Logo design' },
  store: { ar: 'متجر إلكتروني', en: 'Online store' },
  website: { ar: 'موقع إلكتروني', en: 'Website' },
  seo: { ar: 'تحسين محركات البحث', en: 'SEO' },
};

export const sectorLabels: Record<BrandSector, Record<Language, string>> = {
  commerce: { ar: 'متاجر وعلامات', en: 'Retail & brands' },
  healthcare: { ar: 'عيادات وصيدليات', en: 'Healthcare' },
  food: { ar: 'أغذية ومشروبات', en: 'Food & drink' },
  services: { ar: 'خدمات', en: 'Services' },
};

export const allProjects: Project[] = [...digitalProjects, ...brandProjects];
