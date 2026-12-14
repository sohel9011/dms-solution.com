import {
  BackgroundStyleChoice,
  FontChoice,
  SectionToggles,
  SiteConfig,
} from '../../types/portfolio';
import { ImageUploadField } from './ImageUploadField';
import { FieldInput, FieldTextarea } from './ProfileSetupWizard';

interface AppearanceManagerProps {
  config: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

const SECTION_LABELS: { key: keyof SectionToggles; label: string }[] = [
  { key: 'hero', label: 'Hero Section' },
  { key: 'about', label: 'About Me' },
  { key: 'introduction', label: 'Professional Introduction' },
  { key: 'skills', label: 'My Skills' },
  { key: 'services', label: 'My Services' },
  { key: 'featuredProjects', label: 'Featured Projects' },
  { key: 'portfolioGallery', label: 'Complete Portfolio Gallery' },
  { key: 'experience', label: 'Experience, Education & Certs' },
  { key: 'workingProcess', label: 'Working Process' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'contact', label: 'Contact Me' },
  { key: 'socials', label: 'Social Media Links' },
];

export function AppearanceManager({ config, onChange }: AppearanceManagerProps) {
  const c = config.customization;

  const updateCustom = <K extends keyof SiteConfig['customization']>(
    key: K,
    val: SiteConfig['customization'][K]
  ) => {
    onChange({
      ...config,
      customization: { ...c, [key]: val },
    });
  };

  const toggleSection = (key: keyof SectionToggles) => {
    updateCustom('sections', {
      ...c.sections,
      [key]: !c.sections[key],
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Section H: Website Customization & Appearance
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Customize branding, logos, color palette, typography, motion, and visible website
          sections.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageUploadField
            label="Website Logo Upload"
            value={c.logoUrl}
            onChange={(url) => updateCustom('logoUrl', url)}
            folder="branding"
          />
          <ImageUploadField
            label="Favicon Upload"
            value={c.faviconUrl}
            onChange={(url) => updateCustom('faviconUrl', url)}
            folder="branding"
            aspectClass="w-14 h-14"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FieldInput
            label="Website Title"
            value={c.siteTitle}
            onChange={(v) => updateCustom('siteTitle', v)}
            placeholder="DMS Solution"
          />
          <FieldInput
            label="Footer Copyright Text"
            value={c.footerCopyright}
            onChange={(v) => updateCustom('footerCopyright', v)}
            placeholder="© 2026 DMS Solution. All rights reserved."
          />
        </div>

        <FieldTextarea
          label="Website Description"
          rows={2}
          value={c.siteDescription}
          onChange={(v) => updateCustom('siteDescription', v)}
          placeholder="Turning Ideas Into Digital Solutions."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Main Theme Color</label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                value={c.primaryColor}
                onChange={(e) => updateCustom('primaryColor', e.target.value)}
                className="w-10 h-10 rounded-lg border border-slate-700 bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={c.primaryColor}
                onChange={(e) => updateCustom('primaryColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-700/80 bg-[#050814] text-xs font-mono text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Accent Color</label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                value={c.accentColor}
                onChange={(e) => updateCustom('accentColor', e.target.value)}
                className="w-10 h-10 rounded-lg border border-slate-700 bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={c.accentColor}
                onChange={(e) => updateCustom('accentColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-700/80 bg-[#050814] text-xs font-mono text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Background Style</label>
            <select
              value={c.backgroundStyle}
              onChange={(e) =>
                updateCustom('backgroundStyle', e.target.value as BackgroundStyleChoice)
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white"
            >
              <option value="midnight-mesh">Midnight Navy Mesh</option>
              <option value="obsidian-grid">Obsidian Architectural Grid</option>
              <option value="aurora-navy">Aurora Deep Navy</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Font Selection</label>
            <select
              value={c.fontSelection}
              onChange={(e) => updateCustom('fontSelection', e.target.value as FontChoice)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white"
            >
              <option value="outfit-jakarta">Outfit + Plus Jakarta Sans</option>
              <option value="bricolage-dm">Bricolage Grotesque + DM Sans</option>
              <option value="playfair-jakarta">Playfair Display + Plus Jakarta</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-8 pt-4 border-t border-slate-800">
          <label className="inline-flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={c.animationsEnabled}
              onChange={(e) => updateCustom('animationsEnabled', e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-blue-600"
            />
            <span>Enable Scroll & Gradient Animations</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={c.customCursorEnabled}
              onChange={(e) => updateCustom('customCursorEnabled', e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-blue-600"
            />
            <span>Enable Desktop Custom Cursor Halo</span>
          </label>
        </div>
      </section>

      {/* Enable or Disable Sections */}
      <section className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Enable or Disable Website Sections
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Control which sections appear on the public portfolio. Empty sections are also hidden
            automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SECTION_LABELS.map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-800 bg-[#050814] cursor-pointer hover:border-slate-700"
            >
              <span className="text-sm text-slate-200">{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(c.sections[item.key])}
                onChange={() => toggleSection(item.key)}
                className="rounded border-slate-600 bg-slate-900 text-blue-600"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
