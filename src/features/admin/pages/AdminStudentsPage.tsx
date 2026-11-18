import React, { useState, useEffect } from 'react';
import { mockStudentsList, StudentRecord } from '@/features/admin/data/mockStudents';
import { logger } from '@/shared/lib/logger';
import { AdminTable, Column } from '@/features/admin/components/AdminTable';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import {
  Users,
  Eye,
  UserX,
  UserCheck,
  Plus,
  Mail,
  School,
  MapPin,
  Calendar,
  Award,
  Phone
} from 'lucide-react';

export const AdminStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<StudentRecord[]>(mockStudentsList);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('egypt_edu_admin_students');
      if (saved) {
        setStudents(JSON.parse(saved));
      }
    } catch (e) {
      logger.error('Failed to parse admin students', e);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('egypt_edu_admin_students', JSON.stringify(students));
    } catch (e) {
      logger.error('Failed to save admin students', e);
    }
  }, [students]);

  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Form states for new student
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newNationalId, setNewNationalId] = useState('');
  const [newGradeId, setNewGradeId] = useState('grade-2');
  const [newGovernorate, setNewGovernorate] = useState('القاهرة');
  const [newSchool, setNewSchool] = useState('');

  const filteredStudents = students.filter(s => {
    if (gradeFilter === 'all') return true;
    return s.gradeId === gradeFilter;
  });

  const toggleStudentStatus = (id: string) => {
    setStudents(prev =>
      prev.map(s => {
        if (s.id === id) {
          const nextStatus = s.status === 'active' ? 'suspended' : 'active';
          return { ...s, status: nextStatus };
        }
        return s;
      })
    );
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = newName.trim();
    const trimmedEmail = newEmail.trim().toLowerCase();

    if (!trimmedName) {
      setErrorMessage('يرجى إدخال اسم الطالب كاملاً.');
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }

    // Check duplicate email
    if (students.some(s => s.email.toLowerCase() === trimmedEmail)) {
      setErrorMessage('البريد الإلكتروني مسجل لطالب آخر بالفعل.');
      return;
    }

    const newStudent: StudentRecord = {
      id: `std-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      nationalId: newNationalId.trim() || '30800000000000',
      gradeId: newGradeId,
      gradeName: newGradeId === 'grade-1' ? 'الصف الأول الثانوي' : 'الصف الثاني الثانوي',
      governorate: newGovernorate,
      schoolName: newSchool.trim() || 'المدرسة الثانوية الحديثة',
      enrollmentDate: new Date().toISOString().split('T')[0],
      theoreticalProgress: 0,
      practicalProgress: 0,
      averageScore: 0,
      status: 'active',
      lastActive: 'الآن'
    };

    setStudents(prev => [newStudent, ...prev]);
    setSuccessNotice(`تم تسجيل الطالب "${trimmedName}" بنجاح وحفظ البيانات محلياً.`);
    setTimeout(() => setSuccessNotice(null), 4000);

    setAddModalOpen(false);
    setNewName('');
    setNewEmail('');
    setNewNationalId('');
    setNewSchool('');
  };

  const columns: Column<StudentRecord>[] = [
    {
      header: 'اسم الطالب والبريد الإلكتروني',
      render: s => (
        <div>
          <span className="font-bold text-brand-navy block">{s.name}</span>
          <span className="text-[11px] text-textMuted font-mono block mt-0.5">{s.email}</span>
        </div>
      )
    },
    {
      header: 'الصف والمدرسة',
      render: s => (
        <div>
          <span className="font-semibold text-brand-navy block">{s.gradeName}</span>
          <span className="text-[11px] text-textMuted block">{s.schoolName} ({s.governorate})</span>
        </div>
      )
    },
    {
      header: 'التقدم النظري',
      render: s => (
        <div className="w-24">
          <ProgressBar value={s.theoreticalProgress} size="sm" showLabel label="" color="primary" />
        </div>
      )
    },
    {
      header: 'التقدم العملي',
      render: s => (
        <div className="w-24">
          <ProgressBar value={s.practicalProgress} size="sm" showLabel label="" color="purple" />
        </div>
      )
    },
    {
      header: 'متوسط الدرجات',
      render: s => (
        <span className="font-bold text-brand-navy">{s.averageScore}%</span>
      )
    },
    {
      header: 'الحالة',
      render: s => (
        <Badge
          variant={s.status === 'active' ? 'success' : s.status === 'pending' ? 'warning' : 'danger'}
          size="sm"
        >
          {s.status === 'active' ? 'نشط' : s.status === 'pending' ? 'قيد المراجعة' : 'معلّق'}
        </Badge>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {successNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <span>{successNotice}</span>
        </div>
      )}

      <AdminTable<StudentRecord>
        title="شؤون الطلاب وسجلات التعلم"
        subtitle="متابعة الحسابات الطلابية ونسب الإنجاز في المسارات النظرية والعملية"
        data={filteredStudents}
        columns={columns}
        keyExtractor={s => s.id}
        searchPlaceholder="بحث باسم الطالب، الرقم القومي، أو المدرسة..."
        searchFilter={(s, q) =>
          s.name.includes(q) ||
          s.nationalId.includes(q) ||
          s.email.toLowerCase().includes(q.toLowerCase()) ||
          s.schoolName.includes(q)
        }
        filterOptions={[
          { label: 'الكل', value: 'all' },
          { label: 'الصف الأول الثانوي', value: 'grade-1' },
          { label: 'الصف الثاني الثانوي', value: 'grade-2' }
        ]}
        activeFilter={gradeFilter}
        onFilterChange={setGradeFilter}
        onAdd={() => setAddModalOpen(true)}
        addLabel="تسجيل طالب جديد"
        actionsRender={s => (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSelectedStudent(s)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-brand-primary hover:bg-slate-100 transition-colors"
              title="عرض الملف الكامل"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleStudentStatus(s.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                s.status === 'active'
                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                  : 'text-slate-400 hover:text-brand-green hover:bg-emerald-50'
              }`}
              title={s.status === 'active' ? 'تعليق الحساب' : 'تفعيل الحساب'}
            >
              {s.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            </button>
          </div>
        )}
      />

      {/* Student Details Modal */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          title={`ملف الطالب: ${selectedStudent.name}`}
          subtitle={`الرقم القومي: ${selectedStudent.nationalId}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-brand-border">
              <div>
                <span className="text-textMuted block text-xs">الصف الدراسي</span>
                <span className="font-bold text-brand-navy">{selectedStudent.gradeName}</span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">المحافظة</span>
                <span className="font-bold text-brand-navy">{selectedStudent.governorate}</span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">المدرسة</span>
                <span className="font-bold text-brand-navy">{selectedStudent.schoolName}</span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">تاريخ الالتحاق</span>
                <span className="font-bold text-brand-navy font-mono">{selectedStudent.enrollmentDate}</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="font-bold text-brand-navy">مؤشرات التقدم والدرجات:</h4>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>المنهج النظري</span>
                    <span>{selectedStudent.theoreticalProgress}%</span>
                  </div>
                  <ProgressBar value={selectedStudent.theoreticalProgress} color="primary" size="sm" />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>المسار العملي البرمجي</span>
                    <span>{selectedStudent.practicalProgress}%</span>
                  </div>
                  <ProgressBar value={selectedStudent.practicalProgress} color="purple" size="sm" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-brand-border">
              <Button variant="outline" size="sm" onClick={() => setSelectedStudent(null)}>
                إغلاق
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Student Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="تسجيل طالب جديد بالمنصة"
        subtitle="إدخال بيانات الطالب وتعيين الصف الدراسي"
        maxWidth="md"
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold animate-fade-in">
              {errorMessage}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">
              الاسم الكامل للطالب <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="مثال: عمر خالد حسن"
              className="w-full px-4 py-2 rounded-xl border border-brand-border text-xs text-brand-navy"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brand-navy mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="name@student.edu.eg"
                className="w-full px-4 py-2 rounded-xl border border-brand-border text-xs text-brand-navy"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-navy mb-1.5">
                الرقم القومي (14 رقماً)
              </label>
              <input
                type="text"
                value={newNationalId}
                onChange={e => setNewNationalId(e.target.value)}
                placeholder="307..."
                className="w-full px-4 py-2 rounded-xl border border-brand-border text-xs text-brand-navy font-mono"
                dir="ltr"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brand-navy mb-1.5">
                الصف الدراسي
              </label>
              <select
                value={newGradeId}
                onChange={e => setNewGradeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-border text-xs text-brand-navy bg-white"
              >
                <option value="grade-1">الصف الأول الثانوي</option>
                <option value="grade-2">الصف الثاني الثانوي</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-brand-navy mb-1.5">
                المحافظة
              </label>
              <input
                type="text"
                value={newGovernorate}
                onChange={e => setNewGovernorate(e.target.value)}
                placeholder="القاهرة"
                className="w-full px-4 py-2 rounded-xl border border-brand-border text-xs text-brand-navy"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">
              اسم المدرسة الثانوية
            </label>
            <input
              type="text"
              value={newSchool}
              onChange={e => setNewSchool(e.target.value)}
              placeholder="مثال: مدرسة السعيدية الثانوية"
              className="w-full px-4 py-2 rounded-xl border border-brand-border text-xs text-brand-navy"
            />
          </div>

          <div className="flex items-center gap-3 pt-3 border-t border-brand-border">
            <Button type="submit" variant="primary" fullWidth>
              إتمام التسجيل
            </Button>
            <Button type="button" variant="outline" fullWidth onClick={() => setAddModalOpen(false)}>
              إلغاء
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

