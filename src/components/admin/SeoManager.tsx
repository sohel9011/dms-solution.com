import { SiteConfig } from '../../types/portfolio';
import { ImageUploadField } from './ImageUploadField';
import { FieldInput, FieldTextarea } from './ProfileSetupWizard';

export function SeoManager({
  config,
  onChange,
}: {
  config: SiteConfig;
  onChange: (next: SiteConfig) => void;
}) {
  const s = config.seo;

  const updateSeo = (key: keyof SiteConfig['seo'], val: string) => {
    onChange({
      ...config,
      seo: { ...s, [key]: val },
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">SEO & Social Share Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure search engine metadata, OpenGraph preview imagery, and canonical details.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 sm:p-8 space-y-6">
        <FieldInput
          label="SEO Meta Title"
          value={s.metaTitle}
          onChange={(v) => updateSeo('metaTitle', v)}
          placeholder="DMS Solution — Turning Ideas Into Digital Solutions"
        />
        <FieldTextarea
          label="SEO Meta Description"
          rows={3}
          value={s.metaDescription}
          onChange={(v) => updateSeo('metaDescription', v)}
          placeholder="Describe your portfolio and web engineering services for search engines..."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FieldInput
            label="Keywords (Comma-Separated)"
            value={s.keywords}
            onChange={(v) => updateSeo('keywords', v)}
            placeholder="web development, software architecture, DMS Solution"
          />
          <FieldInput
            label="X / Twitter Handle"
            value={s.twitterHandle}
            onChange={(v) => updateSeo('twitterHandle', v)}
            placeholder="@dmssolution"
          />
          <div className="md:col-span-2">
            <FieldInput
              label="Canonical URL"
              type="url"
              value={s.canonicalUrl}
              onChange={(v) => updateSeo('canonicalUrl', v)}
              placeholder="https://yourdomain.com"
            />
          </div>
        </div>

        <ImageUploadField
          label="OpenGraph Social Share Image"
          value={s.ogImageUrl}
          onChange={(url) => updateSeo('ogImageUrl', url)}
          folder="seo"
          aspectClass="w-36 h-20"
        />
      </div>

      {/* Live Search Preview */}
      <div className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-2">
        <p className="text-xs font-medium text-slate-400">Search Engine Result Preview</p>
        <p className="text-xs text-emerald-400 truncate">
          {s.canonicalUrl || 'https://dmssolution.app'}
        </p>
        <p className="text-lg font-medium text-blue-400 truncate">
          {s.metaTitle || 'DMS Solution — Turning Ideas Into Digital Solutions'}
        </p>
        <p className="text-sm text-slate-300 line-clamp-2">
          {s.metaDescription || 'Turning Ideas Into Digital Solutions.'}
        </p>
      </div>
    </div>
  );
}
