import { BrowserWarning, MoveNotice } from './KeepSafe';
import { onlineEnabled, teacherSignOut } from '../lib/online';
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Route, BookOpen, BookOpenText, Layers, Mic, Dumbbell, RefreshCcw, ClipboardCheck, BarChart3, LayoutDashboard, Presentation, MoreHorizontal, LogOut, Languages, X, BookText, LibraryBig, MessagesSquare, PenLine,
} from 'lucide-react';
import { useSyncState } from '../hooks/useOnlineSync';
import { Cloud, CloudOff, RefreshCw, UserRound } from 'lucide-react';
import { ViewAsStudentBanner, useViewAsStudent } from './StaffPreview';
import { useApp } from '../store';
import { Logo, LogoMark } from './Logo';
import { APP_NAME, LEVELS, levelLabel } from '../brand/brand';
import { Avatar } from './Avatar';
import { ErrorBoundary } from './ErrorBoundary';
import type { Course } from '../types';
import { A0_PATHS, A2_PATHS, useCourse } from '../hooks/useCourse';

export const NAV = [
  { to: '/', label: 'Home', ar: 'الرئيسية', icon: Home, end: true },
  { to: '/learning', label: 'My Learning', ar: 'تعلّمي', icon: Route },
  { to: '/lessons', label: 'Lessons', ar: 'الدروس', icon: BookOpen },
  { to: '/vocabulary', label: 'Vocabulary', ar: 'المفردات', icon: Layers },
  { to: '/grammar', label: 'Grammar', ar: 'القواعد', icon: BookText },
  { to: '/reading', label: 'Reading', ar: 'القراءة', icon: LibraryBig },
  { to: '/writing', label: 'Writing', ar: 'الكتابة', icon: PenLine },
  { to: '/conversations', label: 'Conversations', ar: 'المحادثات', icon: MessagesSquare },
  { to: '/speaking', label: 'Speaking', ar: 'التحدث', icon: Mic },
  { to: '/practice', label: 'Practice', ar: 'التدريب', icon: Dumbbell },
  { to: '/review', label: 'Review', ar: 'المراجعة', icon: RefreshCcw },
  { to: '/exams', label: 'Exams', ar: 'الاختبارات', icon: ClipboardCheck },
  { to: '/progress', label: 'My Progress', ar: 'تقدّمي', icon: BarChart3 },
  { to: '/teacher', label: 'Teacher Dashboard', ar: 'لوحة المعلم', icon: LayoutDashboard, teacher: true },
  { to: '/classroom', label: 'Classroom Mode', ar: 'وضع الفصل', icon: Presentation, teacher: true },
];

type NavEntry = { to: string; label: string; ar: string; icon: typeof Home; end?: boolean; teacher?: boolean; key?: string };

// A2 has one extra page: A2 Stories (the 15 A2 Graded Readers), between Reading and Writing.
const A2_STORIES: NavEntry = { to: '/a2/stories', key: '/a2/stories', label: 'A2 Stories', ar: 'قصص A2', icon: BookOpenText };

/** The menu for the chosen level: in A2 every learning page opens its A2 version. */
function navFor(course: Course, items: (typeof NAV)[number][]): NavEntry[] {
  if (course === 'A1') return items.map((n) => ({ ...n, key: n.to }));
  if (course === 'A0') {
    // A0 shows only the pages that have A0 content (see A0_PATHS), plus the pages that are the same in every level.
    return items.filter((n) => A0_PATHS[n.to] || ['/', '/learning', '/progress', '/teacher', '/classroom'].includes(n.to))
      .map((n) => ({ ...n, key: n.to, to: A0_PATHS[n.to] ?? n.to, label: n.to === '/exams' ? 'Listening' : n.label, ar: n.to === '/exams' ? 'الاستماع' : n.ar, end: n.to === '/lessons' ? false : n.end }));
  }
  return items.flatMap((n) => {
    const a2 = { ...n, key: n.to, to: A2_PATHS[n.to] ?? n.to, label: n.to === '/exams' ? 'Listening' : n.label, ar: n.to === '/exams' ? 'الاستماع' : n.ar, end: n.to === '/lessons' ? false : n.end };
    return n.to === '/reading' ? [a2, A2_STORIES] : [a2];
  });
}

