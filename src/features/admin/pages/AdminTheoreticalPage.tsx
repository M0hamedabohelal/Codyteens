import React, { useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing/model/PricingContext';
import { Unit, Lesson } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { UnitModal } from '@/features/admin/components/UnitModal';
import { LessonModal } from '@/features/admin/components/LessonModal';
import { ConfirmationDialog } from '@/shared/ui/ConfirmationDialog';
import {
  Plus,
  Edit2,
  Trash2,
  FileText,
  HelpCircle,
  ChevronDown,
  Layers,
  Clock,
  Lock,
  Unlock,
  CalendarRange
} from 'lucide-react';

const TERM_SECTIONS: Array<{ id: string; label: string }> = [
  { id: 'sem-1', label: 'الترم الأول' },
  { id: 'sem-2', label: 'الترم الثاني' }
];

export const AdminTheoreticalPage: React.FC = () => {
  const {
    units,
    addUnit,
    updateUnit,
    deleteUnit,
    addLesson,
    updateLesson,
    deleteLesson,
    resetCurriculumToDefaults
  } = useCurriculum();

  // Selected Grade filter
  const [selectedGradeId, setSelectedGradeId] = useState<string>('grade-2');
  const { activeSemester, isTerm2Locked, refresh: refreshPricing } = usePricing();
  const [termSaving, setTermSaving] = useState(false);

  const handleSwitchActiveSemester = async (nextSemester: 'sem-1' | 'sem-2') => {
    if (termSaving || nextSemester === activeSemester) return;
    setTermSaving(true);
    try {
      const res = await fetch('/api/admin/term', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ activeSemester: nextSemester }),
      });
      if (res.ok) {
        await refreshPricing();
      }
    } finally {
      setTermSaving(false);
    }
  };

  // Modals state
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [targetUnitForLesson, setTargetUnitForLesson] = useState<Unit | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'unit' | 'lesson';
    id: string;
    title: string;
  } | null>(null);

  const [expandedUnitId, setExpandedUnitId] = useState<string>(units[0]?.id || '');

  // Filtered units
  const filteredUnits = units.filter(u => u.gradeId === selectedGradeId);

  const handleSaveUnit = (unitData: {
    title: string;
    description: string;
    gradeId: string;
    semesterId: string;
    unitNumber: number;
  }) => {
    if (editingUnit) {
      updateUnit(editingUnit.id, unitData);
    } else {
      addUnit(unitData);
    }
    setEditingUnit(null);
  };

  const handleSaveLesson = (lessonData: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>) => {
    if (editingLesson) {
      updateLesson(editingLesson.id, lessonData);
    } else if (targetUnitForLesson) {
      addLesson(targetUnitForLesson.id, lessonData);
    }
    setEditingLesson(null);
    setTargetUnitForLesson(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'unit') {
      deleteUnit(deleteConfirm.id);
    } else {
      deleteLesson(deleteConfirm.id);
    }
    setDeleteConfirm(null);
  };

  const renderUnitCard = (unit: Unit) => {
    const isExpanded = expandedUnitId === unit.id;

    return (
      <div
        key={unit.id}
        className="bg-white rounded-2xl border border-brand-border overflow-hidden shadow-soft transition-all"
      >
        {/* Unit Bar */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-brand-surface border-b border-brand-border/60">
          <div
            onClick={() => setExpandedUnitId(isExpanded ? '' : unit.id)}
            className="flex items-center gap-3 cursor-pointer flex-1"
          >
            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 text-brand-primary font-black text-sm flex items-center justify-center shrink-0">
              {unit.unitNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-brand-primary">الوحدة {unit.unitNumber}</span>
                <span className="text-xs text-textMuted">• {unit.lessons.length} دروس</span>
              </div>
              <h3 className="text-base font-bold text-brand-navy">{unit.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                setTargetUnitForLesson(unit);
                setEditingLesson(null);
                setLessonModalOpen(true);
              }}
              className="text-xs py-1 px-2.5"
            >
              إضافة درس
            </Button>

            <button
              onClick={() => {
                setEditingUnit(unit);
                setUnitModalOpen(true);
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-brand-primary hover:bg-slate-100 transition-colors"
              title="تعديل بيانات الوحدة"
            >
              <Edit2 className="w-4 h-4" />
            </button>

            <button
              onClick={() =>
                setDeleteConfirm({
                  type: 'unit',
                  id: unit.id,
                  title: unit.title
                })
              }
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="حذف الوحدة"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setExpandedUnitId(isExpanded ? '' : unit.id)}
              className={`p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Lessons Expanded Table */}
        {isExpanded && (
          <div className="p-4 sm:p-6 bg-slate-50/60 divide-y divide-brand-border/60">
            {unit.lessons.length === 0 ? (
              <p className="text-xs text-textMuted text-center py-4">
                لا توجد دروس مضافة في هذه الوحدة بعد. انقر على "إضافة درس" لإضافة الدرس الأول.
              </p>
            ) : (
              unit.lessons.map(lesson => (
                <div
                  key={lesson.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/80 px-3 rounded-xl transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {lesson.lessonNumber}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-brand-navy">
                        {lesson.title}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-textMuted mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {lesson.durationMinutes} دقيقة
                        </span>
                        <span className="flex items-center gap-1 truncate max-w-xs">
                          <FileText className="w-3 h-3 text-brand-purple" />
                          {lesson.pdfTitle}
                        </span>
                        <span className="flex items-center gap-1">
                          <HelpCircle className="w-3 h-3 text-brand-yellow" />
                          {lesson.questions.length} أسئلة
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      onClick={() => {
                        setEditingLesson(lesson);
                        setTargetUnitForLesson(unit);
                        setLessonModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-brand-primary hover:bg-slate-100 transition-colors"
                      title="تعديل الدرس"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() =>
                        setDeleteConfirm({
                          type: 'lesson',
                          id: lesson.id,
                          title: lesson.title
                        })
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="حذف الدرس"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1">
          <Badge variant="primary" size="sm">إدارة المحتوى النظري</Badge>
          <h1 className="text-xl sm:text-2xl font-black text-brand-navy">
            المنهج النظري (الوحدات والدروس)
          </h1>
          <p className="text-xs text-textSecondary">
            هيكلية المنهج: الصف الدراسي ← الفصل ← الوحدات الأربعة ← الدروس ومواد الـ PDF والفيديو
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={resetCurriculumToDefaults}
            className="text-xs"
          >
            استعادة الافتراضي
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingUnit(null);
              setUnitModalOpen(true);
            }}
          >
            إضافة وحدة جديدة
          </Button>
        </div>
      </div>

      {/* Grade Selector Switcher */}
      <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-brand-border dark:border-slate-800 w-fit text-xs font-bold">
        <button
          onClick={() => setSelectedGradeId('grade-1')}
          className={`px-4 py-2 rounded-xl transition-all ${
            selectedGradeId === 'grade-1'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'text-textMuted hover:text-brand-navy'
          }`}
        >
          الصف الأول الثانوي
        </button>
        <button
          onClick={() => setSelectedGradeId('grade-2')}
          className={`px-4 py-2 rounded-xl transition-all ${
            selectedGradeId === 'grade-2'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'text-textMuted hover:text-brand-navy'
          }`}
        >
          الصف الثاني الثانوي
        </button>
      </div>

      {/* Units list: Grade 1 grouped by Term 1/Term 2 (with Term lock toggle), Grade 2 unified */}
      {selectedGradeId === 'grade-1' ? (
        <div className="space-y-6">
          {/* Active Semester Toggle for Grade 1 */}
          <Card padding="md" className="border border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={isTerm2Locked ? 'warning' : 'success'} size="sm">
                    {isTerm2Locked ? 'الوضع الحالي: الترم الأول (الترم الثاني مقفول)' : 'الوضع الحالي: الترم الثاني مفتوح'}
                  </Badge>
                </div>
                <p className="text-xs text-textSecondary">
                  {isTerm2Locked
                    ? 'جميع وحدات ودروس وامتحانات الترم الثاني والمسار العملي للترم الثاني مقفولة تلقائياً عن طلاب الصف الأول.'
                    : 'جميع وحدات وامتحانات الترم الثاني متاحة حالياً للطلاب المشتركين.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant={activeSemester === 'sem-1' ? 'primary' : 'outline'}
                  size="sm"
                  disabled={termSaving}
                  icon={<Lock className="w-3.5 h-3.5" />}
                  onClick={() => handleSwitchActiveSemester('sem-1')}
                >
                  الترم الأول (قفل التاني)
                </Button>
                <Button
                  variant={activeSemester === 'sem-2' ? 'primary' : 'outline'}
                  size="sm"
                  disabled={termSaving}
                  icon={<Unlock className="w-3.5 h-3.5" />}
                  onClick={() => handleSwitchActiveSemester('sem-2')}
                >
                  الترم الثاني (فتح التاني)
                </Button>
              </div>
            </div>
          </Card>

          {filteredUnits.length === 0 ? (
            <Card padding="lg" className="border border-brand-border text-center py-10">
              <p className="text-sm text-textMuted">لا توجد وحدات دراسية مسجلة لهذا الصف حالياً.</p>
            </Card>
          ) : (
            TERM_SECTIONS.map(term => {
              const termUnits = filteredUnits.filter(u => u.semesterId === term.id);
              const termClosed = term.id === 'sem-2' && isTerm2Locked;

              return (
                <div key={term.id} className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-base font-black text-brand-navy flex items-center gap-2">
                      <CalendarRange className="w-4.5 h-4.5 text-brand-primary" />
                      <span>{term.label}</span>
                      {termClosed && (
                        <Badge variant="warning" size="sm" icon={<Lock className="w-3 h-3" />}>
                          مقفول عن الطلاب حالياً
                        </Badge>
                      )}
                    </h3>
                    <span className="text-[11px] font-bold text-textMuted">
                      {termUnits.length > 0 ? `${termUnits.length} وحدات دراسية` : 'لا توجد وحدات'}
                    </span>
                  </div>

                  {termUnits.length > 0 ? (
                    termUnits.map(renderUnitCard)
                  ) : (
                    <div className="p-6 rounded-xl border border-dashed border-brand-border text-center">
                      <p className="text-xs text-textMuted">
                        لا توجد وحدات في هذا الترم — أضف وحدة جديدة واختر الفصل الدراسي المناسب.
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-200 font-bold">
            <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>منهج الصف الثاني الثانوي كاملاً (على بعضه بالوحدات المتصلة — بدون تقسيم فصول دراسية).</span>
          </div>

          {filteredUnits.length === 0 ? (
            <Card padding="lg" className="border border-brand-border text-center py-10">
              <p className="text-sm text-textMuted">لا توجد وحدات دراسية مسجلة لهذا الصف حالياً.</p>
            </Card>
          ) : (
            <div className="space-y-3">{filteredUnits.map(renderUnitCard)}</div>
          )}
        </div>
      )}

      {/* Modals */}
      <UnitModal
        isOpen={unitModalOpen}
        onClose={() => {
          setUnitModalOpen(false);
          setEditingUnit(null);
        }}
        onSave={handleSaveUnit}
        initialUnit={editingUnit}
        defaultGradeId={selectedGradeId}
      />

      <LessonModal
        isOpen={lessonModalOpen}
        onClose={() => {
          setLessonModalOpen(false);
          setEditingLesson(null);
          setTargetUnitForLesson(null);
        }}
        onSave={handleSaveLesson}
        initialLesson={editingLesson}
        unitTitle={targetUnitForLesson?.title}
      />

      <ConfirmationDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
        title={deleteConfirm?.type === 'unit' ? 'تأكيد حذف الوحدة' : 'تأكيد حذف الدرس'}
        message={`هل أنت متأكد من حذف "${deleteConfirm?.title}"؟ لن يتمكن الطلاب من الوصول إليها لاحقاً.`}
        confirmLabel="نعم، حذف"
        isDestructive
      />
    </div>
  );
};

