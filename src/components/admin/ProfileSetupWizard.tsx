import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  AchievementItem,
  CertificationItem,
  EducationItem,
  SiteConfig,
  WorkExperienceItem,
  WorkingProcessStep,
} from '../../types/portfolio';
import { ImageUploadField } from './ImageUploadField';

interface ProfileSetupWizardProps {
  config: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

type WizardSubSection = 'all' | 'personal' | 'socials' | 'professional' | 'contact';

export function ProfileSetupWizard({ config, onChange }: ProfileSetupWizardProps) {
  const [subTab, setSubTab] = useState<WizardSubSection>('all');

  const updatePersonal = (key: keyof SiteConfig['personal'], val: string) => {
    onChange({
      ...config,
      personal: { ...config.personal, [key]: val },
    });
  };

  const updateSocial = (key: keyof SiteConfig['socials'], val: string) => {
    onChange({
      ...config,
      socials: { ...config.socials, [key]: val },
    });
  };

  const updateProfessional = <K extends keyof SiteConfig['professional']>(
    key: K,
    val: SiteConfig['professional'][K]
  ) => {
    onChange({
      ...config,
      professional: { ...config.professional, [key]: val },
    });
  };

  const updateContact = (key: keyof SiteConfig['contact'], val: string) => {
    onChange({
      ...config,
      contact: { ...config.contact, [key]: val },
    });
  };

  const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const showSection = (id: Exclude<WizardSubSection, 'all'>) =>
    subTab === 'all' || subTab === id;

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Profile Setup Wizard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Enter your authentic personal, social, professional, and contact information. Empty
            fields remain hidden on the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-800 bg-[#0A1024]">
          {(
            [
              { id: 'all', label: 'All Sections' },
              { id: 'personal', label: 'A. Personal' },
              { id: 'socials', label: 'B. Socials' },
              { id: 'professional', label: 'C. Professional' },
              { id: 'contact', label: 'G. Contact' },
            ] as { id: WizardSubSection; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION A: PERSONAL INFORMATION */}
      {showSection('personal') && (
        <section className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Section A: Personal Information
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Core identity, profile imagery, biography, and availability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ImageUploadField
              label="Profile Picture Upload"
              value={config.personal.profilePictureUrl}
              onChange={(url) => updatePersonal('profilePictureUrl', url)}
              folder="profile"
              placeholder="Demo placeholder: https://... or upload portrait"
            />
            <ImageUploadField
              label="Cover Image Upload"
              value={config.personal.coverImageUrl}
              onChange={(url) => updatePersonal('coverImageUrl', url)}
              folder="profile"
              placeholder="Demo placeholder: https://... or upload 16:9 cover"
              aspectClass="w-32 h-20"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FieldInput
              label="Full Name"
              value={config.personal.fullName}
              onChange={(v) => updatePersonal('fullName', v)}
              placeholder="Demo: Enter your legal or full name"
            />
            <FieldInput
              label="Professional Name"
              value={config.personal.professionalName}
              onChange={(v) => updatePersonal('professionalName', v)}
              placeholder="Demo: Brand or studio display name (e.g. DMS Solution)"
            />
            <FieldInput
              label="Professional Title"
              value={config.personal.professionalTitle}
              onChange={(v) => updatePersonal('professionalTitle', v)}
              placeholder="Demo: Full-Stack Architect & Creative Technologist"
            />
            <FieldInput
              label="Short Tagline"
              value={config.personal.shortTagline}
              onChange={(v) => updatePersonal('shortTagline', v)}
              placeholder="Demo: Turning Ideas Into Digital Solutions."
            />
            <FieldInput
              label="Location (City / Region)"
              value={config.personal.location}
              onChange={(v) => updatePersonal('location', v)}
              placeholder="Demo: City, State"
            />
            <FieldInput
              label="Country"
              value={config.personal.country}
              onChange={(v) => updatePersonal('country', v)}
              placeholder="Demo: Country"
            />
            <FieldInput
              label="Email Address"
              type="email"
              value={config.personal.email}
              onChange={(v) => updatePersonal('email', v)}
              placeholder="Demo: name@domain.com"
            />
            <FieldInput
              label="Phone Number"
              value={config.personal.phone}
              onChange={(v) => updatePersonal('phone', v)}
              placeholder="Demo: +1 (555) 000-0000"
            />
            <FieldInput
              label="WhatsApp Number"
              value={config.personal.whatsapp}
              onChange={(v) => updatePersonal('whatsapp', v)}
              placeholder="Demo: +1 555 000 0000"
            />
            <FieldInput
              label="Years of Experience"
              value={config.personal.yearsOfExperience}
              onChange={(v) => updatePersonal('yearsOfExperience', v)}
              placeholder="Demo: 5+ Years"
            />
            <div className="md:col-span-2">
              <FieldInput
                label="Professional Availability"
                value={config.personal.availability}
                onChange={(v) => updatePersonal('availability', v)}
                placeholder="Demo: Available for Q1 2027 engineering engagements"
              />
            </div>
          </div>

          <div className="space-y-5">
            <FieldTextarea
              label="About Me"
              rows={3}
              value={config.personal.aboutMe}
              onChange={(v) => updatePersonal('aboutMe', v)}
              placeholder="Demo: Write a concise introduction about yourself and your engineering focus..."
            />
            <FieldTextarea
              label="Detailed Biography"
              rows={5}
              value={config.personal.detailedBiography}
              onChange={(v) => updatePersonal('detailedBiography', v)}
              placeholder="Demo: Share your full story, technical background, and leadership philosophy..."
            />
          </div>
        </section>
      )}

      {/* SECTION B: SOCIAL MEDIA LINKS */}
      {showSection('socials') && (
        <section className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Section B: Social Media Links
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              All fields are optional. Public website icons only appear for links you provide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FieldInput
              label="Facebook Profile URL"
              type="url"
              value={config.socials.facebookProfile}
              onChange={(v) => updateSocial('facebookProfile', v)}
              placeholder="https://facebook.com/username"
            />
            <FieldInput
              label="Facebook Page URL"
              type="url"
              value={config.socials.facebookPage}
              onChange={(v) => updateSocial('facebookPage', v)}
              placeholder="https://facebook.com/yourpage"
            />
            <FieldInput
              label="YouTube Channel URL"
              type="url"
              value={config.socials.youtubeChannel}
              onChange={(v) => updateSocial('youtubeChannel', v)}
              placeholder="https://youtube.com/@channel"
            />
            <FieldInput
              label="YouTube Video URL"
              type="url"
              value={config.socials.youtubeVideo}
              onChange={(v) => updateSocial('youtubeVideo', v)}
              placeholder="https://youtube.com/watch?v=..."
            />
            <FieldInput
              label="WhatsApp Direct Chat URL"
              type="url"
              value={config.socials.whatsappChat}
              onChange={(v) => updateSocial('whatsappChat', v)}
              placeholder="https://wa.me/15550000000"
            />
            <FieldInput
              label="Instagram Profile URL"
              type="url"
              value={config.socials.instagram}
              onChange={(v) => updateSocial('instagram', v)}
              placeholder="https://instagram.com/username"
            />
            <FieldInput
              label="LinkedIn Profile URL"
              type="url"
              value={config.socials.linkedin}
              onChange={(v) => updateSocial('linkedin', v)}
              placeholder="https://linkedin.com/in/username"
            />
            <FieldInput
              label="GitHub Profile URL"
              type="url"
              value={config.socials.github}
              onChange={(v) => updateSocial('github', v)}
              placeholder="https://github.com/username"
            />
            <FieldInput
              label="TikTok Profile URL"
              type="url"
              value={config.socials.tiktok}
              onChange={(v) => updateSocial('tiktok', v)}
              placeholder="https://tiktok.com/@username"
            />
            <FieldInput
              label="Telegram URL"
              type="url"
              value={config.socials.telegram}
              onChange={(v) => updateSocial('telegram', v)}
              placeholder="https://t.me/username"
            />
            <FieldInput
              label="X / Twitter URL"
              type="url"
              value={config.socials.twitterX}
              onChange={(v) => updateSocial('twitterX', v)}
              placeholder="https://x.com/username"
            />
            <FieldInput
              label="Personal Website URL"
              type="url"
              value={config.socials.personalWebsite}
              onChange={(v) => updateSocial('personalWebsite', v)}
              placeholder="https://yourdomain.com"
            />
          </div>
        </section>
      )}

      {/* SECTION C: PROFESSIONAL INFORMATION */}
      {showSection('professional') && (
        <section className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-8">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Section C: Professional Information
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Define your profession, mission, vision, career history, education, certifications,
              achievements, and working process.
            </p>
          </div>

          <div className="space-y-5">
            <FieldInput
              label="Main Profession"
              value={config.professional.mainProfession}
              onChange={(v) => updateProfessional('mainProfession', v)}
              placeholder="Demo: Principal Software Engineer & Digital Product Architect"
            />
            <FieldTextarea
              label="Professional Introduction"
              rows={4}
              value={config.professional.introduction}
              onChange={(v) => updateProfessional('introduction', v)}
              placeholder="Demo: Describe your engineering philosophy and core areas of specialization..."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FieldTextarea
                label="My Mission"
                rows={4}
                value={config.professional.mission}
                onChange={(v) => updateProfessional('mission', v)}
                placeholder="Demo: What your work aims to deliver for clients..."
              />
              <FieldTextarea
                label="My Vision"
                rows={4}
                value={config.professional.vision}
                onChange={(v) => updateProfessional('vision', v)}
                placeholder="Demo: Long-term impact and standards you build toward..."
              />
            </div>
          </div>

          {/* Work Experience Repeater */}
          <RepeaterBlock<WorkExperienceItem>
            title="Work Experience"
            emptyText="No work experience entries added yet."
            addLabel="Add Experience"
            items={config.professional.workExperience}
            onAdd={() =>
              updateProfessional('workExperience', [
                ...config.professional.workExperience,
                { id: genId(), role: '', company: '', period: '', location: '', description: '' },
              ])
            }
            onRemove={(id) =>
              updateProfessional(
                'workExperience',
                config.professional.workExperience.filter((x) => x.id !== id)
              )
            }
            renderItem={(item, update) => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FieldInput
                  label="Role / Position"
                  value={item.role}
                  onChange={(v) => update({ ...item, role: v })}
                  placeholder="Demo: Senior Full-Stack Engineer"
                />
                <FieldInput
                  label="Company / Organization"
                  value={item.company}
                  onChange={(v) => update({ ...item, company: v })}
                  placeholder="Demo: Company Name"
                />
                <FieldInput
                  label="Period"
                  value={item.period}
                  onChange={(v) => update({ ...item, period: v })}
                  placeholder="Demo: 2023 – Present"
                />
                <FieldInput
                  label="Location"
                  value={item.location}
                  onChange={(v) => update({ ...item, location: v })}
                  placeholder="Demo: Remote / City"
                />
                <div className="md:col-span-2">
                  <FieldTextarea
                    label="Key Responsibilities & Impact"
                    rows={3}
                    value={item.description}
                    onChange={(v) => update({ ...item, description: v })}
                    placeholder="Demo: Describe your actual deliverables and technical impact..."
                  />
                </div>
              </div>
            )}
            onUpdateItem={(updated) =>
              updateProfessional(
                'workExperience',
                config.professional.workExperience.map((x) => (x.id === updated.id ? updated : x))
              )
            }
          />

          {/* Education Repeater */}
          <RepeaterBlock<EducationItem>
            title="Education"
            emptyText="No education entries added yet."
            addLabel="Add Education"
            items={config.professional.education}
            onAdd={() =>
              updateProfessional('education', [
                ...config.professional.education,
                { id: genId(), degree: '', institution: '', period: '', description: '' },
              ])
            }
            onRemove={(id) =>
              updateProfessional(
                'education',
                config.professional.education.filter((x) => x.id !== id)
              )
            }
            renderItem={(item, update) => (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FieldInput
                  label="Degree / Program"
                  value={item.degree}
                  onChange={(v) => update({ ...item, degree: v })}
                  placeholder="Demo: B.Sc. in Computer Science"
                />
                <FieldInput
                  label="Institution"
                  value={item.institution}
                  onChange={(v) => update({ ...item, institution: v })}
                  placeholder="Demo: University Name"
                />
                <FieldInput
                  label="Period"
                  value={item.period}
                  onChange={(v) => update({ ...item, period: v })}
                  placeholder="Demo: 2018 – 2022"
                />
                <div className="md:col-span-3">
                  <FieldInput
                    label="Notes / Honors (Optional)"
                    value={item.description}
                    onChange={(v) => update({ ...item, description: v })}
                    placeholder="Demo: Focus areas or thesis topic"
                  />
                </div>
              </div>
            )}
            onUpdateItem={(updated) =>
              updateProfessional(
                'education',
                config.professional.education.map((x) => (x.id === updated.id ? updated : x))
              )
            }
          />

          {/* Certifications Repeater */}
          <RepeaterBlock<CertificationItem>
            title="Certifications"
            emptyText="No certifications added yet."
            addLabel="Add Certification"
            items={config.professional.certifications}
            onAdd={() =>
              updateProfessional('certifications', [
                ...config.professional.certifications,
                { id: genId(), name: '', issuer: '', year: '', credentialUrl: '' },
              ])
            }
            onRemove={(id) =>
              updateProfessional(
                'certifications',
                config.professional.certifications.filter((x) => x.id !== id)
              )
            }
            renderItem={(item, update) => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FieldInput
                  label="Certification Name"
                  value={item.name}
                  onChange={(v) => update({ ...item, name: v })}
                  placeholder="Demo: AWS Certified Solutions Architect"
                />
                <FieldInput
                  label="Issuing Organization"
                  value={item.issuer}
                  onChange={(v) => update({ ...item, issuer: v })}
                  placeholder="Demo: Amazon Web Services"
                />
                <FieldInput
                  label="Year"
                  value={item.year}
                  onChange={(v) => update({ ...item, year: v })}
                  placeholder="Demo: 2025"
                />
                <FieldInput
                  label="Credential URL (Optional)"
                  type="url"
                  value={item.credentialUrl}
                  onChange={(v) => update({ ...item, credentialUrl: v })}
                  placeholder="https://..."
                />
              </div>
            )}
            onUpdateItem={(updated) =>
              updateProfessional(
                'certifications',
                config.professional.certifications.map((x) => (x.id === updated.id ? updated : x))
              )
            }
          />

          {/* Achievements Repeater */}
          <RepeaterBlock<AchievementItem>
            title="Professional Achievements"
            emptyText="No achievements added yet."
            addLabel="Add Achievement"
            items={config.professional.achievements}
            onAdd={() =>
              updateProfessional('achievements', [
                ...config.professional.achievements,
                { id: genId(), title: '', metric: '', year: '', description: '' },
              ])
            }
            onRemove={(id) =>
              updateProfessional(
                'achievements',
                config.professional.achievements.filter((x) => x.id !== id)
              )
            }
            renderItem={(item, update) => (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FieldInput
                  label="Achievement Title"
                  value={item.title}
                  onChange={(v) => update({ ...item, title: v })}
                  placeholder="Demo: Award or Milestone Title"
                />
                <FieldInput
                  label="Metric / Outcome (Optional)"
                  value={item.metric}
                  onChange={(v) => update({ ...item, metric: v })}
                  placeholder="Demo: 99.98% Uptime"
                />
                <FieldInput
                  label="Year"
                  value={item.year}
                  onChange={(v) => update({ ...item, year: v })}
                  placeholder="Demo: 2025"
                />
                <div className="md:col-span-3">
                  <FieldInput
                    label="Description"
                    value={item.description}
                    onChange={(v) => update({ ...item, description: v })}
                    placeholder="Demo: Concise context for this achievement"
                  />
                </div>
              </div>
            )}
            onUpdateItem={(updated) =>
              updateProfessional(
                'achievements',
                config.professional.achievements.map((x) => (x.id === updated.id ? updated : x))
              )
            }
          />

          {/* Working Process Repeater */}
          <RepeaterBlock<WorkingProcessStep>
            title="Working Process"
            emptyText="No working process steps added yet."
            addLabel="Add Process Step"
            items={config.professional.workingProcess}
            onAdd={() =>
              updateProfessional('workingProcess', [
                ...config.professional.workingProcess,
                {
                  id: genId(),
                  stepNumber: String(config.professional.workingProcess.length + 1).padStart(2, '0'),
                  title: '',
                  description: '',
                },
              ])
            }
            onRemove={(id) =>
              updateProfessional(
                'workingProcess',
                config.professional.workingProcess.filter((x) => x.id !== id)
              )
            }
            renderItem={(item, update) => (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <FieldInput
                  label="Step #"
                  value={item.stepNumber}
                  onChange={(v) => update({ ...item, stepNumber: v })}
                  placeholder="01"
                />
                <div className="md:col-span-3">
                  <FieldInput
                    label="Step Title"
                    value={item.title}
                    onChange={(v) => update({ ...item, title: v })}
                    placeholder="Demo: Discovery & Architecture"
                  />
                </div>
                <div className="md:col-span-4">
                  <FieldInput
                    label="Step Description"
                    value={item.description}
                    onChange={(v) => update({ ...item, description: v })}
                    placeholder="Demo: Explain what happens during this stage of delivery..."
                  />
                </div>
              </div>
            )}
            onUpdateItem={(updated) =>
              updateProfessional(
                'workingProcess',
                config.professional.workingProcess.map((x) => (x.id === updated.id ? updated : x))
              )
            }
          />
        </section>
      )}

      {/* SECTION G: CONTACT INFORMATION */}
      {showSection('contact') && (
        <section className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Section G: Contact Information
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Configure your public business contact details and inquiry routing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FieldInput
              label="Contact Email"
              type="email"
              value={config.contact.contactEmail}
              onChange={(v) => updateContact('contactEmail', v)}
              placeholder="Demo: contact@dmssolution.com"
            />
            <FieldInput
              label="Business Phone"
              value={config.contact.businessPhone}
              onChange={(v) => updateContact('businessPhone', v)}
              placeholder="Demo: +1 555 000 0000"
            />
            <FieldInput
              label="WhatsApp Contact"
              value={config.contact.whatsappContact}
              onChange={(v) => updateContact('whatsappContact', v)}
              placeholder="Demo: +1 555 000 0000"
            />
            <FieldInput
              label="Business Address"
              value={config.contact.businessAddress}
              onChange={(v) => updateContact('businessAddress', v)}
              placeholder="Demo: Street, City, Country"
            />
            <FieldInput
              label="Contact Form Recipient (Private Admin Reference)"
              type="email"
              value={config.contact.recipientEmail}
              onChange={(v) => updateContact('recipientEmail', v)}
              placeholder="Demo: inbox@dmssolution.com"
            />
            <FieldInput
              label="Preferred Contact Method"
              value={config.contact.preferredMethod}
              onChange={(v) => updateContact('preferredMethod', v)}
              placeholder="Demo: Email or WhatsApp"
            />
            <div className="md:col-span-2">
              <FieldInput
                label="Business Hours"
                value={config.contact.businessHours}
                onChange={(v) => updateContact('businessHours', v)}
                placeholder="Demo: Monday – Friday, 9:00 AM – 6:00 PM"
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-300">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

export function FieldTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-300">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

function RepeaterBlock<T extends { id: string }>({
  title,
  emptyText,
  addLabel,
  items,
  onAdd,
  onRemove,
  renderItem,
  onUpdateItem,
}: {
  title: string;
  emptyText: string;
  addLabel: string;
  items: T[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  renderItem: (item: T, update: (next: T) => void) => React.ReactNode;
  onUpdateItem: (item: T) => void;
}) {
  return (
    <div className="pt-4 border-t border-slate-800 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-base font-semibold text-white">{title}</h3>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-blue-500/40 bg-blue-600/15 hover:bg-blue-600/25 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{addLabel}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 py-2">{emptyText}</p>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-[#070B19] p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  Entry {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
              {renderItem(item, onUpdateItem)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
