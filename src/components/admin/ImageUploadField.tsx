import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { uploadMediaFile } from '../../lib/mediaService';
import { SafeImage } from '../SafeImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
  aspectClass?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'general',
  placeholder = 'https://... or upload an image',
  aspectClass = 'w-20 h-20',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { pushToast, refreshAdmin } = usePortfolio();
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaFile(file, folder);
      onChange(asset.url);
      await refreshAdmin();
      pushToast('success', `${label} uploaded.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-300">{label}</label>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div
          className={`${aspectClass} rounded-xl overflow-hidden border border-slate-700/80 bg-[#050814] shrink-0 flex items-center justify-center`}
        >
          {value ? (
            <SafeImage
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-500" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            inputMode="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-700/80 bg-[#050814] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/x-icon"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-rose-300 hover:bg-rose-950/50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
