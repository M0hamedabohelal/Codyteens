import React, { useState } from 'react';
import { CalendarRange, Layers, Lock, Plus, Unlock } from 'lucide-react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing/model/PricingContext';
import { Lesson, Unit } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { UnitModal } from '@/features/admin/components/UnitModal';
import { LessonModal } from '@/features/admin/components/LessonModal';
import { ConfirmationDialog } from '@/shared/ui/ConfirmationDialog';
import { AdminUnitAccordionCard } from '@/features/admin/components/theoretical/AdminUnitAccordionCard';

const TERM_SECTIONS: Array<{ id: string; label: string }> = [
  { id: 'sem-1', label: 'الترم الأول' },
  { id: 'sem-2', label: 'الترم الثاني' },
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
    resetCurriculumToDefaults,
  } = useCurriculum();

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
      if (res.ok) await refreshPricing();
    } finally {
      setTermSaving(false);
    }
  };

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

  const filteredUnits = units.filter((u) => u.gradeId === selectedGradeId);

  const handleSaveUnit = (unitData: {
    title: string;
    description: string;
    gradeId: string;
    semesterId: string;
    unitNumber: number;
  }) => {
    if (editingUnit) updateUnit(editingUnit.id, unitData);
    else addUnit(unitData);
    setEditingUnit(null);
  };

  const handleSaveLesson = (lessonData: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>) => {
    if (editingLesson) updateLesson(editingLesson.id, lessonData);
    else if (targetUnitForLesson) addLesson(targetUnitForLesson.id, lessonData);
    setEditingLesson(null);
    setTargetUnitForLesson(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'unit') deleteUnit(deleteConfirm.id);
    else deleteLesson(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  const renderCard = (unit: Unit) => (
    <AdminUnitAccordionCard
      key={unit.id}
      unit={unit}
      isExpanded={expandedUnitId === unit.id}
      onToggleExpand={setExpandedUnitId}
      onAddLesson={(u) => {
        setTargetUnitForLesson(u);
        setEditingLesson(null);
        setLessonModalOpen(true);
      }}
      onEditUnit={(u) => {
        setEditingUnit(u);
        setUnitModalOpen(true);
      }}
      onDeleteUnit={(u) => setDeleteConfirm({ type: 'unit', id: u.id, title: u.title })}
      onEditLesson={(u, l) => {
        setEditingLesson(l);
        setTargetUnitForLesson(u);
        setLessonModalOpen(true);
      }}
      onDeleteLesson={(l) => setDeleteConfirm({ type: 'lesson', id: l.id, title: l.title })}
    />
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1">
          <Badge variant="primary" size="sm">
            إدارة المحتوى النظري
          </Badge>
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

      <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-brand-border dark:border-slate-800 w-fit text-xs font-bold">
        {(
          [
            ['grade-1', 'الصف الأول الثانوي'],
            ['grade-2', 'الصف الثاني الثانوي'],
          ] as const
        ).map(([gId, label]) => (
          <button
            key={gId}
            onClick={() => setSelectedGradeId(gId)}
            className={`px-4 py-2 rounded-xl transition-all ${
              selectedGradeId === gId
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-textMuted hover:text-brand-navy'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {selectedGradeId === 'grade-1' ? (
        <div className="space-y-6">
          <Card
            padding="md"
            className="border border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Badge variant={isTerm2Locked ? 'warning' : 'success'} size="sm">
                  {isTerm2Locked
                    ? 'الوضع الحالي: الترم الأول (الترم الثاني مقفول)'
                    : 'الوضع الحالي: الترم الثاني مفتوح'}
                </Badge>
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
            TERM_SECTIONS.map((term) => {
              const termUnits = filteredUnits.filter((u) => u.semesterId === term.id);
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
                    termUnits.map(renderCard)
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
            <span>
              منهج الصف الثاني الثانوي كاملاً (على بعضه بالوحدات المتصلة — بدون تقسيم فصول دراسية).
            </span>
          </div>

          {filteredUnits.length === 0 ? (
            <Card padding="lg" className="border border-brand-border text-center py-10">
              <p className="text-sm text-textMuted">لا توجد وحدات دراسية مسجلة لهذا الصف حالياً.</p>
            </Card>
          ) : (
            <div className="space-y-3">{filteredUnits.map(renderCard)}</div>
          )}
        </div>
      )}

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
