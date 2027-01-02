import { useStaffCheck } from './hooks/useStaffCheck';
import { captureAuthFromUrl } from './lib/online';
import { SetPasswordGate } from './components/SetPassword';
import { useOnlineSync } from './hooks/useOnlineSync';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { lazy, Suspense, type ReactNode } from 'react';
import { AppProvider, useApp } from './store';
import { Layout } from './components/Layout';
import Welcome from './pages/Welcome';
import Home from './pages/Home';
import MyLearning from './pages/MyLearning';
import { LessonsPage, ModulePage } from './pages/Lessons';
import LessonPlayer from './pages/LessonPlayer';
import Vocabulary from './pages/Vocabulary';
import { WritingPage } from './pages/Writing';
import { SpeakingPage } from './pages/Speaking';
import { PracticePage, GrammarBooster, ReviewPage } from './pages/Practice';
import { ExamsPage, ExamRunner } from './pages/Exams';
import { ProgressPage, CertificatePage } from './pages/Progress';
import { EmptyState, LinkButton } from './components/ui';
import { ConfirmHost } from './components/Confirm';

// Loaded when first opened, to keep the first download small.
const GrammarPage = lazy(() => import('./pages/Grammar'));
const ConversationsPage = lazy(() => import('./pages/Conversations'));
const ReadingPage = lazy(() => import('./pages/Reading'));
// Teacher pages are a separate download: learners' phones never load them.
const Teacher = lazy(() => import('./pages/Teacher'));
const StudentReport = lazy(() => import('./pages/StudentReport'));
const Classroom = lazy(() => import('./pages/Classroom'));
// The A2 course is a separate download: A1 learners never load it.
const A2Routes = lazy(() => import('./pages/A2'));
const A0Routes = lazy(() => import('./pages/A0'));

function TeacherOnly({ children }: { children: ReactNode }) {
  const { isTeacher } = useApp();
  return isTeacher ? <Suspense fallback={<p className="p-6 text-lg text-navy-500">Loading…</p>}>{children}</Suspense> : <EmptyState icon="🔒" title="Teacher area" text="Please ask your teacher to open this page." action={<LinkButton to="/">Home</LinkButton>} />;
}

function Shell() {
  const { data } = useApp();
  useOnlineSync();
  useStaffCheck();
  if (!data.session.role) return <Welcome />;
  return (
    <Layout>
      <Suspense fallback={<p className="p-6 text-lg text-navy-500">Loading…</p>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/learning" element={<MyLearning />} />
        <Route path="/lessons" element={<LessonsPage />} />
        <Route path="/a0/*" element={<Suspense fallback={<p className="p-6 text-lg text-navy-500">Loading the A0 course…</p>}><A0Routes /></Suspense>} />
        <Route path="/a2/*" element={<Suspense fallback={<p className="p-6 text-lg text-navy-500">Loading the A2 course…</p>}><A2Routes /></Suspense>} />
        <Route path="/lessons/:moduleId" element={<ModulePage />} />
        <Route path="/lessons/:moduleId/:lessonId" element={<LessonPlayer />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
        <Route path="/reading" element={<ReadingPage />} />
        <Route path="/conversations" element={<ConversationsPage />} />
        <Route path="/writing" element={<WritingPage />} />
        <Route path="/grammar" element={<GrammarPage />} />
        <Route path="/speaking" element={<SpeakingPage />} />
        <Route path="/speaking/:id" element={<Navigate to="/speaking" replace />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/practice/grammar/:gid" element={<GrammarBooster />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/review/:reviewId" element={<LessonPlayer review />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/exams/:examId" element={<ExamRunner />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/certificate/:kind/:id" element={<CertificatePage />} />
        <Route path="/teacher" element={<TeacherOnly><Teacher /></TeacherOnly>} />
        <Route path="/teacher/student/:id" element={<TeacherOnly><StudentReport /></TeacherOnly>} />
        <Route path="/classroom" element={<TeacherOnly><Classroom /></TeacherOnly>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </Layout>
  );
}

// Read invitation / password-reset tokens before the HashRouter sees the URL.
const authFromUrl = captureAuthFromUrl();

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
      <ConfirmHost />
      <SetPasswordGate ready={authFromUrl} />
    </AppProvider>
  );
}
