import React, { useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteSkill, saveSkill } from '../../lib/firestoreService';
import { SkillItem } from '../../types/portfolio';
import { AVAILABLE_ICON_NAMES, ResolveIcon } from '../IconResolver';
import { FieldInput, FieldTextarea } from './ProfileSetupWizard';

export function SkillsManager({ skills }: { skills: SkillItem[] }) {
  const { refreshAdmin, refreshPublic, pushToast } = usePortfolio();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: '',
    level: 85,
    description: '',
    icon: 'Code2',
    order: skills.length + 1,
    isPublished: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      category: '',
      level: 85,
      description: '',
      icon: 'Code2',
      order: skills.length + 1,
      isPublished: true,
    });
  };

  const startEdit = (skill: SkillItem) => {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      level: skill.level,
      description: skill.description,
      icon: skill.icon || 'Code2',
      order: skill.order,
      isPublished: skill.isPublished,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      pushToast('error', 'Skill Name and Category are required.');
      return;
    }
    setSaving(true);
    try {
      await saveSkill(form, editingId || undefined);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', editingId ? 'Skill updated.' : 'Skill added.');
      resetForm();
    } catch {
      pushToast('error', 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSkill(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      if (editingId === id) resetForm();
      pushToast('success', 'Skill deleted.');
    } catch {
      pushToast('error', 'Failed to delete skill.');
    }
  };

  const togglePublish = async (skill: SkillItem) => {
    try {
      await saveSkill({ ...skill, isPublished: !skill.isPublished }, skill.id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', !skill.isPublished ? 'Skill published.' : 'Skill unpublished.');
    } catch {
      pushToast('error', 'Could not update skill visibility.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Section D: Skills Management
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Add, edit, categorize, and control visibility of your technical skills.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            {editingId ? 'Edit Skill' : 'Add New Skill'}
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
            label="Skill Name"
            value={form.name}
            onChange={(v) => setForm((p) => ({ ...p, name: v }))}
            placeholder="Demo: TypeScript / React"
          />
          <FieldInput
            label="Skill Category"
            value={form.category}
            onChange={(v) => setForm((p) => ({ ...p, category: v }))}
            placeholder="Demo: Frontend Engineering"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Skill Level ({form.level}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.level}
              onChange={(e) => setForm((p) => ({ ...p, level: Number(e.target.value) }))}
              className="w-full accent-blue-500 mt-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Skill Icon</label>
            <div className="flex items-center gap-2">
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

        <FieldTextarea
          label="Skill Description"
          rows={2}
          value={form.description}
          onChange={(v) => setForm((p) => ({ ...p, description: v }))}
          placeholder="Demo: Concise note about how you apply this skill..."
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
            <span>{saving ? 'Saving...' : editingId ? 'Update Skill' : 'Add Skill'}</span>
          </button>
        </div>
      </form>

      {/* Skills List */}
      <div className="rounded-2xl border border-slate-800 bg-[#0A1024] overflow-hidden">
        {skills.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No skills added yet. Use the form above to add your first skill.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl border border-slate-700 bg-[#050814] flex items-center justify-center text-cyan-300 shrink-0">
                    <ResolveIcon name={skill.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white truncate">{skill.name}</h3>
                      <span className="text-xs font-mono text-cyan-300 tabular-nums">
                        {skill.level}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {skill.category} · {skill.isPublished ? 'Published' : 'Draft'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(skill)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                    title={skill.isPublished ? 'Unpublish' : 'Publish'}
                    aria-label={skill.isPublished ? 'Unpublish skill' : 'Publish skill'}
                  >
                    {skill.isPublished ? (
                      <Eye className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(skill)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
                    aria-label="Edit skill"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(skill.id)}
                    className="p-2 rounded-lg border border-slate-700 hover:bg-rose-950/60 text-rose-400 cursor-pointer"
                    aria-label="Delete skill"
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
