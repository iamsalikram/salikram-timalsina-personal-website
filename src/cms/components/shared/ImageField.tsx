import React, { useState } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { SafeImage } from '../../../components/ImageWithFallback/SafeImage';
import { useCms } from '../../CmsContext';
import { MediaPickerModal } from './MediaPickerModal';

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string, alt?: string) => void;
  folder?: string;
  allowClear?: boolean;
}

export function ImageField({
  label,
  value,
  onChange,
  folder = 'Uploads',
  allowClear = true,
}: ImageFieldProps) {
  const { uploadMedia } = useCms();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const uploaded = await uploadMedia(file, { folder });
      onChange(uploaded.url, uploaded.alt);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#071A3A] dark:text-[#D1E0FA]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-2.5 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E]">
        <div className="w-24 h-16 rounded-lg overflow-hidden bg-[#EAF2FE] dark:bg-[#10264D] border border-[#DCE8FB] dark:border-[#1B3562] shrink-0">
          {value ? (
            <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#6B7E9D]">
              <ImageIcon className="w-5 h-5" />
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2 min-w-0">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or https://... or pick from Media Library"
            className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs text-[#071A3A] dark:text-white focus:outline-none focus:border-[#0878F9]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EAF3FF] dark:bg-[#132B57] text-[#0878F9] dark:text-[#63AAFF] hover:bg-[#0878F9] hover:text-white dark:hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <ImageIcon className="w-3 h-3" />
              <span>Media Library</span>
            </button>

            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-[#071A3A] dark:text-white hover:border-[#0878F9] text-[11px] font-semibold cursor-pointer">
              <Upload className="w-3 h-3 text-[#0878F9]" />
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                disabled={uploading}
                onChange={handleFile}
                className="sr-only"
              />
            </label>

            {allowClear && value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
          {err && <p className="text-[11px] text-red-600 dark:text-red-400">{err}</p>}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        acceptKind="image"
        title={`Select ${label}`}
        onSelect={(item) => onChange(item.url, item.alt)}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
