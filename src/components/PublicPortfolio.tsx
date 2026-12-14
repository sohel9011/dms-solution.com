import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Facebook,
  Github,
  Globe,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
  Twitter,
  Youtube,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { submitContactMessage } from '../lib/firestoreService';
import {
  ProjectItem,
  ProjectStatus,
  sanitizeHref,
  ServiceItem,
  SiteConfig,
  SkillItem,
  TestimonialItem,
} from '../types/portfolio';
import { ResolveIcon } from './IconResolver';
import { ProjectDetailModal } from './ProjectDetailModal';
import { PublicNavbar } from './PublicNavbar';
import { SafeImage } from './SafeImage';

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const prefersReduced = useReducedMotion();
  const [val, setVal] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced || target <= 0) {
      setVal(target);
      return;
    }
    let start = 0;
    const duration = 900;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * target);
      setVal(start);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, prefersReduced]);

  return (
    <span className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
}

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  enabled: boolean;
}

function RevealBlock({ children, className = '', enabled }: RevealBlockProps) {
  const prefersReduced = useReducedMotion();
  if (!enabled || prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface PublicPortfolioProps {
  onOpenAdmin: () => void;
}

export function PublicPortfolio({ onOpenAdmin }: PublicPortfolioProps) {
  const { publicData, adminData, previewMode, setPreviewMode, isAdmin, pushToast } =
    usePortfolio();

  const activeConfig: SiteConfig =
    previewMode && isAdmin && adminData ? adminData.draftConfig : publicData.config;

  const activeSkills: SkillItem[] =
    previewMode && isAdmin && adminData ? adminData.skills : publicData.skills;
  const activeServices: ServiceItem[] =
    previewMode && isAdmin && adminData ? adminData.services : publicData.services;
  const activeProjects: ProjectItem[] =
    previewMode && isAdmin && adminData ? adminData.projects : publicData.projects;
  const activeTestimonials: TestimonialItem[] =
    previewMode && isAdmin && adminData ? adminData.testimonials : publicData.testimonials;

  const { personal, socials, professional, contact, customization } = activeConfig;
  const sections = customization.sections;
  const animOn = customization.animationsEnabled;

  // Parallax hero ref
  const heroRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  // Interactive Filters
  const [skillCategory, setSkillCategory] = useState<string>('All');
  const [projectCategory, setProjectCategory] = useState<string>('All');
  const [projectStatusFilter, setProjectStatusFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    subject: '',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [sendingContact, setSendingContact] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  // Computed visibility flags (Graceful hiding of empty fields & sections)
  const hasAboutContent = Boolean(
    personal.aboutMe.trim() ||
      personal.detailedBiography.trim() ||
      personal.profilePictureUrl.trim() ||
      personal.location.trim() ||
      personal.yearsOfExperience.trim()
  );
  const showAbout = sections.about && hasAboutContent;

  const hasIntroContent = Boolean(
    professional.mainProfession.trim() ||
      professional.introduction.trim() ||
      professional.mission.trim() ||
      professional.vision.trim()
  );
  const showIntro = sections.introduction && hasIntroContent;

  const showSkills = sections.skills && activeSkills.length > 0;
  const showServices = sections.services && activeServices.length > 0;

  const featuredProjects = useMemo(
    () => activeProjects.filter((p) => p.featured),
    [activeProjects]
  );
  const showFeatured = sections.featuredProjects && featuredProjects.length > 0;
  const showGallery = sections.portfolioGallery && activeProjects.length > 0;

  const hasExperienceContent =
    professional.workExperience.length > 0 ||
    professional.education.length > 0 ||
    professional.certifications.length > 0;
  const showExperience = sections.experience && hasExperienceContent;

  const showProcess = sections.workingProcess && professional.workingProcess.length > 0;
  const showAchievements = sections.achievements && professional.achievements.length > 0;
  const showTestimonials = sections.testimonials && activeTestimonials.length > 0;

  // Social links configured
  const socialItems = useMemo(() => {
    const defs = [
      { key: 'github', label: 'GitHub', url: socials.github, icon: <Github className="w-4 h-4" /> },
      { key: 'linkedin', label: 'LinkedIn', url: socials.linkedin, icon: <Linkedin className="w-4 h-4" /> },
      { key: 'twitterX', label: 'X / Twitter', url: socials.twitterX, icon: <Twitter className="w-4 h-4" /> },
      { key: 'youtubeChannel', label: 'YouTube', url: socials.youtubeChannel, icon: <Youtube className="w-4 h-4" /> },
      { key: 'youtubeVideo', label: 'YouTube Video', url: socials.youtubeVideo, icon: <Youtube className="w-4 h-4" /> },
      { key: 'instagram', label: 'Instagram', url: socials.instagram, icon: <Instagram className="w-4 h-4" /> },
      { key: 'facebookProfile', label: 'Facebook Profile', url: socials.facebookProfile, icon: <Facebook className="w-4 h-4" /> },
      { key: 'facebookPage', label: 'Facebook Page', url: socials.facebookPage, icon: <Facebook className="w-4 h-4" /> },
      { key: 'whatsappChat', label: 'WhatsApp', url: socials.whatsappChat, icon: <MessageCircle className="w-4 h-4" /> },
      { key: 'telegram', label: 'Telegram', url: socials.telegram, icon: <Send className="w-4 h-4" /> },
      { key: 'tiktok', label: 'TikTok', url: socials.tiktok, icon: <Share2 className="w-4 h-4" /> },
      { key: 'personalWebsite', label: 'Website', url: socials.personalWebsite, icon: <Globe className="w-4 h-4" /> },
    ];
    return defs
      .map((item) => ({ ...item, safeUrl: sanitizeHref(item.url) }))
      .filter((item) => Boolean(item.safeUrl));
  }, [socials]);

  const showSocials = sections.socials && socialItems.length > 0;

  const skillCategories = useMemo(() => {
    const cats = Array.from(new Set(activeSkills.map((s) => s.category).filter(Boolean)));
    return ['All', ...cats];
  }, [activeSkills]);

  const filteredSkills = useMemo(() => {
    if (skillCategory === 'All') return activeSkills;
    return activeSkills.filter((s) => s.category === skillCategory);
  }, [activeSkills, skillCategory]);

  const projectCategories = useMemo(() => {
    const cats = Array.from(new Set(activeProjects.map((p) => p.category).filter(Boolean)));
    return ['All', ...cats];
  }, [activeProjects]);

  const filteredProjects = useMemo(() => {
    return activeProjects.filter((p) => {
      const catOk = projectCategory === 'All' || p.category === projectCategory;
      const statusOk = projectStatusFilter === 'All' || p.status === projectStatusFilter;
      return catOk && statusOk;
    });
  }, [activeProjects, projectCategory, projectStatusFilter]);

  const navLinks = useMemo(() => {
    const items: { label: string; href: string }[] = [];
    if (showAbout) items.push({ label: 'About', href: '#about' });
    if (showServices) items.push({ label: 'Services', href: '#services' });
    if (showGallery || showFeatured) items.push({ label: 'Work', href: '#portfolio' });
    if (showProcess) items.push({ label: 'Process', href: '#process' });
    if (sections.contact) items.push({ label: 'Contact', href: '#contact' });
    return items;
  }, [showAbout, showServices, showGallery, showFeatured, showProcess, sections.contact]);

  const hasContactDetails = Boolean(
    contact.contactEmail.trim() ||
      contact.businessPhone.trim() ||
      contact.whatsappContact.trim() ||
      contact.businessAddress.trim() ||
      contact.businessHours.trim() ||
      personal.email.trim() ||
      personal.phone.trim()
  );

  const parsedYearsNum = useMemo(() => {
    const match = (personal.yearsOfExperience || '').match(/\d+/);
    return match ? Number(match[0]) : 0;
  }, [personal.yearsOfExperience]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!contactForm.senderName.trim()) errs.senderName = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.senderEmail.trim())) {
      errs.senderEmail = 'Please enter a valid email address.';
    }
    if (!contactForm.subject.trim()) errs.subject = 'Please enter a subject.';
    if (contactForm.message.trim().length < 5) {
      errs.message = 'Please enter a message (at least 5 characters).';
    }

    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSendingContact(true);
    try {
      await submitContactMessage(contactForm);
      setContactSent(true);
      setContactForm({
        senderName: '',
        senderEmail: '',
        senderPhone: '',
        subject: '',
        message: '',
      });
      pushToast('success', 'Your inquiry has been sent successfully.');
    } catch {
      pushToast('error', 'Could not send message. Please try again.');
    } finally {
      setSendingContact(false);
    }
  };

  const displayBrand = customization.siteTitle || 'DMS Solution';
  const displayHeadline =
    personal.professionalName || personal.fullName || displayBrand;
  const displayTagline =
    personal.shortTagline ||
    customization.siteDescription ||
    'Turning Ideas Into Digital Solutions.';
  const heroBgImage =
    personal.coverImageUrl || '/src/assets/images/hero_architecture_backdrop_1797256909686.jpg';

  const backgroundClass =
    customization.backgroundStyle === 'obsidian-grid'
      ? 'bg-[#04060F]'
      : customization.backgroundStyle === 'aurora-navy'
        ? 'bg-[#060B1E]'
        : 'bg-[#050814]';

  const isProfileEmpty =
    !personal.fullName.trim() &&
    !personal.professionalName.trim() &&
    !personal.aboutMe.trim() &&
    activeProjects.length === 0 &&
    activeServices.length === 0;

  return (
    <div id="top" className={`min-h-screen ${backgroundClass} text-slate-100 relative overflow-x-hidden`}>
      {/* Atmospheric Futuristic Ambient Gradients */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className={`absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full blur-[130px] opacity-25 ${
            animOn ? 'animate-slow-drift' : ''
          }`}
          style={{
            background:
              'radial-gradient(circle, var(--dms-primary, #2563eb) 0%, transparent 70%)',
          }}
        />
        <div
          className={`absolute top-1/3 -right-32 w-[520px] h-[520px] rounded-full blur-[140px] opacity-20 ${
            animOn ? 'animate-slow-drift' : ''
          }`}
          style={{
            background:
              'radial-gradient(circle, var(--dms-accent, #06b6d4) 0%, rgba(124,58,237,0.4) 45%, transparent 75%)',
          }}
        />
      </div>

      {/* Preview Mode Banner for Admin */}
      {previewMode && isAdmin && (
        <div className="sticky top-0 z-50 bg-blue-950/95 border-b border-blue-500/40 px-4 py-2.5 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="text-blue-100 font-medium">
              Draft Preview Mode — Viewing unsaved or unpublished admin changes.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPreviewMode(false);
                  onOpenAdmin();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Return to Admin Studio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-Zone Top Bar */}
      <PublicNavbar
        brandTitle={displayBrand}
        logoUrl={customization.logoUrl}
        links={navLinks}
        onOpenAdmin={onOpenAdmin}
        isAdminSignedIn={isAdmin}
      />

      <main className="relative z-10">
        {/* 1. ANIMATED HERO SECTION */}
        {sections.hero && (
          <section
            ref={heroRef}
            className="relative border-b border-white/10 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left Focal Typography */}
                <div className="lg:col-span-7 flex flex-col justify-center space-y-7">
                  <div className="space-y-4">
                    {(personal.professionalTitle || personal.availability || personal.location) && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-cyan-300">
                        {personal.professionalTitle && <span>{personal.professionalTitle}</span>}
                        {personal.professionalTitle && (personal.location || personal.availability) && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                        {personal.location && (
                          <span className="text-slate-300">
                            {personal.location}
                            {personal.country ? `, ${personal.country}` : ''}
                          </span>
                        )}
                        {personal.location && personal.availability && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                        {personal.availability && (
                          <span className="text-emerald-300">{personal.availability}</span>
                        )}
                      </div>
                    )}

                    <motion.h1
                      initial={animOn && !prefersReduced ? { opacity: 0, y: 16 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display font-bold tracking-tight text-white text-balance leading-[1.08]"
                      style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)' }}
                    >
                      {displayHeadline}
                    </motion.h1>

                    <motion.p
                      initial={animOn && !prefersReduced ? { opacity: 0, y: 14 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className="text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed"
                    >
                      {displayTagline}
                    </motion.p>
                  </div>

                  {/* Single Primary CTA + Clean Secondary Action */}
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
                      }}
                    >
                      <span>Start a Project</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    {showGallery || showFeatured ? (
                      <a
                        href="#portfolio"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        Explore Portfolio
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenAdmin}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Configure Portfolio in Admin
                      </button>
                    )}
                  </div>

                  {isProfileEmpty && (
                    <p className="text-xs text-slate-400 max-w-lg leading-relaxed pt-2">
                      Portfolio profile is currently awaiting setup. Sign in to the Admin Studio to
                      add your personal details, skills, services, and projects.
                    </p>
                  )}
                </div>

                {/* Right 16:9 Architectural Hero Frame */}
                <div className="lg:col-span-5 flex items-stretch">
                  <div className="relative w-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-white/10 bg-[#0A1024]">
                    <motion.div
                      style={
                        animOn && !prefersReduced ? { y: heroParallaxY } : undefined
                      }
                      className="w-full h-[112%] -mt-[6%]"
                    >
                      <SafeImage
                        src={heroBgImage}
                        alt={`${displayBrand} studio showcase`}
                        fallbackTitle={displayBrand}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#050814]/80 via-transparent to-[#050814]/20"
                    />
                  </div>
                </div>
              </div>

              {/* Full-width Verified Metrics Strip (Only renders if real data exists) */}
              {(parsedYearsNum > 0 || activeProjects.length > 0 || activeServices.length > 0) && (
                <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {parsedYearsNum > 0 && (
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                        <AnimatedCounter target={parsedYearsNum} suffix="+" />
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">Years of Experience</p>
                    </div>
                  )}
                  {activeProjects.length > 0 && (
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                        <AnimatedCounter target={activeProjects.length} />
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">Portfolio Projects</p>
                    </div>
                  )}
                  {activeServices.length > 0 && (
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                        <AnimatedCounter target={activeServices.length} />
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">Core Services</p>
                    </div>
                  )}
                  {activeSkills.length > 0 && (
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                        <AnimatedCounter target={activeSkills.length} />
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">Technical Capabilities</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 2. ABOUT ME */}
        {showAbout && (
          <section id="about" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                <div className="lg:col-span-5">
                  <div className="h-full min-h-[300px] max-h-[460px] rounded-2xl overflow-hidden border border-white/10 bg-[#0A1024]">
                    <SafeImage
                      src={
                        personal.profilePictureUrl ||
                        '/src/assets/images/studio_portrait_avatar_1797256908060.jpg'
                      }
                      alt={personal.fullName || displayBrand}
                      fallbackTitle={personal.fullName || displayBrand}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-cyan-300">
                      About
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2 text-balance">
                      {personal.fullName || personal.professionalName || displayBrand}
                    </h2>
                  </div>

                  {personal.aboutMe && (
                    <p className="text-base sm:text-lg text-slate-200 leading-relaxed whitespace-pre-line">
                      {personal.aboutMe}
                    </p>
                  )}

                  {personal.detailedBiography && (
                    <p className="text-sm sm:text-base text-slate-400 leading-relaxed whitespace-pre-line">
                      {personal.detailedBiography}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10 text-sm">
                    {personal.location && (
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>
                          {personal.location}
                          {personal.country ? `, ${personal.country}` : ''}
                        </span>
                      </div>
                    )}
                    {personal.yearsOfExperience && (
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <Briefcase className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>{personal.yearsOfExperience} Experience</span>
                      </div>
                    )}
                    {personal.email && (
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                        <a
                          href={`mailto:${personal.email}`}
                          className="hover:text-white transition-colors truncate"
                        >
                          {personal.email}
                        </a>
                      </div>
                    )}
                    {personal.availability && (
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>{personal.availability}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 3. PROFESSIONAL INTRODUCTION, MISSION & VISION */}
        {showIntro && (
          <section id="introduction" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="max-w-3xl space-y-4">
                <p className="text-xs font-semibold tracking-wider text-cyan-300">
                  Professional Direction
                </p>
                {professional.mainProfession && (
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                    {professional.mainProfession}
                  </h2>
                )}
                {professional.introduction && (
                  <p className="text-base text-slate-300 leading-relaxed whitespace-pre-line">
                    {professional.introduction}
                  </p>
                )}
              </div>

              {(professional.mission || professional.vision) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {professional.mission && (
                    <div className="rounded-2xl border border-white/10 bg-[#0A1024]/70 backdrop-blur-md p-7 space-y-3">
                      <h3 className="font-display text-xl font-semibold text-white">Mission</h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                        {professional.mission}
                      </p>
                    </div>
                  )}
                  {professional.vision && (
                    <div className="rounded-2xl border border-white/10 bg-[#0A1024]/70 backdrop-blur-md p-7 space-y-3">
                      <h3 className="font-display text-xl font-semibold text-white">Vision</h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                        {professional.vision}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </RevealBlock>
          </section>
        )}

        {/* 4. MY SKILLS */}
        {showSkills && (
          <section id="skills" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-cyan-300">
                    Capabilities
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                    Technical Stack & Skills
                  </h2>
                </div>

                {skillCategories.length > 2 && (
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl border border-white/10 bg-[#0A1024]">
                    {skillCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSkillCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          skillCategory === cat
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="rounded-2xl border border-white/10 bg-[#0A1024]/70 backdrop-blur-md p-6 space-y-4 hover:border-blue-500/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl border border-blue-500/30 bg-blue-950/40 flex items-center justify-center text-cyan-300 shrink-0">
                          <ResolveIcon name={skill.icon} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-semibold text-white truncate">
                            {skill.name}
                          </h3>
                          <p className="text-xs text-slate-400 truncate">{skill.category}</p>
                        </div>
                      </div>
                      <span className="text-sm font-mono font-semibold text-cyan-300 tabular-nums shrink-0">
                        {skill.level}%
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <motion.div
                        initial={animOn && !prefersReduced ? { scaleX: 0 } : false}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          width: `${skill.level}%`,
                          transformOrigin: 'left',
                          background:
                            'linear-gradient(90deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
                        }}
                        className="h-full rounded-full"
                      />
                    </div>

                    {skill.description && (
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        {skill.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 5. MY SERVICES */}
        {showServices && (
          <section id="services" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-cyan-300">
                  Solutions
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                  Engineering & Digital Services
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeServices.map((service, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  const isHeroSpan = idx === 0 && activeServices.length >= 3;
                  return (
                    <div
                      key={service.id}
                      className={`rounded-2xl border border-white/10 bg-[#0A1024]/75 backdrop-blur-md p-7 flex flex-col justify-between gap-6 hover:border-cyan-500/40 transition-colors ${
                        isHeroSpan ? 'md:col-span-2 lg:col-span-2' : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {service.mediaType === 'image' && service.imageUrl ? (
                              <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/10 shrink-0">
                                <SafeImage
                                  src={service.imageUrl}
                                  alt={service.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="w-11 h-11 rounded-xl border border-blue-500/30 bg-blue-950/40 flex items-center justify-center text-cyan-300 shrink-0">
                                <ResolveIcon name={service.icon} className="w-5 h-5" />
                              </div>
                            )}
                            <span className="text-xs font-mono text-slate-400 tabular-nums">
                              {num}.
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span>{service.status}</span>
                            {service.startingPrice && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-cyan-300 font-semibold tabular-nums">
                                  {service.startingPrice}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <h3 className="font-display text-xl font-semibold text-white">
                          {service.name}
                        </h3>

                        {service.description && (
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {service.description}
                          </p>
                        )}

                        {service.details && (
                          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                            {service.details}
                          </p>
                        )}
                      </div>

                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <a
                          href="#contact"
                          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                        >
                          <span>Inquire about {service.name}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 6. FEATURED PROJECTS */}
        {showFeatured && (
          <section id="featured" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wider text-cyan-300">
                  Selected Works
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                  Featured Projects
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
                {featuredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onViewDetails={() => setSelectedProject(project)}
                    featuredLayout
                  />
                ))}
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 7. COMPLETE PORTFOLIO GALLERY */}
        {showGallery && (
          <section id="portfolio" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-cyan-300">
                    Portfolio Gallery
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                    Complete Project Archive
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {projectCategories.length > 2 && (
                    <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0A1024]">
                      {projectCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setProjectCategory(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            projectCategory === cat
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}

                  <select
                    aria-label="Filter projects by status"
                    value={projectStatusFilter}
                    onChange={(e) => setProjectStatusFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-white/10 bg-[#0A1024] text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="All">All Statuses</option>
                    {(['Completed', 'In Progress', 'Under Development', 'Coming Soon'] as ProjectStatus[]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#0A1024]/60 p-10 text-center text-sm text-slate-400">
                  No projects match the selected filter criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onViewDetails={() => setSelectedProject(project)}
                    />
                  ))}
                </div>
              )}
            </RevealBlock>
          </section>
        )}

        {/* 8. MY EXPERIENCE, EDUCATION & CERTIFICATIONS */}
        {showExperience && (
          <section id="experience" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wider text-cyan-300">
                  Background
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                  Experience & Credentials
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {professional.workExperience.length > 0 && (
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Briefcase className="w-4 h-4 text-cyan-400" />
                      <span>Work Experience</span>
                    </div>
                    <div className="space-y-4">
                      {professional.workExperience.map((exp) => (
                        <div
                          key={exp.id}
                          className="rounded-2xl border border-white/10 bg-[#0A1024]/70 p-6 space-y-2"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="font-display text-lg font-semibold text-white">
                              {exp.role}
                            </h3>
                            {exp.period && (
                              <span className="text-xs font-mono text-cyan-300 tabular-nums">
                                {exp.period}
                              </span>
                            )}
                          </div>
                          {(exp.company || exp.location) && (
                            <p className="text-xs text-slate-400">
                              {exp.company}
                              {exp.company && exp.location ? ' · ' : ''}
                              {exp.location}
                            </p>
                          )}
                          {exp.description && (
                            <p className="text-sm text-slate-300 leading-relaxed pt-1 whitespace-pre-line">
                              {exp.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  className={`${
                    professional.workExperience.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
                  } space-y-8`}
                >
                  {professional.education.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <GraduationCap className="w-4 h-4 text-cyan-400" />
                        <span>Education</span>
                      </div>
                      <div className="space-y-3">
                        {professional.education.map((edu) => (
                          <div
                            key={edu.id}
                            className="rounded-2xl border border-white/10 bg-[#0A1024]/70 p-5 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="font-display text-base font-semibold text-white">
                                {edu.degree}
                              </h3>
                              {edu.period && (
                                <span className="text-xs font-mono text-slate-400 tabular-nums">
                                  {edu.period}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-cyan-300">{edu.institution}</p>
                            {edu.description && (
                              <p className="text-xs sm:text-sm text-slate-400 pt-1">
                                {edu.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {professional.certifications.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <Award className="w-4 h-4 text-cyan-400" />
                        <span>Certifications</span>
                      </div>
                      <div className="space-y-3">
                        {professional.certifications.map((cert) => {
                          const credHref = sanitizeHref(cert.credentialUrl);
                          return (
                            <div
                              key={cert.id}
                              className="rounded-2xl border border-white/10 bg-[#0A1024]/70 p-5 flex items-start justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <h3 className="font-display text-sm font-semibold text-white">
                                  {cert.name}
                                </h3>
                                <p className="text-xs text-slate-400">
                                  {cert.issuer}
                                  {cert.issuer && cert.year ? ' · ' : ''}
                                  {cert.year}
                                </p>
                              </div>
                              {credHref && (
                                <a
                                  href={credHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Verify ${cert.name}`}
                                  className="text-cyan-300 hover:text-cyan-200 p-1.5"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 9. MY WORKING PROCESS */}
        {showProcess && (
          <section id="process" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-cyan-300">
                    Methodology
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                    Working Process
                  </h2>
                </div>
                <div className="lg:col-span-6">
                  <div className="aspect-[16/9] max-h-52 w-full rounded-2xl overflow-hidden border border-white/10 bg-[#0A1024]">
                    <SafeImage
                      src="/src/assets/images/abstract_system_architecture_1797256909695.jpg"
                      alt="DMS Solution engineering workflow architecture"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {professional.workingProcess.map((step, i) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border border-white/10 bg-[#0A1024]/70 p-6 space-y-3"
                  >
                    <span className="text-xs font-mono font-semibold text-cyan-300 tabular-nums">
                      {step.stepNumber || String(i + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {step.title}
                    </h3>
                    {step.description && (
                      <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 10. ACHIEVEMENTS */}
        {showAchievements && (
          <section id="achievements" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wider text-cyan-300">
                  Milestones
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                  Professional Achievements
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {professional.achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="rounded-2xl border border-white/10 bg-[#0A1024]/70 p-6 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                      <span>{ach.year || 'Milestone'}</span>
                      {ach.metric && (
                        <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                          {ach.metric}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">{ach.title}</h3>
                    {ach.description && (
                      <p className="text-sm text-slate-400 leading-relaxed">{ach.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 11. TESTIMONIALS (Strictly rendered only when real testimonials exist) */}
        {showTestimonials && (
          <section id="testimonials" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wider text-cyan-300">
                  Client Endorsements
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                  What Clients Say
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeTestimonials.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0A1024]/70 p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      {item.outcome && (
                        <p className="text-xs font-mono font-semibold text-cyan-300">
                          {item.outcome}
                        </p>
                      )}
                      <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                      {item.avatarUrl ? (
                        <SafeImage
                          src={item.avatarUrl}
                          alt={item.authorName}
                          className="w-10 h-10 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-950 border border-blue-500/30 flex items-center justify-center text-xs font-semibold text-cyan-300">
                          {item.authorName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {item.authorName}
                        </p>
                        {(item.role || item.organization) && (
                          <p className="text-xs text-slate-400 truncate">
                            {item.role}
                            {item.role && item.organization ? ' · ' : ''}
                            {item.organization}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 12. CONTACT ME */}
        {sections.contact && (
          <section id="contact" className="py-20 sm:py-24 border-b border-white/10">
            <RevealBlock enabled={animOn} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
                <div className="lg:col-span-5 space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold tracking-wider text-cyan-300">
                      Contact
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
                      Start a Conversation
                    </h2>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      Have a web platform, SaaS product, or digital solution in mind? Send a direct
                      inquiry and we will respond promptly.
                    </p>
                  </div>

                  {hasContactDetails && (
                    <div className="space-y-4 pt-4 border-t border-white/10 text-sm">
                      {(contact.contactEmail || personal.email) && (
                        <div className="flex items-start gap-3">
                          <Mail className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-400">Email</p>
                            <a
                              href={`mailto:${contact.contactEmail || personal.email}`}
                              className="text-slate-200 hover:text-white"
                            >
                              {contact.contactEmail || personal.email}
                            </a>
                          </div>
                        </div>
                      )}
                      {(contact.businessPhone || personal.phone) && (
                        <div className="flex items-start gap-3">
                          <Phone className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-400">Phone</p>
                            <a
                              href={`tel:${contact.businessPhone || personal.phone}`}
                              className="text-slate-200 hover:text-white tabular-nums"
                            >
                              {contact.businessPhone || personal.phone}
                            </a>
                          </div>
                        </div>
                      )}
                      {(contact.whatsappContact || personal.whatsapp) && (
                        <div className="flex items-start gap-3">
                          <MessageCircle className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-400">WhatsApp</p>
                            <span className="text-slate-200 tabular-nums">
                              {contact.whatsappContact || personal.whatsapp}
                            </span>
                          </div>
                        </div>
                      )}
                      {contact.businessAddress && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-400">Location</p>
                            <span className="text-slate-200">{contact.businessAddress}</span>
                          </div>
                        </div>
                      )}
                      {contact.businessHours && (
                        <div className="flex items-start gap-3">
                          <Clock className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-400">Business Hours</p>
                            <span className="text-slate-200">{contact.businessHours}</span>
                          </div>
                        </div>
                      )}
                      {contact.preferredMethod && (
                        <p className="text-xs text-slate-400 pt-1">
                          Preferred Contact: <span className="text-slate-200">{contact.preferredMethod}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleContactSubmit}
                    noValidate
                    className="rounded-2xl border border-white/10 bg-[#0A1024]/75 backdrop-blur-md p-6 sm:p-8 space-y-5"
                  >
                    {contactSent && (
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4 flex items-start gap-3 text-sm text-emerald-100">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">Message received</p>
                          <p className="text-xs text-emerald-200/80 mt-0.5">
                            Thank you for reaching out. Your inquiry has been recorded.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactForm.senderName}
                          onChange={(e) =>
                            setContactForm((p) => ({ ...p, senderName: e.target.value }))
                          }
                          placeholder="Your name"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {contactErrors.senderName && (
                          <p className="text-xs text-rose-400">{contactErrors.senderName}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactForm.senderEmail}
                          onChange={(e) =>
                            setContactForm((p) => ({ ...p, senderEmail: e.target.value }))
                          }
                          placeholder="you@company.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {contactErrors.senderEmail && (
                          <p className="text-xs text-rose-400">{contactErrors.senderEmail}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="contact-phone" className="block text-xs font-medium text-slate-300">
                          Phone / WhatsApp (Optional)
                        </label>
                        <input
                          id="contact-phone"
                          type="text"
                          value={contactForm.senderPhone}
                          onChange={(e) =>
                            setContactForm((p) => ({ ...p, senderPhone: e.target.value }))
                          }
                          placeholder="+1 555 000 0000"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300">
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          value={contactForm.subject}
                          onChange={(e) =>
                            setContactForm((p) => ({ ...p, subject: e.target.value }))
                          }
                          placeholder="Project inquiry"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {contactErrors.subject && (
                          <p className="text-xs text-rose-400">{contactErrors.subject}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                        Project Details
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={contactForm.message}
                        onChange={(e) =>
                          setContactForm((p) => ({ ...p, message: e.target.value }))
                        }
                        placeholder="Describe your goals, timeline, and requirements..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {contactErrors.message && (
                        <p className="text-xs text-rose-400">{contactErrors.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={sendingContact}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
                      }}
                    >
                      <Send className="w-4 h-4" />
                      <span>{sendingContact ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                </div>
              </div>
            </RevealBlock>
          </section>
        )}

        {/* 13. SOCIAL MEDIA LINKS */}
        {showSocials && (
          <section id="socials" className="py-12 border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">Connect Online</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Official channels and verified developer profiles
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {socialItems.map((s) => (
                  <a
                    key={s.key}
                    href={s.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-[#0A1024] hover:border-cyan-400/50 hover:text-white text-xs font-medium text-slate-300 transition-colors"
                  >
                    {s.icon}
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 14. PREMIUM FOOTER */}
      <footer className="relative z-10 bg-[#040610]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-display text-lg font-bold text-white">{displayBrand}</p>
            <p className="text-xs text-slate-400">
              {customization.siteDescription || 'Turning Ideas Into Digital Solutions.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Admin Dashboard
            </button>
          </div>

          <p className="text-xs text-slate-500">
            {customization.footerCopyright || `© ${new Date().getFullYear()} DMS Solution.`}
          </p>
        </div>
      </footer>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}

function ProjectCard({
  project,
  onViewDetails,
  featuredLayout = false,
}: {
  project: ProjectItem;
  onViewDetails: () => void;
  featuredLayout?: boolean;
}) {
  const liveHref = sanitizeHref(project.liveUrl);

  return (
    <article className="group rounded-2xl border border-white/10 bg-[#0A1024]/75 backdrop-blur-md overflow-hidden flex flex-col justify-between hover:border-blue-500/45 transition-colors">
      <div>
        <div
          className={`relative overflow-hidden bg-[#050814] ${
            featuredLayout ? 'aspect-[16/9]' : 'aspect-[4/3]'
          }`}
        >
          <SafeImage
            src={
              project.thumbnailUrl ||
              project.screenshots[0] ||
              '/src/assets/images/showcase_preview_web_1797256909562.jpg'
            }
            alt={project.name}
            fallbackTitle={project.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0A1024]/75 via-transparent to-transparent"
          />
        </div>

        <div className="p-6 space-y-3">
          {/* Unboxed Zero-Pill Metadata */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-300 font-medium">{project.status}</span>
          </div>

          <h3 className="font-display text-xl font-semibold text-white group-hover:text-cyan-200 transition-colors">
            {project.name}
          </h3>

          {project.shortDescription && (
            <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
              {project.shortDescription}
            </p>
          )}

          {project.technologies.length > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
              {project.technologies.slice(0, 5).map((tech, i) => (
                <span key={`${tech}-${i}`} className="inline-flex items-center gap-2.5">
                  <span>{tech}</span>
                  {i < Math.min(project.technologies.length, 5) - 1 && (
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        {liveHref ? (
          <a
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-blue-600 hover:border-blue-500 text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
