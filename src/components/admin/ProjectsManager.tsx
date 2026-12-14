import React, { useRef, useState } from 'react';
import {
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteProject, saveProject } from '../../lib/firestoreService';
import { uploadMediaFile } from '../../lib/mediaService';
import { ProjectItem, ProjectStatus, sanitizeHref } from '../../types/portfolio';
import { SafeImage } from '../SafeImage';
import { ImageUploadField } from './ImageUploadField';
import { FieldInput, FieldTextarea } from './ProfileSetupWizard';

const PROJECT_STATUSES: ProjectStatus[] = [
  'Completed',
  'In Progress',
  'Under Development',
  'Coming Soon',
];

export function ProjectsManager({ projects }: { projects: ProjectItem[] }) {
  const { refreshAdmin, refreshPublic, pushToast } = usePortfolio();
  const multiScreenshotRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingScreenshots, setUploadingScreenshots] = useState(false);
  const [techInput, setTechInput] = useState('');
  const [screenshotUrlInput, setScreenshotUrlInput] = useState('');

  const [form, setForm] = useState<{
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
  }>({
    name: '',
    category: '',
    thumbnailUrl: '',
    screenshots: [],
    shortDescription: '',
    detailedDescription: '',
    technologies: [],
    liveUrl: '',
    sourceUrl: '',
    startDate: '',
    completionDate: '',
    clientName: '',
    status: 'Completed',
    featured: false,
    isPublished: true,
    order: projects.length + 1,
  });

  const resetForm = () => {
    setEditingId(null);
    setTechInput('');
    setScreenshotUrlInput('');
    setForm({
      name: '',
      category: '',
      thumbnailUrl: '',
      screenshots: [],
      shortDescription: '',
      detailedDescription: '',
      technologies: [],
      liveUrl: '',
      sourceUrl: '',
      startDate: '',
      completionDate: '',
      clientName: '',
      status: 'Completed',
      featured: false,
      isPublished: true,
      order: projects.length + 1,
    });
  };

  const startEdit = (proj: ProjectItem) => {
    setEditingId(proj.id);
    setForm({
      name: proj.name,
      category: proj.category,
      thumbnailUrl: proj.thumbnailUrl,
      screenshots: [...proj.screenshots],
      shortDescription: proj.shortDescription,
      detailedDescription: proj.detailedDescription,
      technologies: [...proj.technologies],
      liveUrl: proj.liveUrl,
      sourceUrl: proj.sourceUrl,
      startDate: proj.startDate,
      completionDate: proj.completionDate,
      clientName: proj.clientName,
      status: proj.status,
      featured: proj.featured,
      isPublished: proj.isPublished,
      order: proj.order,
    });
  };

  const handleMultiScreenshotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = 12 - form.screenshots.length;
    const toUpload = files.slice(0, remaining);
    if (toUpload.length === 0) {
      pushToast('error', 'Maximum 12 screenshots allowed per project.');
      return;
    }

    setUploadingScreenshots(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of toUpload) {
        const asset = await uploadMediaFile(file, 'projects');
        uploadedUrls.push(asset.url);
      }
      setForm((p) => ({
        ...p,
        screenshots: [...p.screenshots, ...uploadedUrls].slice(0, 12),
      }));
      await refreshAdmin();
      pushToast('success', `${uploadedUrls.length} screenshot(s) uploaded.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Screenshot upload failed.');
    } finally {
      setUploadingScreenshots(false);
      if (multiScreenshotRef.current) multiScreenshotRef.current.value = '';
    }
  };

  const addTech = () => {
    const clean = techInput.trim();
    if (!clean) return;
    if (form.technologies.includes(clean)) {
      setTechInput('');
      return;
    }
    setForm((p) => ({ ...p, technologies: [...p.technologies, clean].slice(0, 25) }));
    setTechInput('');
  };

  const addScreenshotUrl = () => {
    const clean = screenshotUrlInput.trim();
    if (!clean) return;
    setForm((p) => ({ ...p, screenshots: [...p.screenshots, clean].slice(0, 12) }));
    setScreenshotUrlInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      pushToast('error', 'Project Name and Category are required.');
      return;
    }
    setSaving(true);
    try {
      await saveProject(form, editingId || undefined);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', editingId ? 'Project updated.' : 'Project added.');
      resetForm();
    } catch {
      pushToast('error', 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      if (editingId === id) resetForm();
      pushToast('success', 'Project deleted.');
    } catch {
      pushToast('error', 'Failed to delete project.');
    }
  };

  const togglePublish = async (proj: ProjectItem) => {
    try {
      await saveProject({ ...proj, isPublished: !proj.isPublished }, proj.id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', !proj.isPublished ? 'Project published.' : 'Project unpublished.');
    } catch {
      pushToast('error', 'Could not update project visibility.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Section F: Portfolio Project Management
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Add, edit, publish, feature, and manage unlimited portfolio projects with screenshots and
          live links.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            {editingId ? 'Edit Project' : 'Create New Project'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldInput
            label="Project Name"
            value={form.name}
            onChange={(v) => setForm((p) => ({ ...p, name: v }))}
            placeholder="Demo: Enterprise Analytics Portal"
          />
          <FieldInput
            label="Project Category"
            value={form.category}
            onChange={(v) => setForm((p) => ({ ...p, category: v }))}
            placeholder="Demo: SaaS Web Application"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Project Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({ ...p, status: e.target.value as ProjectStatus }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ImageUploadField
          label="Project Thumbnail Upload"
          value={form.thumbnailUrl}
          onChange={(url) => setForm((p) => ({ ...p, thumbnailUrl: url }))}
          folder="projects"
          aspectClass="w-32 h-24"
        />

        {/* Multiple Screenshots Uploader */}
        <div className="space-y-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Multiple Project Screenshots ({form.screenshots.length}/12)
              </label>
              <p className="text-[11px] text-slate-500">
                Upload multiple screenshots or paste image URLs for the project detail gallery.
              </p>
            </div>
            <div>
              <input
                ref={multiScreenshotRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleMultiScreenshotUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingScreenshots}
                onClick={() => multiScreenshotRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 cursor-pointer disabled:opacity-60"
              >
                {uploadingScreenshots ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{uploadingScreenshots ? 'Uploading...' : 'Upload Screenshots'}</span>
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={screenshotUrlInput}
              onChange={(e) => setScreenshotUrlInput(e.target.value)}
              placeholder="Or paste screenshot image URL and click Add"
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={addScreenshotUrl}
              className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
            >
              Add URL
            </button>
          </div>

          {form.screenshots.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {form.screenshots.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative group aspect-[4/3] rounded-xl overflow-hidden border border-slate-700 bg-[#050814]"
                >
                  <SafeImage
                    src={url}
                    alt={`Screenshot ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        screenshots: p.screenshots.filter((_, i) => i !== idx),
                      }))
                    }
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Remove screenshot"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <FieldTextarea
          label="Short Description"
          rows={2}
          value={form.shortDescription}
          onChange={(v) => setForm((p) => ({ ...p, shortDescription: v }))}
          placeholder="Demo: Brief overview displayed on portfolio cards..."
        />

        <FieldTextarea
          label="Detailed Description"
          rows={5}
          value={form.detailedDescription}
          onChange={(v) => setForm((p) => ({ ...p, detailedDescription: v }))}
          placeholder="Demo: Full case study covering architecture, challenges, and technical implementation..."
        />

        {/* Technologies Used */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-300">
            Technologies Used ({form.technologies.length}/25)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTech();
                }
              }}
              placeholder="Demo: React, TypeScript, Node.js (press Enter or click Add)"
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={addTech}
              className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
            >
              Add Tech
            </button>
          </div>
          {form.technologies.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {form.technologies.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-700 bg-[#050814] text-xs text-slate-200"
                >
                  <span>{t}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        technologies: p.technologies.filter((x) => x !== t),
                      }))
                    }
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    aria-label={`Remove ${t}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldInput
            label="Live Website URL"
            type="url"
            value={form.liveUrl}
            onChange={(v) => setForm((p) => ({ ...p, liveUrl: v }))}
            placeholder="https://example.com"
          />
          <FieldInput
            label="Source Code URL"
            type="url"
            value={form.sourceUrl}
            onChange={(v) => setForm((p) => ({ ...p, sourceUrl: v }))}
            placeholder="https://github.com/username/repo"
          />
          <FieldInput
            label="Project Start Date"
            value={form.startDate}
            onChange={(v) => setForm((p) => ({ ...p, startDate: v }))}
            placeholder="Demo: Jan 2026"
          />
          <FieldInput
            label="Project Completion Date"
            value={form.completionDate}
            onChange={(v) => setForm((p) => ({ ...p, completionDate: v }))}
            placeholder="Demo: Mar 2026"
          />
          <FieldInput
            label="Client Name (Optional)"
            value={form.clientName}
            onChange={(v) => setForm((p) => ({ ...p, clientName: v }))}
            placeholder="Demo: Client or Internal Venture"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Display Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                className="rounded border-slate-600 bg-slate-900 text-blue-600"
              />
              <span>Published</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="rounded border-slate-600 bg-slate-900 text-blue-600"
              />
              <span>Featured Project</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}</span>
          </button>
        </div>
      </form>

      {/* Projects List */}
      <div className="rounded-2xl border border-slate-800 bg-[#0A1024] overflow-hidden">
        {projects.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No portfolio projects created yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {projects.map((proj) => {
              const liveHref = sanitizeHref(proj.liveUrl);
              return (
                <div
                  key={proj.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-700 bg-[#050814] shrink-0">
                      <SafeImage
                        src={proj.thumbnailUrl || proj.screenshots[0]}
                        alt={proj.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white truncate">{proj.name}</h3>
                        {proj.featured && <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {proj.category} · {proj.status} ·{' '}
                        {proj.isPublished ? 'Published' : 'Unpublished'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {liveHref && (
                      <a
                        href={liveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-cyan-300"
                        aria-label="Open live project"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => togglePublish(proj)}
                      className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                      aria-label={proj.isPublished ? 'Unpublish project' : 'Publish project'}
                    >
                      {proj.isPublished ? (
                        <Eye className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(proj)}
                      className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                      aria-label="Edit project"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(proj.id)}
                      className="p-2 rounded-lg border border-slate-700 hover:bg-rose-950/60 text-rose-400 cursor-pointer"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
