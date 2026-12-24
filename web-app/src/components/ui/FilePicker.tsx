import { useRef, type ChangeEvent } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';
import { cn } from '../../utils/format';

export function FilePicker({
  label,
  accept,
  file,
  onChange,
  hint,
  error,
  required,
}: {
  label: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
  hint?: string;
  error?: string;
  required?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    onChange(selected);
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFile}
        className="hidden"
      />
      {file ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#FDB913]/50 bg-[#FFFBEB] px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-5 w-5 shrink-0 text-[#B47C00]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-red-600"
            aria-label="Remove selected file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex w-full flex-col items-center justify-center rounded-xl border border-dashed bg-slate-50/70 px-4 py-5 text-center transition hover:border-[#FDB913] hover:bg-[#FFFBEB]/50',
            error ? 'border-red-300' : 'border-slate-300'
          )}
        >
          <UploadCloud className="h-6 w-6 text-slate-400" />
          <span className="mt-1.5 text-sm font-medium text-slate-700">Click to upload</span>
          {hint && <span className="mt-0.5 text-xs text-slate-500">{hint}</span>}
        </button>
      )}
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
