import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ContactMessage,
  createEmptySiteConfig,
  FIELD_LIMITS,
  MediaAsset,
  MessageStatus,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  SkillItem,
  TestimonialItem,
} from '../types/portfolio';
import { db, handleFirestoreError, OperationType } from './firebase';

function mergeSiteConfig(raw: Partial<SiteConfig> | undefined): SiteConfig {
  const empty = createEmptySiteConfig();
  if (!raw) return empty;
  return {
    schemaVersion: typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 1,
    personal: { ...empty.personal, ...(raw.personal || {}) },
    socials: { ...empty.socials, ...(raw.socials || {}) },
    professional: {
      ...empty.professional,
      ...(raw.professional || {}),
      workExperience: Array.isArray(raw.professional?.workExperience)
        ? raw.professional.workExperience.slice(0, 25)
        : [],
      education: Array.isArray(raw.professional?.education)
        ? raw.professional.education.slice(0, 25)
        : [],
      certifications: Array.isArray(raw.professional?.certifications)
        ? raw.professional.certifications.slice(0, 25)
        : [],
      achievements: Array.isArray(raw.professional?.achievements)
        ? raw.professional.achievements.slice(0, 25)
        : [],
      workingProcess: Array.isArray(raw.professional?.workingProcess)
        ? raw.professional.workingProcess.slice(0, 12)
        : [],
    },
    contact: { ...empty.contact, ...(raw.contact || {}) },
    customization: {
      ...empty.customization,
      ...(raw.customization || {}),
      sections: {
        ...empty.customization.sections,
        ...(raw.customization?.sections || {}),
      },
    },
    seo: { ...empty.seo, ...(raw.seo || {}) },
    updatedBy: raw.updatedBy,
    updatedAt: raw.updatedAt,
  };
}

