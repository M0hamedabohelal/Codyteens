import React, { useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing/model/PricingContext';
import { Topic, ProgrammingLanguage } from '@/shared/types';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { TopicModal } from '@/features/admin/components/TopicModal';
import { ConfirmationDialog } from '@/shared/ui/ConfirmationDialog';
import {
  Code2,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Sparkles,
  Layers,
  GraduationCap,
  CalendarRange,
  Lock
} from 'lucide-react';

const GRADE_LABELS: Record<string, string> = {
  'grade-1': 'الصف الأول الثانوي',
  'grade-2': 'الصف الثاني الثانوي'
};

const TERM_LABELS: Record<string, string> = {
  'term-1': 'الترم الأول',
  'term-2': 'الترم الثاني'
};

const TERM_ORDER: Array<'term-1' | 'term-2'> = ['term-1', 'term-2'];

export const AdminPracticalPage: React.FC = () => {
  const {
    programmingLanguages,
    addTopic,
    updateTopic,
    deleteTopic,
    resetCurriculumToDefaults
  } = useCurriculum();

  const [selectedGrade, setSelectedGrade] = useState<string>('grade-1');
  const { isTerm2Locked } = usePricing();
  const [modalLangId, setModalLangId] = useState<string | null>(null);
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const gradeLanguages = programmingLanguages.filter(l => l.gradeId === selectedGrade);
  const modalLanguage = programmingLanguages.find(l => l.id === modalLangId);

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

  const handleSaveTopic = (topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>) => {
    if (!modalLangId) return;
    if (editingTopic) {
      updateTopic(editingTopic.id, topicData);
    } else {
      addTopic(modalLangId, topicData);
    }
    setEditingTopic(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    deleteTopic(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  const renderLanguageCard = (language: ProgrammingLanguage) => (
    <Card
      key={language.id}
      padding="lg"
      className="border border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-brand-border dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-purple-100 text-brand-purple font-mono font-black text-xs flex items-center justify-center shrink-0">
            {language.name === 'Python' ? 'Py' : language.name === 'JavaScript' ? 'JS' : language.name === 'Scratch' ? 'Sc' : 'HTML'}
          </span>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-brand-navy dark:text-white">
              مسار {language.nameAr}
            </h4>
            <p className="text-[11px] text-textMuted line-clamp-1 max-w-lg">{language.description}</p>
          </div>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => openAddTopic(language.id)}
        >
          إضافة موضوع
        </Button>
      </div>

      {language.topics.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <Code2 className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="text-xs font-bold text-textSecondary">لا توجد موضوعات بعد في هذا المسار</p>
          <p className="text-[11px] text-textMuted">ابدأ بإضافة أول موضوع برمجي لهذا الترم</p>
        </div>
      ) : (
        <div className="divide-y divide-brand-border/60">
          {language.topics.map((topic, index) => (
            <div
              key={topic.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 p-3 rounded-xl transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <span className="w-8 h-8 rounded-xl bg-purple-100 text-brand-purple font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm sm:text-base font-bold text-brand-navy dark:text-white">
                      {topic.titleAr}
                    </h4>
                    <span className="text-xs text-textMuted">({topic.title})</span>
                  </div>

                  <p className="text-xs text-textSecondary line-clamp-1 max-w-xl">
                    {topic.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-textMuted pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {topic.durationMinutes} دقيقة
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3 text-brand-primary" />
                      {topic.contentSections.length} أجزاء
                    </span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-brand-purple" />
                      أسئلة تراكمية (1–{topic.topicNumber})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  onClick={() => openEditTopic(language.id, topic)}
                  className="p-2 rounded-xl text-slate-500 hover:text-brand-purple hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors"
                  title="تعديل الموضوع"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() =>
                    setDeleteConfirm({
                      id: topic.id,
                      title: topic.titleAr
                    })
                  }
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
                  title="حذف الموضوع"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">إدارة المسار العملي</Badge>
          <h1 className="text-xl sm:text-2xl font-black text-brand-navy dark:text-white">
            المسار العملي (اللغات والموضوعات)
          </h1>
          <p className="text-xs text-textSecondary">
            الهيكلية: الصف الدراسي ← الترم ← لغة البرمجة ← الموضوعات البرمجية ← أمثلة الكود ← الأسئلة التراكمية
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={resetCurriculumToDefaults}
          className="text-xs"
        >
          استعادة الافتراضي
        </Button>
      </div>

      {/* Grade Switch — الصف الأول / الصف الثاني */}
      <div className="flex items-center gap-1 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-brand-border dark:border-slate-800 w-fit text-xs font-bold">
        {Object.values(GRADE_PRICING).map(grade => (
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

      {/* Grade 1: Term Sections; Grade 2: Unified tracks ("كله على بعضه") */}
      {selectedGrade === 'grade-1' ? (
        TERM_ORDER.map(termId => {
          const termLanguages = gradeLanguages.filter(l => l.termId === termId);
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
                    ? `${termLanguages.map(l => l.name).join(' + ')} — ${termTopics} موضوعات`
                    : 'لا توجد مسارات في هذا الترم'}
                </span>
              </div>

              {termLanguages.length > 0 ? (
                termLanguages.map(renderLanguageCard)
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
            gradeLanguages.map(renderLanguageCard)
          ) : (
            <div className="p-6 rounded-xl border border-dashed border-brand-border dark:border-slate-700 text-center">
              <p className="text-xs text-textMuted">لا توجد مسارات برمجية مسجلة لهذا الصف</p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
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
