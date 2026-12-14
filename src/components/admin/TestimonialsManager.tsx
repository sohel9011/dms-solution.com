import React, { useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteTestimonial, saveTestimonial } from '../../lib/firestoreService';
import { TestimonialItem } from '../../types/portfolio';
import { ImageUploadField } from './ImageUploadField';
import { FieldInput, FieldTextarea } from './ProfileSetupWizard';

export function TestimonialsManager({ testimonials }: { testimonials: TestimonialItem[] }) {
  const { refreshAdmin, refreshPublic, pushToast } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    authorName: '',
    role: '',
    organization: '',
    quote: '',
    outcome: '',
    avatarUrl: '',
    isPublished: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      authorName: '',
      role: '',
      organization: '',
      quote: '',
      outcome: '',
      avatarUrl: '',
      isPublished: true,
    });
  };

  const startEdit = (t: TestimonialItem) => {
    setEditingId(t.id);
    setForm({
      authorName: t.authorName,
      role: t.role,
      organization: t.organization,
      quote: t.quote,
      outcome: t.outcome,
      avatarUrl: t.avatarUrl,
      isPublished: t.isPublished,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.authorName.trim() || !form.quote.trim()) {
      pushToast('error', 'Author Name and Quote are required.');
      return;
    }
    setSaving(true);
    try {
      await saveTestimonial(form, editingId || undefined);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', editingId ? 'Testimonial updated.' : 'Testimonial added.');
      resetForm();
    } catch {
      pushToast('error', 'Failed to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTestimonial(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      if (editingId === id) resetForm();
      pushToast('success', 'Testimonial deleted.');
    } catch {
      pushToast('error', 'Failed to delete testimonial.');
    }
  };

  const togglePublish = async (t: TestimonialItem) => {
    try {
      await saveTestimonial({ ...t, isPublished: !t.isPublished }, t.id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', !t.isPublished ? 'Testimonial published.' : 'Testimonial unpublished.');
    } catch {
      pushToast('error', 'Could not update testimonial visibility.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Verified Testimonials</h1>
        <p className="text-sm text-slate-400 mt-1">
          The Testimonials section remains hidden on your public website until you add and publish
          real client endorsements.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            {editingId ? 'Edit Testimonial' : 'Add Real Testimonial'}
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
            label="Client Full Name"
            value={form.authorName}
            onChange={(v) => setForm((p) => ({ ...p, authorName: v }))}
            placeholder="Demo: Client Name"
          />
          <FieldInput
            label="Role / Title"
            value={form.role}
            onChange={(v) => setForm((p) => ({ ...p, role: v }))}
            placeholder="Demo: Founder / CTO"
          />
          <FieldInput
            label="Company / Organization"
            value={form.organization}
            onChange={(v) => setForm((p) => ({ ...p, organization: v }))}
            placeholder="Demo: Company Name"
          />
        </div>

        <FieldInput
          label="Measurable Outcome (Optional)"
          value={form.outcome}
          onChange={(v) => setForm((p) => ({ ...p, outcome: v }))}
          placeholder="Demo: +45% faster checkout conversion"
        />

        <FieldTextarea
          label="Client Quote"
          rows={3}
          value={form.quote}
          onChange={(v) => setForm((p) => ({ ...p, quote: v }))}
          placeholder="Enter verified client feedback..."
        />

        <ImageUploadField
          label="Client Avatar (Optional)"
          value={form.avatarUrl}
          onChange={(url) => setForm((p) => ({ ...p, avatarUrl: url }))}
          folder="testimonials"
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
              className="rounded border-slate-600 bg-slate-900 text-blue-600"
            />
            <span>Published on public website</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>
              {saving ? 'Saving...' : editingId ? 'Update Testimonial' : 'Add Testimonial'}
            </span>
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-800 bg-[#0A1024] overflow-hidden">
        {testimonials.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No testimonials added yet. Public testimonials section is currently hidden.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {t.authorName}
                    {t.organization ? ` · ${t.organization}` : ''}
                  </p>
                  <p className="text-xs text-slate-400 line-clamp-2">{t.quote}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(t)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                    aria-label="Toggle testimonial publish"
                  >
                    {t.isPublished ? (
                      <Eye className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(t)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                    aria-label="Edit testimonial"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-rose-950/60 text-rose-400 cursor-pointer"
                    aria-label="Delete testimonial"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
