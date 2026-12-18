import { useRef } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import Avatar from './Avatar';
import Button from './Button';
import { useToast } from '../../context/ToastContext';
import { resizeImage } from '../../utils/helpers';
import { useT } from '../../i18n';

export default function PhotoUpload({ name, value, onChange, size = 'lg' }) {
  const ref = useRef(null);
  const toast = useToast();
  const t = useT();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error(t('Unsupported file'), t('Please choose an image file.'));
    if (file.size > 5 * 1024 * 1024) return toast.error(t('Image too large'), t('Please choose an image under 5 MB.'));
    try {
      onChange(await resizeImage(file));
    } catch {
      toast.error(t('Could not read image'), t('Try a different file.'));
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar name={name || '?'} src={value} size={size} />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-white shadow-md ring-2 ring-white transition hover:bg-brand-700 dark:ring-slate-900"
          aria-label={t('Upload photo')}
        >
          <Camera className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="space-y-1.5">
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => ref.current?.click()}>
            {value ? t('Change photo') : t('Upload photo')}
          </Button>
          {value && (
            <Button size="sm" variant="ghost" icon={Trash2} onClick={() => onChange(null)}>
              {t('Remove')}
            </Button>
          )}
        </div>
        <p className="text-xs text-muted">{t('JPG or PNG, up to 5 MB. Initials are used otherwise.')}</p>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}
