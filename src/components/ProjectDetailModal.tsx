import { useEffect, useState } from 'react';
import { ExternalLink, Github, Calendar, User, X } from 'lucide-react';
import { ProjectItem, sanitizeHref } from '../types/portfolio';
import { SafeImage } from './SafeImage';

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    if (!project) return;
    setActiveImage(project.thumbnailUrl || project.screenshots[0] || '');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  const allImages = [
    ...(project.thumbnailUrl ? [project.thumbnailUrl] : []),
    ...project.screenshots.filter((s) => s !== project.thumbnailUrl),
  ];

  const liveHref = sanitizeHref(project.liveUrl);
  const sourceHref = sanitizeHref(project.sourceUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#080E21] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800/80 bg-[#080E21]/95 backdrop-blur-md">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-300 font-medium">{project.status}</span>
            </div>
            <h2
              id="project-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-white truncate mt-0.5"
            >
              {project.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-10 h-10 rounded-lg border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Gallery */}
        <div className="p-6 space-y-6">
          <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-800 bg-[#050814]">
            <SafeImage
              src={activeImage || '/src/assets/images/showcase_preview_web_1797256909562.jpg'}
              alt={`${project.name} preview`}
              fallbackTitle={project.name}
              className="w-full h-full object-cover"
            />
          </div>

          {allImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {allImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`shrink-0 w-24 h-16 rounded-lg overflow-hidden border transition-all ${
                    activeImage === imgUrl
                      ? 'border-cyan-400 ring-2 ring-cyan-400/30'
                      : 'border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${project.name} screenshot ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Meta & Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-800/80">
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300">
              {project.clientName ? (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span>{project.clientName}</span>
                </div>
              ) : null}
              {project.startDate || project.completionDate ? (
                <div className="flex items-center gap-2 tabular-nums">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>
                    {project.startDate || '—'}
                    {project.completionDate ? ` – ${project.completionDate}` : ''}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {liveHref ? (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
                  }}
                >
                  <span>View Live Website</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : null}
              {sourceHref ? (
                <a
                  href={sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>Source Code</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Descriptions */}
          <div className="space-y-4">
            {project.shortDescription ? (
              <p className="text-base text-slate-200 leading-relaxed font-medium">
                {project.shortDescription}
              </p>
            ) : null}
            {project.detailedDescription ? (
              <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {project.detailedDescription}
              </div>
            ) : null}
          </div>

          {/* Technologies */}
          {project.technologies.length > 0 && (
            <div className="pt-2 space-y-2.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-400">
                Technologies Used
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-cyan-300">
                {project.technologies.map((tech, idx) => (
                  <span key={`${tech}-${idx}`} className="inline-flex items-center gap-3">
                    <span>{tech}</span>
                    {idx < project.technologies.length - 1 && (
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
