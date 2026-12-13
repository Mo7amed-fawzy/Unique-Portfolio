export const serviceIds = ['branding', 'social', 'motion'] as const;

export interface Enquiry {
  name: string;
  email: string;
  company: string;
  service: (typeof serviceIds)[number];
  message: string;
  consent: true;
}

export function parseEnquiry(value: unknown): Enquiry | null {
  if (!value || typeof value !== 'object') return null;
  const entry = value as Record<string, unknown>;
  if (entry.consent !== true) return null;
  if (typeof entry.website !== 'string' || entry.website.length !== 0)
    return null;
  const required = ['name', 'email', 'message'] as const;
  if (required.some((key) => typeof entry[key] !== 'string')) return null;
  const name = (entry.name as string).trim();
  const email = (entry.email as string).trim().toLowerCase();
  const message = (entry.message as string).trim();
  const company = typeof entry.company === 'string' ? entry.company.trim() : '';
  if (
    name.length < 2 ||
    name.length > 120 ||
    email.length > 254 ||
    message.length < 10 ||
    message.length > 5000 ||
    company.length > 160
  )
    return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const service = serviceIds.find((id) => id === entry.service);
  if (!service) return null;
  return { name, email, company, service, message, consent: true };
}
