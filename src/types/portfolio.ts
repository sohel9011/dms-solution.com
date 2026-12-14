export interface WorkExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  credentialUrl: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  metric: string;
  year: string;
  description: string;
}

export interface WorkingProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

export interface PersonalInfo {
  fullName: string;
  professionalName: string;
  profilePictureUrl: string;
  coverImageUrl: string;
  professionalTitle: string;
  shortTagline: string;
  aboutMe: string;
  detailedBiography: string;
  location: string;
  country: string;
  email: string;
  phone: string;
  whatsapp: string;
  yearsOfExperience: string;
  availability: string;
}

export interface SocialLinks {
  facebookProfile: string;
  facebookPage: string;
  youtubeChannel: string;
  youtubeVideo: string;
  whatsappChat: string;
  instagram: string;
  linkedin: string;
  github: string;
  tiktok: string;
  telegram: string;
  twitterX: string;
  personalWebsite: string;
}

export interface ProfessionalInfo {
  mainProfession: string;
  introduction: string;
  mission: string;
  vision: string;
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  workingProcess: WorkingProcessStep[];
}

export interface ContactInfo {
  contactEmail: string;
  businessPhone: string;
  whatsappContact: string;
  businessAddress: string;
  recipientEmail: string;
  preferredMethod: string;
  businessHours: string;
}

export interface SectionToggles {
  hero: boolean;
  about: boolean;
  introduction: boolean;
  skills: boolean;
  services: boolean;
  featuredProjects: boolean;
  portfolioGallery: boolean;
  experience: boolean;
  workingProcess: boolean;
  achievements: boolean;
  testimonials: boolean;
  contact: boolean;
  socials: boolean;
}

export type FontChoice = 'outfit-jakarta' | 'bricolage-dm' | 'playfair-jakarta';
export type BackgroundStyleChoice = 'midnight-mesh' | 'obsidian-grid' | 'aurora-navy';

export interface WebsiteCustomization {
  logoUrl: string;
  faviconUrl: string;
  siteTitle: string;
  siteDescription: string;
  primaryColor: string;
  accentColor: string;
  backgroundStyle: BackgroundStyleChoice;
  animationsEnabled: boolean;
  customCursorEnabled: boolean;
  fontSelection: FontChoice;
  footerCopyright: string;
  sections: SectionToggles;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogImageUrl: string;
  canonicalUrl: string;
  twitterHandle: string;
}

export interface SiteConfig {
  schemaVersion: number;
  personal: PersonalInfo;
  socials: SocialLinks;
  professional: ProfessionalInfo;
  contact: ContactInfo;
  customization: WebsiteCustomization;
  seo: SeoSettings;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: number;
  description: string;
  icon: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ServiceStatus = 'Active' | 'Available' | 'Limited' | 'Paused';

export interface ServiceItem {
  id: string;
  name: string;
  mediaType: 'icon' | 'image';
  icon: string;
  imageUrl: string;
  description: string;
  details: string;
  startingPrice: string;
  status: ServiceStatus;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProjectStatus = 'Completed' | 'In Progress' | 'Under Development' | 'Coming Soon';

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  thumbnailUrl: string;
  screenshots: string[];
  shortDescription: string;
  detailedDescription: string;
  technologies: string[];
  liveUrl: string;
  sourceUrl: string;
  startDate: string;
  completionDate: string;
  clientName: string;
  status: ProjectStatus;
  featured: boolean;
  isPublished: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  role: string;
  organization: string;
  quote: string;
  outcome: string;
  avatarUrl: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MessageStatus = 'unread' | 'read' | 'archived';

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: unknown;
}

export interface MediaAsset {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  storagePath?: string;
  mimeType: string;
  size: number;
  folder: string;
  uploadedBy: string;
  createdAt?: unknown;
}

export const FIELD_LIMITS = {
  NAME: 120,
  TITLE: 160,
  SHORT_TAGLINE: 240,
  ABOUT_ME: 3000,
  BIOGRAPHY: 10000,
  URL: 500,
  EMAIL: 160,
  PHONE: 60,
  SKILL_NAME: 100,
  SKILL_CATEGORY: 80,
  SKILL_DESC: 500,
  SERVICE_NAME: 140,
  SERVICE_DESC: 1000,
  SERVICE_DETAILS: 4000,
  PROJECT_NAME: 160,
  PROJECT_SHORT_DESC: 600,
  PROJECT_DETAILED_DESC: 12000,
  MESSAGE_SUBJECT: 200,
  MESSAGE_BODY: 5000,
} as const;

export function createEmptySiteConfig(): SiteConfig {
  return {
    schemaVersion: 1,
    personal: {
      fullName: '',
      professionalName: '',
      profilePictureUrl: '',
      coverImageUrl: '',
      professionalTitle: '',
      shortTagline: '',
      aboutMe: '',
      detailedBiography: '',
      location: '',
      country: '',
      email: '',
      phone: '',
      whatsapp: '',
      yearsOfExperience: '',
      availability: '',
    },
    socials: {
      facebookProfile: '',
      facebookPage: '',
      youtubeChannel: '',
      youtubeVideo: '',
      whatsappChat: '',
      instagram: '',
      linkedin: '',
      github: '',
      tiktok: '',
      telegram: '',
      twitterX: '',
      personalWebsite: '',
    },
    professional: {
      mainProfession: '',
      introduction: '',
      mission: '',
      vision: '',
      workExperience: [],
      education: [],
      certifications: [],
      achievements: [],
      workingProcess: [],
    },
    contact: {
      contactEmail: '',
      businessPhone: '',
      whatsappContact: '',
      businessAddress: '',
      recipientEmail: '',
      preferredMethod: '',
      businessHours: '',
    },
    customization: {
      logoUrl: '',
      faviconUrl: '',
      siteTitle: 'DMS Solution',
      siteDescription: 'Turning Ideas Into Digital Solutions.',
      primaryColor: '#2563eb',
      accentColor: '#06b6d4',
      backgroundStyle: 'midnight-mesh',
      animationsEnabled: true,
      customCursorEnabled: true,
      fontSelection: 'outfit-jakarta',
      footerCopyright: `© ${new Date().getFullYear()} DMS Solution. All rights reserved.`,
      sections: {
        hero: true,
        about: true,
        introduction: true,
        skills: true,
        services: true,
        featuredProjects: true,
        portfolioGallery: true,
        experience: true,
        workingProcess: true,
        achievements: true,
        testimonials: true,
        contact: true,
        socials: true,
      },
    },
    seo: {
      metaTitle: 'DMS Solution — Turning Ideas Into Digital Solutions',
      metaDescription: 'Turning Ideas Into Digital Solutions. Creative web development portfolio and digital engineering studio.',
      keywords: '',
      ogImageUrl: '',
      canonicalUrl: '',
      twitterHandle: '',
    },
  };
}

export function sanitizeHref(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return trimmed;
    }
    return '';
  } catch {
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return '';
  }
}

export function sanitizeImageUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}
