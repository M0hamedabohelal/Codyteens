import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import { AppShell } from '@/shell/layouts';
import { LandingPage } from '@/shell/pages/LandingPage';
import { NotFoundPage } from '@/shell/pages/NotFoundPage';

// Features
import { LoginPage } from '@/features/auth';
import { GradeSelectionPage } from '@/features/onboarding';
import { StudentDashboardPage } from '@/features/dashboard';
import { PricingPage } from '@/features/billing';
import { SettingsPage } from '@/features/settings';
import { ProgressReportPage } from '@/features/progress';
import {
  TheoreticalCurriculumPage,
  LessonDetailPage,
} from '@/features/curriculum';
import {
  LessonQuizPage,
  UnitExamPage,
  CumulativeQuizPage,
  ProgrammingTopicQuizPage,
} from '@/features/quiz';
import {
  PracticalCurriculumPage,
  ProgrammingLanguagePage,
  ProgrammingTopicPage,
} from '@/features/programming';
import {
  AdminLayout,
  AdminOverviewPage,
  AdminTheoreticalPage,
  AdminPracticalPage,
  AdminExamsPage,
  AdminStudentsPage,
} from '@/features/admin';

// Router Utils & Guards
import {
  normalizeRoute,
  getAdminTabFromRoute,
  isKnownRoute,
  isPublicRoute,
} from './routeUtils';
import { AdminRestrictedNotice, AuthBarrierNotice } from './guards';

export function MainRouter() {
  const { isAuthenticated, isAdmin } = useAuth();

  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    return normalizeRoute(window.location.hash);
  });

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

  // 1. Admin Portal Guard
  if (currentRoute.startsWith('/admin')) {
    if (!isAuthenticated || !isAdmin) {
      return <AdminRestrictedNotice currentRoute={currentRoute} onNavigate={navigate} />;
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

  // 2. Check for Unknown Route 404 first
  if (!isKnownRoute(currentRoute)) {
    return (
      <AppShell currentPath={currentRoute} onNavigate={navigate} showFooter={false}>
        <NotFoundPage onNavigate={navigate} />
      </AppShell>
    );
  }

  // 3. Auth Barrier Guard
  if (!isPublicRoute(currentRoute) && !isAuthenticated) {
    sessionStorage.setItem('redirect_after_login', currentRoute);
    return <AuthBarrierNotice currentRoute={currentRoute} onNavigate={navigate} />;
  }

  // 4. Page Component Selector
  const renderPageComponent = () => {
    if (currentRoute === '/' || currentRoute === '' || currentRoute === '/landing') {
      return <LandingPage onNavigate={navigate} />;
    }

    if (currentRoute === '/pricing') {
      return <PricingPage onNavigate={navigate} />;
    }

    if (currentRoute === '/login') {
      return <LoginPage onNavigate={navigate} />;
    }

    if (currentRoute === '/grades') {
      return <GradeSelectionPage onNavigate={navigate} />;
    }

    if (currentRoute === '/dashboard') {
      return <StudentDashboardPage onNavigate={navigate} />;
    }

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

    if (currentRoute.startsWith('/curriculum/lesson/')) {
      return (
        <LessonDetailPage
          lessonId={currentRoute.replace('/curriculum/lesson/', '').split('?')[0].split('#')[0]}
          initialSection={window.location.hash.includes('section=pdf') ? 'pdf' : undefined}
          onNavigate={navigate}
        />
      );
    }

    if (currentRoute.startsWith('/curriculum/quiz/')) {
      return (
        <LessonQuizPage
          lessonId={currentRoute.replace('/curriculum/quiz/', '').split('?')[0].split('#')[0]}
          onNavigate={navigate}
        />
      );
    }

    if (currentRoute.startsWith('/curriculum/exam/')) {
      return (
        <UnitExamPage
          unitId={currentRoute.replace('/curriculum/exam/', '').split('?')[0].split('#')[0]}
          onNavigate={navigate}
        />
      );
    }

    if (currentRoute.startsWith('/curriculum/cumulative/')) {
      return (
        <UnitExamPage
          cumulativeExamId={currentRoute.replace('/curriculum/cumulative/', '').split('?')[0].split('#')[0]}
          onNavigate={navigate}
        />
      );
    }

    if (currentRoute === '/programming') {
      return (
        <PracticalCurriculumPage
          onNavigate={navigate}
          onSelectLanguage={languageId => navigate(`/programming/lang/${languageId}`)}
        />
      );
    }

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

    if (currentRoute.startsWith('/programming/topic/')) {
      return (
        <ProgrammingTopicPage
          topicId={currentRoute.replace('/programming/topic/', '').split('?')[0].split('#')[0]}
          onNavigate={navigate}
          onStartCumulative={topicId => navigate(`/programming/cumulative/${topicId}`)}
        />
      );
    }

    if (currentRoute.startsWith('/programming/quiz/')) {
      return (
        <ProgrammingTopicQuizPage
          topicId={currentRoute.replace('/programming/quiz/', '').split('?')[0].split('#')[0]}
          onNavigate={navigate}
        />
      );
    }

    if (currentRoute.startsWith('/programming/cumulative/')) {
      return (
        <CumulativeQuizPage
          topicId={currentRoute.replace('/programming/cumulative/', '').split('?')[0].split('#')[0]}
          onNavigate={navigate}
        />
      );
    }

    if (currentRoute === '/progress') {
      return <ProgressReportPage onNavigate={navigate} />;
    }

    if (currentRoute === '/settings') {
      return <SettingsPage onNavigate={navigate} />;
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  const showFooter = currentRoute === '/' || currentRoute === '' || currentRoute === '/landing';

  return (
    <AppShell currentPath={currentRoute} onNavigate={navigate} showFooter={showFooter}>
      {renderPageComponent()}
    </AppShell>
  );
}

export default MainRouter;
