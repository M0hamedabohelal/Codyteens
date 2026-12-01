import React, { useState } from 'react';
import { CalendarRange, GraduationCap, Layers, Lock } from 'lucide-react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing/model/PricingContext';
import { Topic } from '@/shared/types';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { TopicModal } from '@/features/admin/components/TopicModal';
import { ConfirmationDialog } from '@/shared/ui/ConfirmationDialog';
import { AdminPracticalLanguageCard } from '@/features/admin/components/practical/AdminPracticalLanguageCard';

const TERM_LABELS: Record<string, string> = {
  'term-1': 'الترم الأول',
  'term-2': 'الترم الثاني',
};

const TERM_ORDER: Array<'term-1' | 'term-2'> = ['term-1', 'term-2'];

export const AdminPracticalPage: React.FC = () => {
  const { programmingLanguages, addTopic, updateTopic, deleteTopic, resetCurriculumToDefaults } =
    useCurriculum();

  const [selectedGrade, setSelectedGrade] = useState<string>('grade-1');
  const { isTerm2Locked } = usePricing();
  const [modalLangId, setModalLangId] = useState<string | null>(null);
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);

  const gradeLanguages = programmingLanguages.filter((l) => l.gradeId === selectedGrade);
  const modalLanguage = programmingLanguages.find((l) => l.id === modalLangId);

  const openAddTopic = (langId: string) => {
    setEditingTopic(null);
    setModalLangId(langId);
    setTopicModalOpen(true);
  };

  const openEditTopic = (langId: string, topic: Topic) => {
    setEditingTopic(topic);
    setModalLangId(langId);
    setTopicModalOpen(true);
  };

  const handleSaveTopic = (
    topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>,
  ) => {
    if (!modalLangId) return;
    if (editingTopic) updateTopic(editingTopic.id, topicData);
    else addTopic(modalLangId, topicData);
    setEditingTopic(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    deleteTopic(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">
            إدارة المسار العملي
          </Badge>
          <h1 className="text-xl sm:text-2xl font-black text-brand-navy dark:text-white">
            المسار العملي (اللغات والموضوعات)
          </h1>
          <p className="text-xs text-textSecondary">
            الهيكلية: الصف الدراسي ← الترم ← لغة البرمجة ← الموضوعات البرمجية ← أمثلة الكود ←
            الأسئلة التراكمية
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={resetCurriculumToDefaults} className="text-xs">
          استعادة الافتراضي
        </Button>
      </div>

      <div className="flex items-center gap-1 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-brand-border dark:border-slate-800 w-fit text-xs font-bold">
        {Object.values(GRADE_PRICING).map((grade) => (
          <button
            key={grade.gradeId}
            onClick={() => setSelectedGrade(grade.gradeId)}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              selectedGrade === grade.gradeId
                ? 'bg-brand-purple text-white shadow-sm'
                : 'text-textMuted hover:text-brand-navy dark:hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{grade.gradeName}</span>
          </button>
        ))}
      </div>

      {selectedGrade === 'grade-1' ? (
        TERM_ORDER.map((termId) => {
          const termLanguages = gradeLanguages.filter((l) => l.termId === termId);
          const termTopics = termLanguages.reduce((acc, l) => acc + l.topics.length, 0);
          const termClosed = termId === 'term-2' && isTerm2Locked;

          return (
            <div key={termId} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-base font-black text-brand-navy dark:text-white flex items-center gap-2">
                  <CalendarRange className="w-4.5 h-4.5 text-brand-purple" />
                  <span>{TERM_LABELS[termId]}</span>
                  {termClosed && (
                    <Badge variant="warning" size="sm" icon={<Lock className="w-3 h-3" />}>
                      مقفول عن الطلاب حالياً
                    </Badge>
                  )}
                </h3>
                <span className="text-[11px] font-bold text-textMuted">
                  {termLanguages.length > 0
                    ? `${termLanguages.map((l) => l.name).join(' + ')} — ${termTopics} موضوعات`
                    : 'لا توجد مسارات في هذا الترم'}
                </span>
              </div>

              {termLanguages.length > 0 ? (
                termLanguages.map((lang) => (
                  <AdminPracticalLanguageCard
                    key={lang.id}
                    language={lang}
                    onAddTopic={openAddTopic}
                    onEditTopic={openEditTopic}
                    onDeleteTopic={(t) => setDeleteConfirm({ id: t.id, title: t.titleAr })}
                  />
                ))
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-brand-border dark:border-slate-700 text-center">
                  <p className="text-xs text-textMuted">لم يتم تعيين مسار برمجي لهذا الترم بعد</p>
                </div>
              )}
            </div>
          );
        })
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-200 font-bold">
            <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>مسارات الصف الثاني الثانوي متصلة على بعضها طوال العام (بدون تقسيم ترمين).</span>
          </div>

          {gradeLanguages.length > 0 ? (
            gradeLanguages.map((lang) => (
              <AdminPracticalLanguageCard
                key={lang.id}
                language={lang}
                onAddTopic={openAddTopic}
                onEditTopic={openEditTopic}
                onDeleteTopic={(t) => setDeleteConfirm({ id: t.id, title: t.titleAr })}
              />
            ))
          ) : (
            <div className="p-6 rounded-xl border border-dashed border-brand-border dark:border-slate-700 text-center">
              <p className="text-xs text-textMuted">لا توجد مسارات برمجية مسجلة لهذا الصف</p>
            </div>
          )}
        </div>
      )}

      <TopicModal
        isOpen={topicModalOpen}
        onClose={() => {
          setTopicModalOpen(false);
          setEditingTopic(null);
        }}
        onSave={handleSaveTopic}
        initialTopic={editingTopic}
        languageName={modalLanguage?.nameAr || ''}
      />

      <ConfirmationDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف الموضوع البرمجي"
        message={`هل أنت متأكد من حذف موضوع "${deleteConfirm?.title}"؟ سيتم حذف جميع أسئلته التراكمية المرتبطة.`}
        confirmLabel="نعم، حذف"
        isDestructive
      />
    </div>
  );
};
