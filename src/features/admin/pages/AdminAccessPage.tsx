'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useCurriculum, mockGrades } from '@/features/curriculum';
import { usePricing } from '@/features/billing';
import { PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { adminControlService } from '@/services/adminControlService';
import { type AcademicSemesterId, isTermLockedForGrade } from '@/lib/academicTerm';
import {
  type AccessControlEntry,
  type AccessControlPolicy,
  type AccessOverrideMode,
  sanitizeAccessControlPolicy,
} from '@/lib/accessControl';
import {
  ShieldCheck,
  Lock,
  Unlock,
  SlidersHorizontal,
  Calendar,
  BookOpen,
  Code2,
  FileCheck2,
  Search,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';

type CategoryFilter = 'all' | 'overridden' | 'locked' | 'free_preview';

const MODE_OPTIONS: Array<{
  mode: AccessOverrideMode;
  label: string;
  activeClass: string;
}> = [
  {
    mode: 'default',
    label: 'افتراضي',
    activeClass:
      'bg-[var(--ink)] text-[var(--surface)] shadow-xs border-transparent',
  },
  {
    mode: 'free_preview',
    label: 'فتح مجاناً',
    activeClass:
      'bg-[var(--success)] text-white shadow-xs border-transparent',
  },
  {
    mode: 'locked',
    label: 'قفل يدوي',
    activeClass:
      'bg-amber-600 text-white shadow-xs border-transparent',
  },
];

function policySignature(policy: AccessControlPolicy): string {
  return JSON.stringify(
    sanitizeAccessControlPolicy({
      units: policy.units,
      tracks: policy.tracks,
      exams: policy.exams,
    })
  );
}

export const AdminAccessPage: React.FC = () => {
  const { units, programmingLanguages, cumulativeExams } = useCurriculum();
  const {
    activeSemester: publicSemester,
    accessPolicy: publicPolicy,
    refresh: refreshPricing,
  } = usePricing();

  const [policy, setPolicy] = useState<AccessControlPolicy>(() =>
    sanitizeAccessControlPolicy(publicPolicy)
  );
  const [savedPolicy, setSavedPolicy] = useState<AccessControlPolicy>(() =>
    sanitizeAccessControlPolicy(publicPolicy)
  );
  const [activeSemester, setActiveSemester] = useState<AcademicSemesterId>(publicSemester);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [termSaving, setTermSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [gradeFilter, setGradeFilter] = useState<'all' | 'grade-1' | 'grade-2'>('all');
  const [statusFilter, setStatusFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadFromServer = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminControlService.getAccessControl();
      const sanitized = sanitizeAccessControlPolicy(data.policy);
      setPolicy(sanitized);
      setSavedPolicy(sanitized);
      setActiveSemester(data.activeSemester);
    } catch {
      setFeedback({
        type: 'error',
        text: 'تعذر تحميل إعدادات القفل والفتح الحالية من الخادم.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFromServer();
  }, [loadFromServer]);

  const isDirty = useMemo(
    () => policySignature(policy) !== policySignature(savedPolicy),
    [policy, savedPolicy]
  );

  const overrideCounts = useMemo(() => {
    const entries = [
      ...Object.values(policy.units),
      ...Object.values(policy.tracks),
      ...Object.values(policy.exams),
    ];
    return {
      total: entries.length,
      locked: entries.filter(e => e.mode === 'locked').length,
      freePreview: entries.filter(e => e.mode === 'free_preview').length,
    };
  }, [policy]);

  const setSectionEntry = (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    mode: AccessOverrideMode,
    reason?: string
  ) => {
    setFeedback(null);
    setPolicy(prev => {
      const nextSection = { ...prev[section] };
      if (mode === 'default') {
        delete nextSection[id];
      } else {
        const cleanReason =
          reason !== undefined ? reason : nextSection[id]?.reason || '';
        nextSection[id] = cleanReason.trim()
          ? { mode, reason: cleanReason }
          : { mode };
      }
      return {
        ...prev,
        [section]: nextSection,
      };
    });
  };

  const setSectionReason = (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    reason: string
  ) => {
    setFeedback(null);
    setPolicy(prev => {
      const existing = prev[section][id];
      if (!existing || existing.mode === 'default') return prev;
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [id]: reason ? { mode: existing.mode, reason } : { mode: existing.mode },
        },
      };
    });
  };

  const handleSavePolicy = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminControlService.saveAccessControl(policy);
      const next = sanitizeAccessControlPolicy(res.policy);
      setPolicy(next);
      setSavedPolicy(next);
      await refreshPricing();
      setFeedback({
        type: 'success',
        text: 'تم حفظ وتطبيق إعدادات القفل والفتح على جميع صفحات الطلاب بنجاح.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ إعدادات الوصول.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = () => {
    setFeedback(null);
    setPolicy({ units: {}, tracks: {}, exams: {} });
  };

  const handleSwitchSemester = async (nextSemester: AcademicSemesterId) => {
    if (termSaving || nextSemester === activeSemester) return;
    setTermSaving(true);
    setFeedback(null);
    try {
      const res = await adminControlService.setActiveSemester(nextSemester);
      setActiveSemester(res.activeSemester);
      await refreshPricing();
      setFeedback({
        type: 'success',
        text:
          res.activeSemester === 'sem-1'
            ? 'تم تفعيل وضع الفصل الدراسي الأول (الترم الثاني مقفول تلقائياً للصف الأول).'
            : 'تم تفعيل وضع الفصل الدراسي الثاني (وحدات الترم الثاني مفتوحة للمشتركين).',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر تحديث الفصل الدراسي.',
      });
    } finally {
      setTermSaving(false);
    }
  };

  const applyQuickPreset = (preset: 'lock_g1_sem2' | 'open_term1_free' | 'open_python_free') => {
    setFeedback(null);
    setPolicy(prev => {
      const nextUnits = { ...prev.units };
      const nextTracks = { ...prev.tracks };

      if (preset === 'lock_g1_sem2') {
        for (const u of units.filter(item => item.gradeId === 'grade-1' && item.semesterId === 'sem-2')) {
          nextUnits[u.id] = {
            mode: 'locked',
            reason: 'محتوى الترم الثاني مغلق حالياً من قِبل الإدارة حتى بداية الفصل الثاني.',
          };
        }
      } else if (preset === 'open_term1_free') {
        for (const u of units.filter(
          item => item.gradeId === 'grade-1' && item.semesterId === 'sem-1'
        )) {
          nextUnits[u.id] = { mode: 'free_preview' };
        }
      } else if (preset === 'open_python_free') {
        nextTracks.python = { mode: 'free_preview' };
      }

      return { ...prev, units: nextUnits, tracks: nextTracks };
    });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilters = (
    itemGradeId: string,
    title: string,
    override: AccessControlEntry | undefined
  ): boolean => {
    if (gradeFilter !== 'all' && itemGradeId !== gradeFilter) return false;
    if (normalizedQuery && !title.toLowerCase().includes(normalizedQuery)) return false;
    const mode = override?.mode || 'default';
    if (statusFilter === 'overridden') return mode !== 'default';
    if (statusFilter === 'locked') return mode === 'locked';
    if (statusFilter === 'free_preview') return mode === 'free_preview';
    return true;
  };

  const filteredUnits = units.filter(u =>
    matchesFilters(u.gradeId, `${u.title} ${u.id}`, policy.units[u.id])
  );
  const filteredTracks = programmingLanguages.filter(l =>
    matchesFilters(l.gradeId, `${l.name} ${l.nameAr} ${l.id}`, policy.tracks[l.id])
  );
  const filteredExams = cumulativeExams.filter(e =>
    matchesFilters(e.gradeId, `${e.title} ${e.id}`, policy.exams[e.id])
  );

  const trackPriceMap = Object.fromEntries(
    PROGRAMMING_PRICING.tracks.map(t => [t.languageId, t.price])
  );

  const renderModeButtons = (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    currentMode: AccessOverrideMode
  ) => (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] shrink-0"
      role="group"
      aria-label={`حالة الوصول ${id}`}
    >
      {MODE_OPTIONS.map(opt => {
        const active = currentMode === opt.mode;
        return (
          <button
            key={opt.mode}
            type="button"
            onClick={() => setSectionEntry(section, id, opt.mode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
              active
                ? opt.activeClass
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/70'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
            <ShieldCheck className="w-4 h-4" />
            <span>صلاحيات المحتوى والتحكم المباشر</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">
            التحكم في القفل والفتح والإتاحة المجانية
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            تحكم فورياً في قفل أو فتح أي وحدة دراسية، مسار برمجي، أو اختبار تراكمي. حالة «قفل يدوي» تغلق المحتوى عن جميع الطلاب فوراً، وحالة «فتح مجاناً» تفتحه للجميع دون الحاجة لاشتراك.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            onClick={loadFromServer}
            disabled={loading || saving}
          >
            تحديث الحالة
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={handleResetAll}
            disabled={saving || overrideCounts.total === 0}
          >
            إرجاع الكل للافتراضي
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            onClick={handleSavePolicy}
            disabled={saving || !isDirty}
          >
            {saving ? 'جاري الحفظ...' : isDirty ? 'حفظ وتطبيق التغييرات' : 'محفوظ ومطبق'}
          </Button>
        </div>
      </div>

      {/* Feedback Notice */}
      {feedback && (
        <div
          className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm font-bold ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--success)]'
              : 'bg-red-500/10 border-red-500/30 text-[var(--danger)]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Summary Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">التخصيصات النشطة</span>
            <span className="text-2xl font-black text-[var(--ink)]">{overrideCounts.total}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">مقفول يدوياً من الإدارة</span>
            <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{overrideCounts.locked}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">مفتوح مجاناً للجميع</span>
            <span className="text-2xl font-black text-[var(--success)]">{overrideCounts.freePreview}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/12 text-[var(--success)] flex items-center justify-center">
            <Unlock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Global Academic Semester Switch (Grade 1) + Quick Presets */}
      <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-black text-[var(--ink)]">
              <Calendar className="w-4 h-4 text-[var(--primary)]" />
              <span>الفصل الدراسي المفعل (للصف الأول الثانوي)</span>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              عند اختيار «الترم الأول»، يتم قفل وحدات ومسارات الترم الثاني تلقائياً (إلا إذا فتحت وحدة معينة يدوياً أدناه بوضع «فتح مجاناً»).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              variant={activeSemester === 'sem-1' ? 'primary' : 'outline'}
              size="sm"
              disabled={termSaving}
              onClick={() => handleSwitchSemester('sem-1')}
            >
              الترم الأول (غلق الترم 2)
            </Button>
            <Button
              variant={activeSemester === 'sem-2' ? 'primary' : 'outline'}
              size="sm"
              disabled={termSaving}
              onClick={() => handleSwitchSemester('sem-2')}
            >
              الترم الثاني (فتح الترمين)
            </Button>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[var(--ink-muted)] ml-1">إجراءات سريعة:</span>
          <button
            type="button"
            onClick={() => applyQuickPreset('open_term1_free')}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-alt)] hover:bg-[var(--primary-soft)] text-xs font-bold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
          >
            فتح وحدات الترم الأول مجاناً (أولى)
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset('lock_g1_sem2')}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-alt)] hover:bg-amber-500/15 text-xs font-bold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
          >
            قفل يدوي لوحدات الترم الثاني (أولى)
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset('open_python_free')}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-alt)] hover:bg-emerald-500/15 text-xs font-bold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
          >
            فتح مسار Python مجاناً
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'grade-1', 'grade-2'] as const).map(g => {
            const label =
              g === 'all'
                ? 'جميع الصفوف'
                : mockGrades.find(x => x.id === g)?.name || g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  gradeFilter === g
                    ? 'bg-[var(--primary)] text-white dark:text-slate-950 border-transparent'
                    : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}

          <div className="h-5 w-px bg-[var(--line)] mx-1 hidden sm:block" />

          {(
            [
              { id: 'all', label: 'كل الحالات' },
              { id: 'overridden', label: 'المعدّلة فقط' },
              { id: 'locked', label: 'مقفولة' },
              { id: 'free_preview', label: 'مجانية للجميع' },
            ] as const
          ).map(st => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                statusFilter === st.id
                  ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent'
                  : 'bg-transparent text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الوحدة أو المسار..."
            className="w-full pr-9 pl-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)]"
          />
        </div>
      </div>

      {/* 1. Curriculum Units Control */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-[var(--ink)] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--primary)]" />
            <span>الوحدات الدراسية (المنهج النظري)</span>
            <Badge variant="muted" size="sm">{filteredUnits.length}</Badge>
          </h2>
        </div>

        <div className="space-y-3">
          {filteredUnits.map(unit => {
            const entry = policy.units[unit.id];
            const mode: AccessOverrideMode = entry?.mode || 'default';
            const autoTermLocked = isTermLockedForGrade(unit.gradeId, unit.semesterId, activeSemester);
            const gradeLabel = mockGrades.find(g => g.id === unit.gradeId)?.badge || unit.gradeId;

            return (
              <div
                key={unit.id}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="primary" size="sm">الوحدة {unit.unitNumber}</Badge>
                      <Badge variant="purple" size="sm">{gradeLabel}</Badge>
                      {unit.gradeId === 'grade-1' && (
                        <Badge variant="muted" size="sm">
                          {unit.semesterId === 'sem-2' ? 'الترم الثاني' : 'الترم الأول'}
                        </Badge>
                      )}
                      {mode === 'locked' ? (
                        <Badge variant="warning" size="sm" icon={<Lock className="w-3 h-3" />}>
                          مغلقة يدوياً من الإدارة
                        </Badge>
                      ) : mode === 'free_preview' ? (
                        <Badge variant="success" size="sm" icon={<Unlock className="w-3 h-3" />}>
                          مفتوحة مجاناً للجميع
                        </Badge>
                      ) : autoTermLocked ? (
                        <Badge variant="muted" size="sm" icon={<Lock className="w-3 h-3" />}>
                          مغلقة تلقائياً (الترم الثاني)
                        </Badge>
                      ) : (
                        <Badge variant="muted" size="sm">حسب اشتراك الطالب</Badge>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[var(--ink)]">{unit.title}</h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {unit.lessons.length} دروس + اختبار وحدة • المعرف:{' '}
                      <code dir="ltr" className="font-mono">{unit.id}</code>
                    </p>
                  </div>

                  {renderModeButtons('units', unit.id, mode)}
                </div>

                {mode === 'locked' && (
                  <div className="pt-2 border-t border-[var(--line)]/60">
                    <label className="block text-[11px] font-bold text-[var(--ink-muted)] mb-1">
                      رسالة الإغلاق التي تظهر للطالب (اختياري):
                    </label>
                    <input
                      type="text"
                      value={entry?.reason || ''}
                      onChange={e => setSectionReason('units', unit.id, e.target.value)}
                      maxLength={240}
                      placeholder="مثال: هذه الوحدة مغلقة مؤقتاً لحين مراجعة الدروس الأسبوع القادم."
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Practical Programming Tracks Control */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-[var(--ink)] flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[var(--accent)]" />
            <span>المسارات العملية ولغات البرمجة</span>
            <Badge variant="muted" size="sm">{filteredTracks.length}</Badge>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTracks.map(lang => {
            const entry = policy.tracks[lang.id];
            const mode: AccessOverrideMode = entry?.mode || 'default';
            const autoTermLocked = isTermLockedForGrade(lang.gradeId, lang.termId, activeSemester);
            const gradeLabel = mockGrades.find(g => g.id === lang.gradeId)?.badge || lang.gradeId;

            return (
              <div
                key={lang.id}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="purple" size="sm">{gradeLabel}</Badge>
                      {lang.gradeId === 'grade-1' && (
                        <Badge variant="muted" size="sm">
                          {lang.termId === 'term-2' ? 'الترم الثاني' : 'الترم الأول'}
                        </Badge>
                      )}
                      {mode === 'locked' ? (
                        <Badge variant="warning" size="sm">مغلق من الإدارة</Badge>
                      ) : mode === 'free_preview' ? (
                        <Badge variant="success" size="sm">مجاني للجميع</Badge>
                      ) : autoTermLocked ? (
                        <Badge variant="muted" size="sm">مغلق للترم الثاني</Badge>
                      ) : null}
                    </div>
                    {trackPriceMap[lang.id] && (
                      <span className="text-xs font-bold text-[var(--primary)]">
                        {trackPriceMap[lang.id]} ج.م
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-black text-[var(--ink)]" dir="ltr">
                    {lang.name} <span className="text-xs font-normal text-[var(--ink-muted)]">({lang.topics.length} موضوعات)</span>
                  </h3>

                  <div className="pt-1">
                    {renderModeButtons('tracks', lang.id, mode)}
                  </div>
                </div>

                {mode === 'locked' && (
                  <div className="pt-2 border-t border-[var(--line)]/60">
                    <input
                      type="text"
                      value={entry?.reason || ''}
                      onChange={e => setSectionReason('tracks', lang.id, e.target.value)}
                      maxLength={240}
                      placeholder="سبب إغلاق المسار (اختياري)..."
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Cumulative Exams Control */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-[var(--ink)] flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[var(--primary)]" />
            <span>الامتحانات التراكمية</span>
            <Badge variant="muted" size="sm">{filteredExams.length}</Badge>
          </h2>
        </div>

        <div className="space-y-3">
          {filteredExams.map(exam => {
            const entry = policy.exams[exam.id];
            const mode: AccessOverrideMode = entry?.mode || 'default';
            const autoTermLocked = isTermLockedForGrade(exam.gradeId, exam.semesterId, activeSemester);
            const gradeLabel = mockGrades.find(g => g.id === exam.gradeId)?.badge || exam.gradeId;

            return (
              <div
                key={exam.id}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="purple" size="sm">{gradeLabel}</Badge>
                      {exam.gradeId === 'grade-1' && (
                        <Badge variant="muted" size="sm">
                          {exam.semesterId === 'sem-2' ? 'الترم الثاني' : 'الترم الأول'}
                        </Badge>
                      )}
                      {mode === 'locked' ? (
                        <Badge variant="warning" size="sm">مغلق من الإدارة</Badge>
                      ) : mode === 'free_preview' ? (
                        <Badge variant="success" size="sm">مفتوح مجاناً للجميع</Badge>
                      ) : autoTermLocked ? (
                        <Badge variant="muted" size="sm">مغلق للترم الثاني</Badge>
                      ) : (
                        <Badge variant="muted" size="sm">حسب تسلسل الوحدات</Badge>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[var(--ink)]">{exam.title}</h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      يتطلب الوحدات: {exam.requiredUnitIds.join('، ')} • المعرف:{' '}
                      <code dir="ltr" className="font-mono">{exam.id}</code>
                    </p>
                  </div>

                  {renderModeButtons('exams', exam.id, mode)}
                </div>

                {mode === 'locked' && (
                  <div className="pt-2 border-t border-[var(--line)]/60">
                    <input
                      type="text"
                      value={entry?.reason || ''}
                      onChange={e => setSectionReason('exams', exam.id, e.target.value)}
                      maxLength={240}
                      placeholder="سبب إغلاق الاختبار التراكمي (اختياري)..."
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Sticky Save Floating Bar when dirty */}
      {isDirty && (
        <div className="fixed bottom-4 left-4 right-4 md:right-72 z-30 max-w-3xl mx-auto p-3.5 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-md border-2 border-[var(--primary)] shadow-nile-2 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-[var(--ink)]">
            يوجد تعديلات غير محفوظة على صلاحيات الوحدات والمسارات.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPolicy(savedPolicy)}
              disabled={saving}
            >
              تراجع
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              onClick={handleSavePolicy}
              disabled={saving}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الآن'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
