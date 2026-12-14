import React, { useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteService, saveService } from '../../lib/firestoreService';
import { ServiceItem, ServiceStatus } from '../../types/portfolio';
import { AVAILABLE_ICON_NAMES, ResolveIcon } from '../IconResolver';
import { ImageUploadField } from './ImageUploadField';
import { FieldInput, FieldTextarea } from './ProfileSetupWizard';

export function ServicesManager({ services }: { services: ServiceItem[] }) {
  const { refreshAdmin, refreshPublic, pushToast } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{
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
  }>({
    name: '',
    mediaType: 'icon',
    icon: 'Globe',
    imageUrl: '',
    description: '',
    details: '',
    startingPrice: '',
    status: 'Active',
    order: services.length + 1,
    isPublished: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      mediaType: 'icon',
      icon: 'Globe',
      imageUrl: '',
      description: '',
      details: '',
      startingPrice: '',
      status: 'Active',
      order: services.length + 1,
      isPublished: true,
    });
  };

  const startEdit = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setForm({
      name: svc.name,
      mediaType: svc.mediaType || 'icon',
      icon: svc.icon || 'Globe',
      imageUrl: svc.imageUrl || '',
      description: svc.description,
      details: svc.details,
      startingPrice: svc.startingPrice,
      status: svc.status,
      order: svc.order,
      isPublished: svc.isPublished,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      pushToast('error', 'Service Name is required.');
      return;
    }
    setSaving(true);
    try {
      await saveService(form, editingId || undefined);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', editingId ? 'Service updated.' : 'Service added.');
      resetForm();
    } catch {
      pushToast('error', 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteService(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      if (editingId === id) resetForm();
      pushToast('success', 'Service deleted.');
    } catch {
      pushToast('error', 'Failed to delete service.');
    }
  };

  const togglePublish = async (svc: ServiceItem) => {
    try {
      await saveService({ ...svc, isPublished: !svc.isPublished }, svc.id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', !svc.isPublished ? 'Service published.' : 'Service unpublished.');
    } catch {
      pushToast('error', 'Could not update service visibility.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Section E: Services Management
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure service offerings with icons or custom images, scope details, pricing, and
          availability status.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            {editingId ? 'Edit Service' : 'Add New Service'}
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
          <div className="md:col-span-2">
            <FieldInput
              label="Service Name"
              value={form.name}
              onChange={(v) => setForm((p) => ({ ...p, name: v }))}
              placeholder="Demo: Full-Stack Web Application Engineering"
            />
          </div>
          <FieldInput
            label="Starting Price (Optional)"
            value={form.startingPrice}
            onChange={(v) => setForm((p) => ({ ...p, startingPrice: v }))}
            placeholder="Demo: From $2,500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Visual Type</label>
            <div className="flex items-center gap-1 p-1 rounded-xl border border-slate-700/80 bg-[#050814]">
              {(['icon', 'image'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, mediaType: mode }))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    form.mediaType === mode
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Service Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({ ...p, status: e.target.value as ServiceStatus }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {(['Active', 'Available', 'Limited', 'Paused'] as ServiceStatus[]).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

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

        {form.mediaType === 'icon' ? (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Service Icon</label>
            <div className="flex items-center gap-2 max-w-sm">
              <div className="w-10 h-10 rounded-xl border border-slate-700 bg-[#050814] flex items-center justify-center text-cyan-300 shrink-0">
                <ResolveIcon name={form.icon} className="w-5 h-5" />
              </div>
              <select
                value={form.icon}
                onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {AVAILABLE_ICON_NAMES.map((iconName) => (
                  <option key={iconName} value={iconName}>
                    {iconName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <ImageUploadField
            label="Service Image Upload"
            value={form.imageUrl}
            onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
            folder="services"
          />
        )}

        <FieldTextarea
          label="Service Description"
          rows={2}
          value={form.description}
          onChange={(v) => setForm((p) => ({ ...p, description: v }))}
          placeholder="Demo: Concise summary of what this service delivers..."
        />

        <FieldTextarea
          label="Service Details & Deliverables"
          rows={4}
          value={form.details}
          onChange={(v) => setForm((p) => ({ ...p, details: v }))}
          placeholder="Demo: Detailed breakdown of architecture, deliverables, and support..."
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
              className="rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
            />
            <span>Published on public portfolio</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Service' : 'Add Service'}</span>
          </button>
        </div>
      </form>

      {/* Services List */}
      <div className="rounded-2xl border border-slate-800 bg-[#0A1024] overflow-hidden">
        {services.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No services configured yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-semibold text-white truncate">{svc.name}</h3>
                    {svc.startingPrice && (
                      <span className="text-xs font-mono text-cyan-300 tabular-nums">
                        {svc.startingPrice}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {svc.status} · {svc.isPublished ? 'Published' : 'Draft'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(svc)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                    aria-label={svc.isPublished ? 'Unpublish service' : 'Publish service'}
                  >
                    {svc.isPublished ? (
                      <Eye className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(svc)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                    aria-label="Edit service"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(svc.id)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-rose-950/60 text-rose-400 cursor-pointer"
                    aria-label="Delete service"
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