function sanitizeSiteConfigPayload(
  config: SiteConfig,
  uid: string,
  stripPrivateContact: boolean
) {
  const merged = mergeSiteConfig(config);
  const clip = (val: unknown, max: number) =>
    typeof val === 'string' ? val.trim().slice(0, max) : '';

  return {
    schemaVersion: 1,
    personal: {
      fullName: clip(merged.personal.fullName, FIELD_LIMITS.NAME),
      professionalName: clip(merged.personal.professionalName, FIELD_LIMITS.NAME),
      profilePictureUrl: clip(merged.personal.profilePictureUrl, FIELD_LIMITS.URL),
      coverImageUrl: clip(merged.personal.coverImageUrl, FIELD_LIMITS.URL),
      professionalTitle: clip(merged.personal.professionalTitle, FIELD_LIMITS.TITLE),
      shortTagline: clip(merged.personal.shortTagline, FIELD_LIMITS.SHORT_TAGLINE),
      aboutMe: clip(merged.personal.aboutMe, FIELD_LIMITS.ABOUT_ME),
      detailedBiography: clip(merged.personal.detailedBiography, FIELD_LIMITS.BIOGRAPHY),
      location: clip(merged.personal.location, FIELD_LIMITS.TITLE),
      country: clip(merged.personal.country, FIELD_LIMITS.NAME),
      email: clip(merged.personal.email, FIELD_LIMITS.EMAIL),
      phone: clip(merged.personal.phone, FIELD_LIMITS.PHONE),
      whatsapp: clip(merged.personal.whatsapp, FIELD_LIMITS.PHONE),
      yearsOfExperience: clip(merged.personal.yearsOfExperience, 40),
      availability: clip(merged.personal.availability, 120),
    },
    socials: {
      facebookProfile: clip(merged.socials.facebookProfile, FIELD_LIMITS.URL),
      facebookPage: clip(merged.socials.facebookPage, FIELD_LIMITS.URL),
      youtubeChannel: clip(merged.socials.youtubeChannel, FIELD_LIMITS.URL),
      youtubeVideo: clip(merged.socials.youtubeVideo, FIELD_LIMITS.URL),
      whatsappChat: clip(merged.socials.whatsappChat, FIELD_LIMITS.URL),
      instagram: clip(merged.socials.instagram, FIELD_LIMITS.URL),
      linkedin: clip(merged.socials.linkedin, FIELD_LIMITS.URL),
      github: clip(merged.socials.github, FIELD_LIMITS.URL),
      tiktok: clip(merged.socials.tiktok, FIELD_LIMITS.URL),
      telegram: clip(merged.socials.telegram, FIELD_LIMITS.URL),
      twitterX: clip(merged.socials.twitterX, FIELD_LIMITS.URL),
      personalWebsite: clip(merged.socials.personalWebsite, FIELD_LIMITS.URL),
    },
    professional: {
      mainProfession: clip(merged.professional.mainProfession, FIELD_LIMITS.TITLE),
      introduction: clip(merged.professional.introduction, 4000),
      mission: clip(merged.professional.mission, 2500),
      vision: clip(merged.professional.vision, 2500),
      workExperience: merged.professional.workExperience.slice(0, 25),
      education: merged.professional.education.slice(0, 25),
      certifications: merged.professional.certifications.slice(0, 25),
      achievements: merged.professional.achievements.slice(0, 25),
      workingProcess: merged.professional.workingProcess.slice(0, 12),
    },
    contact: {
      contactEmail: clip(merged.contact.contactEmail, FIELD_LIMITS.EMAIL),
      businessPhone: clip(merged.contact.businessPhone, FIELD_LIMITS.PHONE),
      whatsappContact: clip(merged.contact.whatsappContact, FIELD_LIMITS.PHONE),
      businessAddress: clip(merged.contact.businessAddress, 300),
      recipientEmail: stripPrivateContact
        ? ''
        : clip(merged.contact.recipientEmail, FIELD_LIMITS.EMAIL),
      preferredMethod: clip(merged.contact.preferredMethod, 80),
      businessHours: clip(merged.contact.businessHours, 160),
    },
    customization: {
      logoUrl: clip(merged.customization.logoUrl, FIELD_LIMITS.URL),
      faviconUrl: clip(merged.customization.faviconUrl, FIELD_LIMITS.URL),
      siteTitle: clip(merged.customization.siteTitle, FIELD_LIMITS.NAME) || 'DMS Solution',
      siteDescription: clip(merged.customization.siteDescription, 400),
      primaryColor: clip(merged.customization.primaryColor, 30) || '#2563eb',
      accentColor: clip(merged.customization.accentColor, 30) || '#06b6d4',
      backgroundStyle: merged.customization.backgroundStyle || 'midnight-mesh',
      animationsEnabled: Boolean(merged.customization.animationsEnabled),
      customCursorEnabled: Boolean(merged.customization.customCursorEnabled),
      fontSelection: merged.customization.fontSelection || 'outfit-jakarta',
      footerCopyright: clip(merged.customization.footerCopyright, 240),
      sections: merged.customization.sections,
    },
    seo: {
      metaTitle: clip(merged.seo.metaTitle, FIELD_LIMITS.TITLE),
      metaDescription: clip(merged.seo.metaDescription, 400),
      keywords: clip(merged.seo.keywords, 400),
      ogImageUrl: clip(merged.seo.ogImageUrl, FIELD_LIMITS.URL),
      canonicalUrl: clip(merged.seo.canonicalUrl, FIELD_LIMITS.URL),
      twitterHandle: clip(merged.seo.twitterHandle, 80),
    },
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };
}

