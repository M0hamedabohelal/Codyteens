import React from 'react';
import { ChevronDown, Clock, Edit2, FileText, HelpCircle, Plus, Trash2 } from 'lucide-react';
import { Lesson, Unit } from '@/shared/types';
import { Button } from '@/shared/ui/forms/Button';

interface AdminUnitAccordionCardProps {
  unit: Unit;
  isExpanded: boolean;
  onToggleExpand: (unitId: string) => void;
  onAddLesson: (unit: Unit) => void;
  onEditUnit: (unit: Unit) => void;
  onDeleteUnit: (unit: Unit) => void;
  onEditLesson: (unit: Unit, lesson: Lesson) => void;
  onDeleteLesson: (lesson: Lesson) => void;
}

export const AdminUnitAccordionCard: React.FC<AdminUnitAccordionCardProps> = ({
  unit,
  isExpanded,
  onToggleExpand,
  onAddLesson,
  onEditUnit,
  onDeleteUnit,
  onEditLesson,
  onDeleteLesson,
}) => (
  <div className="bg-[var(--surface)] rounded-2xl border border-brand-border overflow-hidden shadow-soft transition-all">
    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-brand-surface border-b border-brand-border/60">
      <div className="flex items-center gap-3 flex-1">
        <div className="w-9 h-9 rounded-xl bg-brand-primary/10 text-brand-primary font-bold text-sm flex items-center justify-center shrink-0">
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
          onClick={() => onAddLesson(unit)}
          className="text-xs py-1 px-2.5"
        >
          إضافة درس
        </Button>

        <button
          onClick={() => onEditUnit(unit)}
          className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-brand-primary hover:bg-[var(--bg-alt)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
          title="تعديل بيانات الوحدة"
          aria-label="تعديل بيانات الوحدة"
        >
          <Edit2 className="w-4 h-4" />
        </button>

        <button
          onClick={() => onDeleteUnit(unit)}
          className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger)]/40"
          title="حذف الوحدة"
          aria-label="حذف الوحدة"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <button
          onClick={() => onToggleExpand(isExpanded ? '' : unit.id)}
          aria-expanded={isExpanded}
          aria-controls={`admin-unit-panel-${unit.id}`}
          aria-label={isExpanded ? 'طي الوحدة' : 'توسيع الوحدة'}
          className={`p-1.5 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-alt)] transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>
    </div>

    {isExpanded && (
      <div id={`admin-unit-panel-${unit.id}`} className="p-4 sm:p-6 bg-[var(--bg-alt)]/60 divide-y divide-brand-border/60">
        {unit.lessons.length === 0 ? (
          <p className="text-xs text-textMuted text-center py-4">
            لا توجد دروس مضافة في هذه الوحدة بعد. انقر على &quot;إضافة درس&quot; لإضافة الدرس الأول.
          </p>
        ) : (
          unit.lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--surface)]/80 px-3 rounded-xl transition-colors"
            >
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md bg-[var(--bg-alt)] text-[var(--ink-muted)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {lesson.lessonNumber}
                </span>
                <div>
                  <h4 className="text-sm font-bold text-brand-navy">{lesson.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-textMuted mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[var(--ink-muted)]" />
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
                  onClick={() => onEditLesson(unit, lesson)}
                  className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-brand-primary hover:bg-[var(--bg-alt)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                  title="تعديل الدرس"
                  aria-label={`تعديل الدرس: ${lesson.title}`}
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onDeleteLesson(lesson)}
                  className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger)]/40"
                  title="حذف الدرس"
                  aria-label={`حذف الدرس: ${lesson.title}`}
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
