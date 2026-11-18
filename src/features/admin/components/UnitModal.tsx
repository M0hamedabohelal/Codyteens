import React, { useState, useEffect } from 'react';
import { Unit } from '@/shared/types';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';

export interface UnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (unitData: { title: string; description: string; gradeId: string; semesterId: string; unitNumber: number }) => void;
  initialUnit?: Unit | null;
}

export const UnitModal: React.FC<UnitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialUnit
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [unitNumber, setUnitNumber] = useState(1);
  const [gradeId, setGradeId] = useState('grade-2');
  const [semesterId, setSemesterId] = useState('sem-1');

  useEffect(() => {
    if (initialUnit) {
      setTitle(initialUnit.title);
      setDescription(initialUnit.description);
      setUnitNumber(initialUnit.unitNumber);
      setGradeId(initialUnit.gradeId);
      setSemesterId(initialUnit.semesterId);
    } else {
      setTitle('');
      setDescription('');
      setUnitNumber(5);
      setGradeId('grade-2');
      setSemesterId('sem-1');
    }
  }, [initialUnit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      gradeId,
      semesterId,
      unitNumber
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialUnit ? 'تعديل بيانات الوحدة الدراسية' : 'إضافة وحدة دراسية جديدة'}
      subtitle="تحديد عنوان الوحدة ووصفها ونطاقها الدراسي"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-brand-navy mb-1.5">
            عنوان الوحدة <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="مثال: الخوارزميات وتراكيب البيانات"
            className="w-full px-4 py-2.5 rounded-xl border border-brand-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-brand-navy"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">رقم الوحدة</label>
            <input
              type="number"
              min="1"
              max="20"
              value={unitNumber}
              onChange={e => setUnitNumber(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-brand-border text-xs sm:text-sm text-brand-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">الصف الدراسي</label>
            <select
              value={gradeId}
              onChange={e => setGradeId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-xs sm:text-sm text-brand-navy bg-white"
            >
              <option value="grade-1">الصف الأول الثانوي</option>
              <option value="grade-2">الصف الثاني الثانوي</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">الفصل الدراسي</label>
            <select
              value={semesterId}
              onChange={e => setSemesterId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-xs sm:text-sm text-brand-navy bg-white"
            >
              <option value="sem-1">الفصل الأول</option>
              <option value="sem-2">الفصل الثاني</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-navy mb-1.5">
            الوصف التعليمي والمخرجات المستهدفة
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="وصف مختصر لموضوعات الوحدة وأهدافها..."
            className="w-full px-4 py-2.5 rounded-xl border border-brand-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-brand-navy resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-brand-border">
          <Button type="submit" variant="primary" fullWidth>
            {initialUnit ? 'حفظ التعديلات' : 'إضافة الوحدة'}
          </Button>
          <Button type="button" variant="outline" fullWidth onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};