export async function checkIsAdminUser(uid: string, email: string | null): Promise<boolean> {
  if ((email || '').toLowerCase() === 'sohel901190@gmail.com') {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export interface PublicPortfolioBundle {
  config: SiteConfig;
  skills: SkillItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
}

export async function fetchPublishedPortfolio(): Promise<PublicPortfolioBundle> {
  let config = createEmptySiteConfig();
  try {
    const configSnap = await getDoc(doc(db, 'siteConfig', 'published'));
    if (configSnap.exists()) {
      config = mergeSiteConfig(configSnap.data() as Partial<SiteConfig>);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteConfig/published');
  }

  const fetchPublishedCollection = async <T extends { id: string; order?: number }>(
    colName: string
  ): Promise<T[]> => {
    try {
      const q = query(
        collection(db, colName),
        where('isPublished', '==', true),
        limit(100)
      );
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T);
      return rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  };

  const [skills, services, projects, testimonials] = await Promise.all([
    fetchPublishedCollection<SkillItem>('skills'),
    fetchPublishedCollection<ServiceItem>('services'),
    fetchPublishedCollection<ProjectItem>('projects'),
    fetchPublishedCollection<TestimonialItem>('testimonials'),
  ]);

  return { config, skills, services, projects, testimonials };
}

export interface AdminWorkspaceBundle {
  draftConfig: SiteConfig;
  hasPublishedConfig: boolean;
  skills: SkillItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  messages: ContactMessage[];
  media: MediaAsset[];
}

export async function fetchAdminWorkspace(): Promise<AdminWorkspaceBundle> {
  let draftConfig = createEmptySiteConfig();
  let hasPublishedConfig = false;

  try {
    const draftSnap = await getDoc(doc(db, 'siteConfig', 'draft'));
    if (draftSnap.exists()) {
      draftConfig = mergeSiteConfig(draftSnap.data() as Partial<SiteConfig>);
    } else {
      const pubSnap = await getDoc(doc(db, 'siteConfig', 'published'));
      if (pubSnap.exists()) {
        draftConfig = mergeSiteConfig(pubSnap.data() as Partial<SiteConfig>);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteConfig/draft');
  }

  try {
    const pubSnap = await getDoc(doc(db, 'siteConfig', 'published'));
    hasPublishedConfig = pubSnap.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteConfig/published');
  }

  const fetchAll = async <T extends { id: string; order?: number }>(
    colName: string,
    sortField?: string
  ): Promise<T[]> => {
    try {
      const q = sortField
        ? query(collection(db, colName), orderBy(sortField, 'desc'), limit(200))
        : query(collection(db, colName), limit(200));
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T);
      if (!sortField) {
        return rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      }
      return rows;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  };

  const [skills, services, projects, testimonials, messages, media] = await Promise.all([
    fetchAll<SkillItem>('skills'),
    fetchAll<ServiceItem>('services'),
    fetchAll<ProjectItem>('projects'),
    fetchAll<TestimonialItem>('testimonials'),
    fetchAll<ContactMessage>('messages', 'createdAt'),
    fetchAll<MediaAsset>('media', 'createdAt'),
  ]);

  return {
    draftConfig,
    hasPublishedConfig,
    skills,
    services,
    projects,
    testimonials,
    messages,
    media,
  };
}

export async function saveDraftSiteConfig(config: SiteConfig, uid: string): Promise<void> {
  const path = 'siteConfig/draft';
  try {
    const payload = sanitizeSiteConfigPayload(config, uid, false);
    await setDoc(doc(db, 'siteConfig', 'draft'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function publishSiteConfig(config: SiteConfig, uid: string): Promise<void> {
  try {
    const draftPayload = sanitizeSiteConfigPayload(config, uid, false);
    const pubPayload = sanitizeSiteConfigPayload(config, uid, true);
    await Promise.all([
      setDoc(doc(db, 'siteConfig', 'draft'), draftPayload),
      setDoc(doc(db, 'siteConfig', 'published'), pubPayload),
    ]);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteConfig/published');
  }
}

// Skills CRUD
export async function saveSkill(item: Omit<SkillItem, 'id'>, id?: string): Promise<string> {
  const docId = id || doc(collection(db, 'skills')).id;
  const path = `skills/${docId}`;
  try {
    const base = {
      name: item.name.trim().slice(0, FIELD_LIMITS.SKILL_NAME),
      category: item.category.trim().slice(0, FIELD_LIMITS.SKILL_CATEGORY) || 'General',
      level: Math.max(0, Math.min(100, Math.round(Number(item.level) || 0))),
      description: item.description.trim().slice(0, FIELD_LIMITS.SKILL_DESC),
      icon: item.icon.trim().slice(0, 80),
      order: Number(item.order) || 0,
      isPublished: Boolean(item.isPublished),
      updatedAt: serverTimestamp(),
    };
    if (id) {
      await updateDoc(doc(db, 'skills', docId), base);
    } else {
      await setDoc(doc(db, 'skills', docId), { ...base, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  const path = `skills/${id}`;
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Services CRUD
export async function saveService(item: Omit<ServiceItem, 'id'>, id?: string): Promise<string> {
  const docId = id || doc(collection(db, 'services')).id;
  const path = `services/${docId}`;
  try {
    const base = {
      name: item.name.trim().slice(0, FIELD_LIMITS.SERVICE_NAME),
      mediaType: item.mediaType === 'image' ? 'image' : 'icon',
      icon: item.icon.trim().slice(0, 80),
      imageUrl: item.imageUrl.trim().slice(0, FIELD_LIMITS.URL),
      description: item.description.trim().slice(0, FIELD_LIMITS.SERVICE_DESC),
      details: item.details.trim().slice(0, FIELD_LIMITS.SERVICE_DETAILS),
      startingPrice: item.startingPrice.trim().slice(0, 80),
      status: item.status,
      order: Number(item.order) || 0,
      isPublished: Boolean(item.isPublished),
      updatedAt: serverTimestamp(),
    };
    if (id) {
      await updateDoc(doc(db, 'services', docId), base);
    } else {
      await setDoc(doc(db, 'services', docId), { ...base, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Projects CRUD
export async function saveProject(item: Omit<ProjectItem, 'id'>, id?: string): Promise<string> {
  const docId = id || doc(collection(db, 'projects')).id;
  const path = `projects/${docId}`;
  try {
    const base = {
      name: item.name.trim().slice(0, FIELD_LIMITS.PROJECT_NAME),
      category: item.category.trim().slice(0, 80) || 'Web Application',
      thumbnailUrl: item.thumbnailUrl.trim().slice(0, FIELD_LIMITS.URL),
      screenshots: (item.screenshots || []).map((s) => s.trim().slice(0, FIELD_LIMITS.URL)).filter(Boolean).slice(0, 12),
      shortDescription: item.shortDescription.trim().slice(0, FIELD_LIMITS.PROJECT_SHORT_DESC),
      detailedDescription: item.detailedDescription.trim().slice(0, FIELD_LIMITS.PROJECT_DETAILED_DESC),
      technologies: (item.technologies || []).map((t) => t.trim().slice(0, 60)).filter(Boolean).slice(0, 25),
      liveUrl: item.liveUrl.trim().slice(0, FIELD_LIMITS.URL),
      sourceUrl: item.sourceUrl.trim().slice(0, FIELD_LIMITS.URL),
      startDate: item.startDate.trim().slice(0, 40),
      completionDate: item.completionDate.trim().slice(0, 40),
      clientName: item.clientName.trim().slice(0, 140),
      status: item.status,
      featured: Boolean(item.featured),
      isPublished: Boolean(item.isPublished),
      order: Number(item.order) || 0,
      updatedAt: serverTimestamp(),
    };
    if (id) {
      await updateDoc(doc(db, 'projects', docId), base);
    } else {
      await setDoc(doc(db, 'projects', docId), { ...base, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Testimonials CRUD
export async function saveTestimonial(
  item: Omit<TestimonialItem, 'id'>,
  id?: string
): Promise<string> {
  const docId = id || doc(collection(db, 'testimonials')).id;
  const path = `testimonials/${docId}`;
  try {
    const base = {
      authorName: item.authorName.trim().slice(0, FIELD_LIMITS.NAME),
      role: item.role.trim().slice(0, 120),
      organization: item.organization.trim().slice(0, 140),
      quote: item.quote.trim().slice(0, 1500),
      outcome: item.outcome.trim().slice(0, 300),
      avatarUrl: item.avatarUrl.trim().slice(0, FIELD_LIMITS.URL),
      isPublished: Boolean(item.isPublished),
      updatedAt: serverTimestamp(),
    };
    if (id) {
      await updateDoc(doc(db, 'testimonials', docId), base);
    } else {
      await setDoc(doc(db, 'testimonials', docId), { ...base, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteTestimonial(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Contact Messages
export async function submitContactMessage(payload: {
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  message: string;
}): Promise<void> {
  const docId = doc(collection(db, 'messages')).id;
  const path = `messages/${docId}`;
  try {
    await setDoc(doc(db, 'messages', docId), {
      senderName: payload.senderName.trim().slice(0, FIELD_LIMITS.NAME),
      senderEmail: payload.senderEmail.trim().slice(0, FIELD_LIMITS.EMAIL),
      senderPhone: payload.senderPhone.trim().slice(0, FIELD_LIMITS.PHONE),
      subject: payload.subject.trim().slice(0, FIELD_LIMITS.MESSAGE_SUBJECT),
      message: payload.message.trim().slice(0, FIELD_LIMITS.MESSAGE_BODY),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteMessage(id: string): Promise<void> {
  const path = `messages/${id}`;
  try {
    await deleteDoc(doc(db, 'messages', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
