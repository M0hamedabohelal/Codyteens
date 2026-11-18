import React, { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Camera, RotateCcw, CheckCircle2, Mail, User as UserIcon } from 'lucide-react';

export interface SettingsPageProps {
  onNavigate: (path: string, param?: string) => void;
}

const AVATAR_SIZE = 256;

/** Resize + crop the chosen image to a square data URL (keeps localStorage small) */
const fileToAvatarDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('صورة غير صالحة'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة الصورة'));
          return;
        }
        // Center-crop to a square, then scale
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
};

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const flashSaved = () => {
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const handleSaveProfile = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('لا يمكن ترك الاسم فارغاً');
      return;
    }
    setNameError(null);
    updateUser({ name: trimmed });
    flashSaved();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      updateUser({ avatar: dataUrl });
      flashSaved();
    } catch (err) {
      setNameError(err instanceof Error ? err.message : 'تعذر تغيير الصورة');
    } finally {
      setAvatarBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAvatarReset = () => {
    updateUser({
      avatar: ''
    });
    flashSaved();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[{ label: 'الإعدادات', active: true }]}
        onHomeClick={() => onNavigate('/dashboard')}
      />

      {/* Page Header */}
      <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <Badge variant="primary" size="sm">تخصيص حسابك</Badge>
        <h1 className="text-2xl sm:text-3xl font-black text-brand-navy mt-2">
          الإعدادات
        </h1>
      </div>

      {/* Account Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-brand-navy flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-brand-primary" />
          <span>الحساب</span>
        </h2>

        <Card padding="lg" className="bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800">
          <div className="space-y-8">
            {/* Profile Picture */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.name}
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-[#315BEF]/15 dark:ring-sky-400/15 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1C276A] to-[#2563EB] text-white flex items-center justify-center text-2xl font-black ring-4 ring-[#315BEF]/15 dark:ring-sky-400/15 shrink-0 shadow-sm select-none">
                  {user?.role === 'admin' ? 'أ.د' : (user?.name ? user.name.slice(0, 2) : 'ط')}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-brand-navy">الصورة الشخصية</h3>
                <p className="text-xs text-textMuted">
                  بصيغة JPG أو PNG، يتم اقتصاصها تلقائياً إلى مربع
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Camera className="w-4 h-4" />}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarBusy}
                  >
                    {avatarBusy ? 'جاري المعالجة...' : 'تغيير الصورة'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<RotateCcw className="w-3.5 h-3.5" />}
                    onClick={handleAvatarReset}
                    className="text-textMuted"
                  >
                    الصورة الافتراضية
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t border-brand-border/60 dark:border-slate-800" />

            {/* Name */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] sm:items-end gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-navy block" htmlFor="settings-name">
                  الاسم الكامل
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={name}
                  onChange={e => {
                    setName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm bg-brand-secondaryBg/50 dark:bg-slate-800/60 border text-brand-navy dark:text-white focus:outline-none focus:ring-2 transition-all ${
                    nameError
                      ? 'border-rose-400 focus:ring-rose-300/50'
                      : 'border-brand-border dark:border-slate-700 focus:ring-brand-primary/30 focus:border-brand-primary/50'
                  }`}
                  placeholder="اكتب اسمك هنا"
                />
                {nameError && <p className="text-[11px] text-rose-600">{nameError}</p>}
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveProfile}
                icon={<CheckCircle2 className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                حفظ الاسم
              </Button>
            </div>

            <div className="border-t border-brand-border/60 dark:border-slate-800" />

            {/* Email (read-only) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-navy block" htmlFor="settings-email">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-textMuted absolute right-4 top-1/2 -translate-y-1/2" />
                <input
                  id="settings-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-2.5 pr-11 rounded-xl text-sm bg-slate-100 dark:bg-slate-800/40 border border-brand-border dark:border-slate-700 text-textMuted cursor-not-allowed"
                />
              </div>
              <p className="text-[11px] text-textMuted">
                البريد الإلكتروني مرتبط بحسابك الدراسي ولا يمكن تعديله
              </p>
            </div>

            {/* Saved flash */}
            <div className="flex justify-end min-h-[20px]">
              {savedFlash && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green animate-fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  تم حفظ التغييرات بنجاح
                </span>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
