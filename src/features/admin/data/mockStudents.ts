export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  nationalId: string;
  gradeId: string;
  gradeName: string;
  governorate: string;
  schoolName: string;
  enrollmentDate: string;
  theoreticalProgress: number;
  practicalProgress: number;
  averageScore: number;
  status: 'active' | 'suspended' | 'pending';
  lastActive: string;
}

export const mockStudentsList: StudentRecord[] = [
  {
    id: 'std-1',
    name: 'أحمد مصطفى كامل',
    email: 'ahmed.mostafa@student.edu.eg',
    nationalId: '30701010102345',
    gradeId: 'grade-2',
    gradeName: 'الصف الثاني الثانوي',
    governorate: 'القاهرة',
    schoolName: 'مدرسة المتفوقين الثانوية بنين',
    enrollmentDate: '2024-09-15',
    theoreticalProgress: 72,
    practicalProgress: 48,
    averageScore: 91.5,
    status: 'active',
    lastActive: 'منذ ساعتين'
  },
  {
    id: 'std-2',
    name: 'سلمى محمود العطار',
    email: 'salma.attar@student.edu.eg',
    nationalId: '30802150106789',
    gradeId: 'grade-1',
    gradeName: 'الصف الأول الثانوي',
    governorate: 'الجيزة',
    schoolName: 'مدرسة الأورمان الثانوية بنات',
    enrollmentDate: '2024-09-20',
    theoreticalProgress: 88,
    practicalProgress: 65,
    averageScore: 94.0,
    status: 'active',
    lastActive: 'منذ 15 دقيقة'
  },
  {
    id: 'std-3',
    name: 'يوسف شريف عبد الحميد',
    email: 'youssef.sherif@student.edu.eg',
    nationalId: '30704120104561',
    gradeId: 'grade-2',
    gradeName: 'الصف الثاني الثانوي',
    governorate: 'الإسكندرية',
    schoolName: 'مدرسة العباسية الثانوية العسكرية',
    enrollmentDate: '2024-09-18',
    theoreticalProgress: 50,
    practicalProgress: 35,
    averageScore: 82.0,
    status: 'active',
    lastActive: 'منذ يوم'
  },
  {
    id: 'std-4',
    name: 'مريم إبراهيم عبد الرحمن',
    email: 'mariam.ibrahim@student.edu.eg',
    nationalId: '30809180108922',
    gradeId: 'grade-1',
    gradeName: 'الصف الأول الثانوي',
    governorate: 'الدقهلية - المنصورة',
    schoolName: 'مدرسة المنصورة الثانوية بنات',
    enrollmentDate: '2024-09-22',
    theoreticalProgress: 100,
    practicalProgress: 90,
    averageScore: 98.5,
    status: 'active',
    lastActive: 'منذ 5 دقائق'
  },
  {
    id: 'std-5',
    name: 'كريم هاني الصاوي',
    email: 'karim.hany@student.edu.eg',
    nationalId: '30711050109911',
    gradeId: 'grade-2',
    gradeName: 'الصف الثاني الثانوي',
    governorate: 'أسيوط',
    schoolName: 'مدرسة ناصر الثانوية العسكرية',
    enrollmentDate: '2024-10-01',
    theoreticalProgress: 25,
    practicalProgress: 15,
    averageScore: 74.0,
    status: 'active',
    lastActive: 'منذ 3 أيام'
  },
  {
    id: 'std-6',
    name: 'فاطمة الزهراء عادل',
    email: 'fatma.adel@student.edu.eg',
    nationalId: '30812030101133',
    gradeId: 'grade-1',
    gradeName: 'الصف الأول الثانوي',
    governorate: 'طنطا - الغربية',
    schoolName: 'مدرسة السيدة عائشة الثانوية',
    enrollmentDate: '2024-09-25',
    theoreticalProgress: 60,
    practicalProgress: 52,
    averageScore: 86.5,
    status: 'pending',
    lastActive: 'منذ أسبوع'
  }
];

