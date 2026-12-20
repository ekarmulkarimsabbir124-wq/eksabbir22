import {useRef, useState, type ChangeEvent} from 'react';
import {ImageIcon, Trash2, Upload} from 'lucide-react';

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
  placeholder?: string;
}

export function AdminImageField({
  label,
  value,
  onChange,
  token,
  placeholder = 'https://... or /src/assets/images/...',
}: AdminImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Supported formats: PNG, JPG, WEBP, GIF.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be smaller than 4 MB.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({dataUrl}),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Upload failed.');
        return;
      }
      onChange(data.url);
    } catch {
      setError('Could not upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[12.5px] font-medium text-[#d4d4d4]">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#333333] bg-black">
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-5 w-5 text-[#666666]" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-[10px] border border-[#333333] bg-black px-3.5 py-2 text-[13.5px] text-white outline-none transition-colors placeholder:text-[#666666] focus:border-white"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#333333] px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:border-white disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#333333] px-3.5 py-1.5 text-[12.5px] text-[#b5b5b5] transition-colors hover:border-[#fca5a5] hover:text-[#fca5a5]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            )}
          </div>
          {error && <p className="text-[12px] text-[#fca5a5]">{error}</p>}
        </div>
      </div>
    </div>
  );
}
