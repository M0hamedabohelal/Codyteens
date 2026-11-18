import React, { useState } from 'react';
import { useCurriculum } from '../../context/CurriculumContext';
import { Topic, ProgrammingLanguage } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { TopicModal } from '../../components/admin/TopicModal';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import {
  Code2,
  Plus,
  Edit2,
  Trash2,
  ArrowUpDown,
  FileText,
  Clock,
  Sparkles,
  Terminal,
  Layers
} from 'lucide-react';

export const AdminPracticalPage: React.FC = () => {
  const {
    programmingLanguages,
    addTopic,
    updateTopic,
    deleteTopic,
    resetCurriculumToDefaults
  } = useCurriculum();

  const [selectedLangId, setSelectedLangId] = useState<string>('python');
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const currentLanguage =
    programmingLanguages.find(l => l.id === selectedLangId) || programmingLanguages[0];

  const handleSaveTopic = (topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>) => {
    if (editingTopic) {
      updateTopic(editingTopic.id, topicData);
    } else {
      addTopic(selectedLangId, topicData);
    }
    setEditingTopic(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    deleteTopic(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">إدارة المسار العملي</Badge>
          <h1 className="text-xl sm:text-2xl font-black text-brand-navy">
            المسار العملي (اللغات والموضوعات)
          </h1>
          <p className="text-xs text-textSecondary">
            هيكلية البرمجة: لغة البرمجة ← الموضوعات البرمجية ← أمثلة الكود ← الأسئلة التراكمية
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
              setEditingTopic(null);
              setTopicModalOpen(true);
            }}
          >
            إضافة موضوع برمجي
          </Button>
        </div>
      </div>

      {/* Language Switcher Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-brand-border dark:border-slate-800 w-fit text-xs font-bold">
        {programmingLanguages.map(lang => (
          <button
            key={lang.id}
            onClick={() => setSelectedLangId(lang.id)}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              selectedLangId === lang.id
                ? 'bg-brand-purple text-white shadow-sm'
                : 'text-textMuted hover:text-brand-navy'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{lang.nameAr} ({lang.name})</span>
          </button>
        ))}
      </div>

      {/* Topics List Card */}
      <Card padding="lg" className="border border-brand-border dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-brand-border">
          <div>
            <h3 className="text-base font-bold text-brand-navy">
              الموضوعات البرمجية لمسار {currentLanguage.nameAr}
            </h3>
            <p className="text-xs text-textMuted">
              مرتبة حسب التسلسل التعليمي ({currentLanguage.topics.length} موضوعات)
            </p>
          </div>

          <span className="text-xs text-brand-purple font-semibold bg-purple-50 px-3 py-1 rounded-lg">
            منظومة الأسئلة التراكمية نشطة
          </span>
        </div>

        <div className="divide-y divide-brand-border/60">
          {currentLanguage.topics.map((topic, index) => (
            <div
              key={topic.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 p-3 rounded-xl transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <span className="w-8 h-8 rounded-xl bg-purple-100 text-brand-purple font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm sm:text-base font-bold text-brand-navy">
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
                  onClick={() => {
                    setEditingTopic(topic);
                    setTopicModalOpen(true);
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:text-brand-purple hover:bg-purple-50 transition-colors"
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
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="حذف الموضوع"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Modals */}
      <TopicModal
        isOpen={topicModalOpen}
        onClose={() => {
          setTopicModalOpen(false);
          setEditingTopic(null);
        }}
        onSave={handleSaveTopic}
        initialTopic={editingTopic}
        languageName={currentLanguage.nameAr}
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

