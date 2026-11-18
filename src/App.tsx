import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CurriculumProvider } from './context/CurriculumContext';
import { ProgressProvider } from './context/ProgressContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Button } from './components/common/Button';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ShieldCheck, LogIn } from 'lucide-react';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { GradeSelectionPage } from './pages/GradeSelectionPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { TheoreticalCurriculumPage } from './pages/TheoreticalCurriculumPage';
import { LessonDetailPage } from './pages/LessonDetailPage';
import { LessonQuizPage } from './pages/LessonQuizPage';
import { UnitExamPage } from './pages/UnitExamPage';
import { PracticalCurriculumPage } from './pages/PracticalCurriculumPage';
import { ProgrammingLanguagePage } from './pages/ProgrammingLanguagePage';
import { ProgrammingTopicQuizPage } from './pages/ProgrammingTopicQuizPage';
import { ProgrammingTopicPage } from './pages/ProgrammingTopicPage';
import { CumulativeQuizPage } from './pages/CumulativeQuizPage';
import { ProgressReportPage } from './pages/ProgressReportPage';
import { SettingsPage } from './pages/SettingsPage';
import { PricingPage } from './pages/PricingPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Admin
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminTheoreticalPage } from './pages/admin/AdminTheoreticalPage';
import { AdminPracticalPage } from './pages/admin/AdminPracticalPage';
import { AdminExamsPage } from './pages/admin/AdminExamsPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';

