import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Loader2, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteMediaAsset, uploadMediaFile } from '../../lib/mediaService';
import { MediaAsset } from '../../types/portfolio';
import { SafeImage } from '../SafeImage';

export function MediaManager({ media }: { media: MediaAsset[] }) {
  const { refreshAdmin, pushToast } = usePortfolio();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [folderFilter, setFolderFilter] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const folders = useMemo(() => {
    const unique = Array.from(new Set(media.map((m) => m.folder).filter(Boolean)));
    return ['All', ...unique];
  }, [media]);

  const filtered = useMemo(() => {
    if (folderFilter === 'All') return media;
    return media.filter((m) => m.folder === folderFilter);
  }, [media, folderFilter]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const f of files) {
        await uploadMediaFile(f, 'library');
      }
      await refreshAdmin();
      pushToast('success', `${files.length} file(s) uploaded to Media Library.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    try {
      await deleteMediaAsset(asset);
      await refreshAdmin();
      pushToast('success', 'Media asset deleted.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to delete media.');
    }
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      pushToast('info', 'Image path copied to clipboard.');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      pushToast('error', 'Failed to copy URL.');
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Image & Media Library</h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload, organize, copy URLs, and manage stored portfolio assets.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/x-icon"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload Images'}</span>
          </button>
        </div>
      </div>

      {folders.length > 2 && (
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-800 bg-[#0A1024] w-fit">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolderFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                folderFilter === f
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0A1024] p-12 text-center text-sm text-slate-400">
          No uploaded media files yet. Upload images here or directly from any Profile / Project
          field.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              className="rounded-2xl border border-slate-800 bg-[#0A1024] overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[4/3] bg-[#050814]">
                <SafeImage
                  src={asset.url}
                  alt={asset.originalName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{asset.originalName}</p>
                  <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                    {asset.folder} · {formatBytes(asset.size)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="p-1.5 rounded-lg hover:bg-rose-950/60 text-rose-400 cursor-pointer"
                    aria-label={`Delete ${asset.originalName}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