function NavItem({ item, onClick }: { item: NavEntry; onClick?: () => void }) {
  const { data } = useApp();
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/a2' ? true : item.end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex min-h-[48px] items-center gap-3 rounded-2xl px-4 font-display transition ${isActive ? 'bg-white font-bold text-navy shadow-card' : 'text-navy-100 hover:bg-white/10 hover:text-white'}`
      }
    >
      <Icon size={21} aria-hidden="true" />
      <span className="flex-1">{item.label}</span>
      {data.settings.arabic && <span className="font-arabic text-xs opacity-70" lang="ar">{item.ar}</span>}
    </NavLink>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { data, update, me, isTeacher, cls, students } = useApp();
  const [more, setMore] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const [course, setCourse] = useCourse();
  const items = navFor(course, NAV.filter((n) => !n.teacher || isTeacher));
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  const mobileMain = items.filter((n) => ['/', '/learning', '/lessons', '/vocabulary', course !== 'A1' ? '/speaking' : '/grammar', course !== 'A1' ? '/exams' : '/reading'].includes(n.key ?? n.to));
  const switchCourse = (c: Course) => {
    if (c === course) return;
    setCourse(c);
    if (c === 'A0' || course === 'A0') { switchWithA0(c); return; }
    // stay on the same kind of page in the other course
    if (c === 'A2') {
      const from = Object.keys(A2_PATHS).find((k) => loc.pathname.startsWith(k));
      if (from) nav(A2_PATHS[from]);
    } else if (loc.pathname.startsWith('/a2/stories')) {
      nav('/reading'); // the A1 Reading page is the A1 stories
    } else if (loc.pathname.startsWith('/a2')) {
      const back = Object.entries(A2_PATHS).find(([, a2]) => a2 !== '/a2' && loc.pathname.startsWith(a2));
      nav(back ? back[0] : '/lessons');
    }
  };

  /** Moves between A0 and another level, staying on the same kind of page (A1 paths are the base: /lessons, /vocabulary …). */
  const switchWithA0 = (c: Course) => {
    const pathsOf = (x: Course): Record<string, string> => (x === 'A0' ? A0_PATHS : x === 'A2' ? A2_PATHS : {});
    const keys = Object.keys(A2_PATHS);
    // which page (named by its A1 path) is open now; the Lessons page last, because its A0/A2 path is a prefix of the others
    const open = keys.filter((k) => k !== '/lessons').find((k) => { const mine = pathsOf(course)[k] ?? k; return loc.pathname === mine || loc.pathname.startsWith(mine + '/'); })
      ?? (/^\/(lessons|a0|a2)(\/|$)/.test(loc.pathname) ? '/lessons' : undefined);
    const to = open ? (c === 'A1' ? open : pathsOf(c)[open]) : undefined;
    nav(to ?? (c === 'A1' ? '/lessons' : pathsOf(c)['/lessons']));
  };

  const viewAs = useViewAsStudent();
  const signOut = () => {
    // a teacher on the online version also leaves their staff sign-in
    if (onlineEnabled && data.session.role === 'teacher') teacherSignOut().catch(() => undefined);
    update((d) => { d.session = { role: null, studentId: null }; });
    nav('/');
  };

  return (
    <div className="min-h-screen bg-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">Skip to content</a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-navy px-4 py-5 lg:flex">
        <div className="mb-6 px-2"><Logo size={44} white label={levelLabel(course)} /></div>
        <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main">
          {items.map((n) => <NavItem key={n.to} item={n} />)}
        </nav>
        <div className="mt-4 rounded-2xl bg-white/10 p-3 text-sm text-navy-100">
          {isTeacher && data.classes.length > 1 ? (
            <label className="block">
              <span className="text-xs uppercase tracking-wide">Class</span>
              <select value={cls?.id ?? ''} onChange={(e) => update((d) => { d.activeClassId = e.target.value; })}
                className="mt-1 block min-h-[44px] w-full rounded-xl bg-white px-2 font-semibold text-navy" aria-label="Choose class">
                {data.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          ) : (
            <div className="font-semibold text-white">{cls?.name ?? 'No class yet'}</div>
          )}
          <div className="mt-1">{students.length} learners · {cls?.level ?? 'A0–A1'}</div>
        </div>
      </aside>

      <div className="lg:pl-72">
      <ViewAsStudentBanner />
      <MoveNotice />
      <BrowserWarning />
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-4">
          <div className="shrink-0 lg:hidden"><span className="sm:hidden"><LogoMark size={34} white /></span><span className="hidden sm:inline"><Logo size={34} white /></span></div>
          <div className="flex-1" />
          <div className="flex items-center rounded-2xl bg-white/10 p-1" role="group" aria-label="Level">
            {LEVELS.map(({ id: c, name, bg, units }) => (
              <button key={c} onClick={() => switchCourse(c)} aria-pressed={course === c}
                className={`min-h-[36px] rounded-xl px-2.5 font-display font-bold transition sm:px-3 ${course === c ? `${bg} text-navy shadow-card` : 'text-white hover:bg-white/10'}`}
                title={`${c} ${name}: Units 1–${units}`}>{c}{course === c && <span className="ml-1.5 hidden font-normal xl:inline">{name}</span>}</button>
            ))}
          </div>
          {me && <SyncChip />}
          <button
            onClick={() => update((d) => { d.settings.arabic = !d.settings.arabic; })}
            aria-pressed={data.settings.arabic}
            aria-label="Arabic help"
            className={`flex min-h-[44px] items-center gap-2 rounded-2xl px-3 font-semibold transition ${data.settings.arabic ? 'bg-white text-navy' : 'bg-white/10 text-white hover:bg-white/20'}`}
            title="Arabic support for instructions and key words"
          >
            <Languages size={20} /> <span className="hidden lg:inline">Arabic help</span> <span className="hidden font-arabic min-[400px]:inline" lang="ar">عربي</span>
          </button>
          {me ? (
            <NavLink to="/progress" className="flex min-h-[44px] items-center gap-2 rounded-2xl px-1 hover:bg-white/10 sm:px-2">
              <Avatar student={me} size={36} />
              <span className="hidden font-bold text-white sm:inline">{me.firstName}</span>
            </NavLink>
          ) : isTeacher ? (
            <>
              <button onClick={() => viewAs(true)} className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-white/10 px-3 font-semibold text-white hover:bg-white/20" title="See the app as a student sees it">
                <UserRound size={20} /> <span className="hidden lg:inline">View as student</span>
              </button>
              <span className="hidden min-h-[44px] items-center rounded-2xl px-2 font-bold text-white sm:flex">{data.session.staff?.role === 'admin' ? 'Admin' : data.session.staff?.role === 'observer' ? 'Observer' : 'Teacher'}</span>
            </>
          ) : null}
          <button onClick={signOut} className="grid h-11 w-11 place-items-center rounded-2xl text-white hover:bg-white/10" aria-label="Switch user / sign out" title="Switch user">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 pb-10 pt-6" key={loc.pathname}>
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <footer className="mx-auto max-w-7xl px-4 pb-28 text-center text-sm text-navy-400 print:hidden lg:pb-8">
        <p>{APP_NAME} is an independent learning platform.</p>
        {course === 'A2' && <p>A2 Key (KET) is an exam by Cambridge University Press &amp; Assessment, which does not run or endorse this app.</p>}
      </footer>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t border-navy-100 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Main">
        {mobileMain.map((n) => {
          const Icon = n.icon;
          return (
            <NavLink key={n.to} to={n.to} end={n.to === '/a2' ? true : n.end} className={({ isActive }) => `flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight min-[390px]:text-[11px] sm:text-xs ${isActive ? 'border-t-4 border-navy font-bold text-navy' : 'border-t-4 border-transparent text-navy-400'}`}>
              <Icon size={22} aria-hidden="true" />
              {n.label.replace('My ', '')}
            </NavLink>
          );
        })}
        <button onClick={() => setMore(true)} className="flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight min-[390px]:text-[11px] sm:text-xs text-navy-400" aria-haspopup="dialog">
          <MoreHorizontal size={22} /> More
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 lg:hidden" onClick={() => setMore(false)}>
          <div className="absolute inset-x-0 bottom-0 animate-rise rounded-t-3xl bg-navy p-4 pb-8" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="More pages">
            <div className="mb-3 flex items-center justify-between">
              <Logo size={32} white />
              <button onClick={() => setMore(false)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white" aria-label="Close"><X /></button>
            </div>
            <div className="space-y-1">{items.filter((n) => !mobileMain.includes(n)).map((n) => <NavItem key={n.to} item={n} onClick={() => setMore(false)} />)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Online saving status for the signed-in learner (only when the online class store is set up). */
function SyncChip() {
  const s = useSyncState();
  if (s.kind === 'off' || s.kind === 'idle') return null;
  const look = {
    saving: { icon: <RefreshCw size={16} className="animate-spin" />, text: 'Saving…', cls: 'bg-navy-50 text-navy' },
    saved: { icon: <Cloud size={16} />, text: 'Saved online', cls: 'bg-mint-50 text-mint-700' },
    offline: { icon: <CloudOff size={16} />, text: 'Saved on this phone', cls: 'bg-sun-50 text-sun-700' },
    other: { icon: <CloudOff size={16} />, text: 'Saved on this phone', cls: 'bg-sun-50 text-sun-700' },
    error: { icon: <CloudOff size={16} />, text: 'Not sent', cls: 'bg-coral-50 text-coral-700' },
  }[s.kind];
  return (
    <span className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${look.cls}`} title={s.message ?? look.text} role="status">
      {look.icon}<span className="hidden sm:inline">{look.text}</span>
    </span>
  );
}