function MainRouter() {
  const { isAuthenticated, isAdmin } = useAuth();

  // Helper to normalize route from hash ensuring leading slash and stripping query params for route matching (T0.7)
  const normalizeRoute = (rawHash: string): string => {
    let clean = rawHash.replace(/^#/, '').trim();
    if (!clean || clean === '') return '/';
    // If there is a query string, separate the pathname
    if (clean.includes('?')) {
      clean = clean.split('?')[0];
    }
    if (!clean.startsWith('/')) {
      clean = '/' + clean;
    }
    return clean;
  };

  // Route state initialized from window.location.hash
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    return normalizeRoute(window.location.hash);
  });

  // Extract admin tab from URL so tabs persist on page refresh (T0.7)
  const getAdminTabFromRoute = (route: string): 'overview' | 'theoretical' | 'practical' | 'exams' | 'students' => {
    if (route.startsWith('/admin/theoretical')) return 'theoretical';
    if (route.startsWith('/admin/practical')) return 'practical';
    if (route.startsWith('/admin/exams')) return 'exams';
    if (route.startsWith('/admin/students')) return 'students';
    return 'overview';
  };

  const currentAdminTab = getAdminTabFromRoute(currentRoute);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = normalizeRoute(window.location.hash);
      setCurrentRoute(hash);
      if (!window.location.hash.includes('section=pdf') && sessionStorage.getItem('scroll_to_section') !== 'summary-section') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
    const cleanPath = normalizeRoute(path);
    setCurrentRoute(cleanPath);
    if (!path.includes('section=pdf') && sessionStorage.getItem('scroll_to_section') !== 'summary-section') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Route rendering logic
  const renderCurrentPage = () => {
    // 1. Admin Portal Guard
    if (currentRoute.startsWith('/admin')) {
      if (!isAuthenticated || !isAdmin) {
        return (
          <div className="min-h-screen flex flex-col justify-between bg-brand-mainBg dark:bg-slate-950 text-brand-navy dark:text-slate-100 font-cairo transition-colors duration-200">
            <Navbar currentPath={currentRoute} onNavigate={navigate} />
            <main className="flex-1 flex items-center justify-center p-6 animate-fade-in">
              <div className="w-full max-w-md text-center p-8 bg-white dark:bg-slate-900 rounded-xl border border-brand-border dark:border-slate-800 shadow-soft space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-brand-navy">صلاحية الدخول مقيدة</h2>
                <p className="text-xs text-textSecondary leading-relaxed">
                  هذه اللوحة مخصصة للمشرفين الأكاديميين فقط. يرجى تسجيل الدخول ببيانات المشرف الإداري للمتابعة.
                </p>
                <Button variant="primary" fullWidth onClick={() => navigate('/login')}>
                  الانتقال لصفحة تسجيل الدخول
                </Button>
              </div>
            </main>
          </div>
        );
      }

      return (
        <AdminLayout
          currentTab={currentAdminTab}
          onTabChange={tab => navigate(`/admin/${tab}`)}
          onExitToStudent={() => navigate('/dashboard')}
        >
          {currentAdminTab === 'overview' && (
            <AdminOverviewPage onTabChange={tab => navigate(`/admin/${tab}`)} />
          )}
          {currentAdminTab === 'theoretical' && <AdminTheoreticalPage />}
          {currentAdminTab === 'practical' && <AdminPracticalPage />}
          {currentAdminTab === 'exams' && <AdminExamsPage />}
          {currentAdminTab === 'students' && <AdminStudentsPage />}
        </AdminLayout>
      );
    }

    // 2. Check for Unknown Route 404 first (T1-04 / D-23: public 404 outside auth barrier)
    const isKnownRoute =
      currentRoute === '/' ||
      currentRoute === '' ||
      currentRoute === '/landing' ||
      currentRoute === '/pricing' ||
      currentRoute === '/login' ||
      currentRoute === '/grades' ||
      currentRoute === '/dashboard' ||
      currentRoute === '/curriculum' ||
      currentRoute === '/programming' ||
      currentRoute === '/progress' ||
      currentRoute === '/settings' ||
      currentRoute === '/admin' ||
      currentRoute.startsWith('/admin/') ||
      currentRoute.startsWith('/curriculum/lesson/') ||
      currentRoute.startsWith('/curriculum/quiz/') ||
      currentRoute.startsWith('/curriculum/exam/') ||
      currentRoute.startsWith('/curriculum/cumulative/') ||
      currentRoute.startsWith('/programming/lang/') ||
      currentRoute.startsWith('/programming/topic/') ||
      currentRoute.startsWith('/programming/quiz/') ||
      currentRoute.startsWith('/programming/cumulative/');

    if (!isKnownRoute) {
      return (
        <div className="min-h-screen flex flex-col justify-between bg-brand-mainBg dark:bg-slate-950 text-brand-navy dark:text-slate-100 font-cairo transition-colors duration-200">
          <Navbar currentPath={currentRoute} onNavigate={navigate} />
          <main className="flex-1">
            <NotFoundPage onNavigate={navigate} />
          </main>
          <Footer onNavigate={navigate} />
        </div>
      );
    }

    // 3. All Internal Pages Guard (Requires Authentication, preserves intended URL - T1-04 / D-16)
    const isPublicPage =
      currentRoute === '/' ||
      currentRoute === '' ||
      currentRoute === '/landing' ||
      currentRoute === '/pricing' ||
      currentRoute === '/login';

    if (!isPublicPage && !isAuthenticated) {
      // Remember where the user was heading so they return after login
      sessionStorage.setItem('redirect_after_login', currentRoute);

      return (
        <div className="min-h-screen flex flex-col justify-between bg-brand-mainBg dark:bg-slate-950 text-brand-navy dark:text-slate-100 font-cairo transition-colors duration-200">
          <Navbar currentPath={currentRoute} onNavigate={navigate} />
          <main className="flex-1 flex items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-md text-center p-8 bg-white dark:bg-slate-900 rounded-xl border border-brand-border dark:border-slate-800 shadow-soft space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
                <LogIn className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-brand-navy dark:text-white">يرجى تسجيل الدخول أولاً</h2>
              <p className="text-xs text-textSecondary dark:text-slate-300 leading-relaxed">
                هذه الصفحة مخصصة للطلاب المسجلين بالمنصة. يرجى تسجيل الدخول بحساب الطالب أو المشرف للوصول إلى المنهج الدراسي ومتابعة التعلم.
              </p>
              <Button variant="primary" fullWidth onClick={() => navigate('/login')}>
                تسجيل الدخول / ابدأ التعلم
              </Button>
            </div>
          </main>
        </div>
      );
    }

    // Determine which page component matches
    const renderPageComponent = () => {
      // Landing Page
      if (currentRoute === '/' || currentRoute === '' || currentRoute === '/landing') {
        return <LandingPage onNavigate={navigate} />;
      }

      // Pricing Page
      if (currentRoute === '/pricing') {
        return <PricingPage onNavigate={navigate} />;
      }

      // Login
      if (currentRoute === '/login') {
        return <LoginPage onNavigate={navigate} />;
      }

      // Grade Selection
      if (currentRoute === '/grades') {
        return <GradeSelectionPage onNavigate={navigate} />;
      }

      // Student Dashboard
      if (currentRoute === '/dashboard') {
        return <StudentDashboardPage onNavigate={navigate} />;
      }

      // Theoretical Curriculum Map
      if (currentRoute === '/curriculum') {
        return (
          <TheoreticalCurriculumPage
            onNavigate={navigate}
            onSelectLesson={lessonId => navigate(`/curriculum/lesson/${lessonId}`)}
            onSelectLessonQuiz={lessonId => navigate(`/curriculum/quiz/${lessonId}`)}
            onSelectLessonPdf={lessonId => navigate(`/curriculum/lesson/${lessonId}?section=pdf`)}
            onSelectUnitExam={unitId => navigate(`/curriculum/exam/${unitId}`)}
            onSelectCumulativeExam={examId => navigate(`/curriculum/cumulative/${examId}`)}
          />
        );
      }

      // Theoretical Lesson Detail
      if (currentRoute.startsWith('/curriculum/lesson/')) {
        return (
          <LessonDetailPage
            lessonId={currentRoute.replace('/curriculum/lesson/', '').split('?')[0].split('#')[0]}
            initialSection={window.location.hash.includes('section=pdf') ? 'pdf' : undefined}
            onNavigate={navigate}
          />
        );
      }

      // Theoretical Lesson Quiz
      if (currentRoute.startsWith('/curriculum/quiz/')) {
        return (
          <LessonQuizPage
            lessonId={currentRoute.replace('/curriculum/quiz/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
          />
        );
      }

      // Unit Exam
      if (currentRoute.startsWith('/curriculum/exam/')) {
        return (
          <UnitExamPage
            unitId={currentRoute.replace('/curriculum/exam/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
          />
        );
      }

      // Cumulative Theoretical Exam
      if (currentRoute.startsWith('/curriculum/cumulative/')) {
        return (
          <UnitExamPage
            cumulativeExamId={currentRoute.replace('/curriculum/cumulative/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
          />
        );
      }

      // Practical Programming Map: Language Selection
      if (currentRoute === '/programming') {
        return (
          <PracticalCurriculumPage
            onNavigate={navigate}
            onSelectLanguage={languageId => navigate(`/programming/lang/${languageId}`)}
          />
        );
      }

      // Programming Language Details (Topics List)
      if (currentRoute.startsWith('/programming/lang/')) {
        return (
          <ProgrammingLanguagePage
            languageId={currentRoute.replace('/programming/lang/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
            onSelectTopic={topicId => navigate(`/programming/topic/${topicId}`)}
            onSelectCumulative={topicId => navigate(`/programming/cumulative/${topicId}`)}
          />
        );
      }

      // Programming Topic Detail
      if (currentRoute.startsWith('/programming/topic/')) {
        return (
          <ProgrammingTopicPage
            topicId={currentRoute.replace('/programming/topic/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
            onStartCumulative={topicId => navigate(`/programming/cumulative/${topicId}`)}
          />
        );
      }

      // Programming Topic Comprehension Quiz
      if (currentRoute.startsWith('/programming/quiz/')) {
        return (
          <ProgrammingTopicQuizPage
            topicId={currentRoute.replace('/programming/quiz/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
          />
        );
      }

      // Programming Cumulative Quiz
      if (currentRoute.startsWith('/programming/cumulative/')) {
        return (
          <CumulativeQuizPage
            topicId={currentRoute.replace('/programming/cumulative/', '').split('?')[0].split('#')[0]}
            onNavigate={navigate}
          />
        );
      }

      // Student Progress Report
      if (currentRoute === '/progress') {
        return <ProgressReportPage onNavigate={navigate} />;
      }

      // Settings
      if (currentRoute === '/settings') {
        return <SettingsPage onNavigate={navigate} />;
      }

      // 404 Fallback for unknown routes (T0.7)
      return <NotFoundPage onNavigate={navigate} />;
    };

    return (
      <div className="min-h-screen flex flex-col justify-between bg-brand-mainBg dark:bg-slate-950 text-brand-navy dark:text-slate-100 font-cairo transition-colors duration-200">
        <Navbar currentPath={currentRoute} onNavigate={navigate} />

        <main className="flex-1">
          {renderPageComponent()}
        </main>

        {/* Footer is rendered on the Landing Page only */}
        {(currentRoute === '/' || currentRoute === '' || currentRoute === '/landing') && (
          <Footer onNavigate={navigate} />
        )}
      </div>
    );
  };

  return <>{renderCurrentPage()}</>;
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <NotificationProvider>
          <AuthProvider>
            <CurriculumProvider>
              <ProgressProvider>
                <MainRouter />
              </ProgressProvider>
            </CurriculumProvider>
          </AuthProvider>
        </NotificationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
