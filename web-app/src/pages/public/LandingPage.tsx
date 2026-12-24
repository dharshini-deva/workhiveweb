import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  FolderKanban,
  MessageSquareText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../store/AuthContext';
import { roleHomePath } from '../../utils/format';

const capabilities = [
  {
    icon: ShieldCheck,
    title: 'Role-Based Access',
    text: 'Dedicated workspaces for Admin, Director, Manager, HR, and Employee accounts.',
  },
  {
    icon: FolderKanban,
    title: 'Projects & Daily Tasks',
    text: 'Create projects, upload documents, organize teams, and review employee progress.',
  },
  {
    icon: CalendarCheck2,
    title: 'Leave & Schedules',
    text: 'Submit and process leave requests alongside personal and repeating reminders.',
  },
  {
    icon: MessageSquareText,
    title: 'AI Office Assistant',
    text: 'Quick guidance for daily updates, tasks, leave processes, and productivity.',
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <header className="border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <Link to="/login">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Sign in
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF3CD] px-3 py-1 text-xs font-semibold text-[#855B00] ring-1 ring-[#FDB913]/30">
              <Users className="h-3.5 w-3.5" />
              Unified Workforce Platform
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Manage teams, projects, and daily work in{' '}
              <span className="text-[#E09E00]">one workspace.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              WorkHive brings your entire organization together on web and iOS — connected directly
              to the same centralized PHP backend and MySQL database.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login">
                <Button size="lg" rightIcon={<ArrowRight className="h-4.5 w-4.5" />}>
                  Get Started
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5">
              <div className="grid grid-cols-2 gap-3.5">
                {['Admin', 'Director', 'Manager', 'HR'].map((role, idx) => (
                  <div
                    key={role}
                    className="rounded-2xl border border-slate-100 bg-[#F8F9FA] p-4 transition hover:border-[#FDB913]/50"
                  >
                    <div
                      className={
                        idx === 0
                          ? 'h-2.5 w-10 rounded-full bg-[#FDB913]'
                          : idx === 1
                            ? 'h-2.5 w-10 rounded-full bg-slate-800'
                            : idx === 2
                              ? 'h-2.5 w-10 rounded-full bg-emerald-500'
                              : 'h-2.5 w-10 rounded-full bg-sky-500'
                      }
                    />
                    <p className="mt-3 text-sm font-semibold text-slate-900">{role}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Dedicated dashboard</p>
                  </div>
                ))}
              </div>
              <div className="mt-3.5 flex items-center justify-between rounded-2xl bg-[#FFFBEB] p-4 ring-1 ring-[#FDB913]/30">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Employee Workspace</p>
                  <p className="text-xs text-slate-600">Tasks, schedule, leaves & AI helper</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDB913] text-slate-950">
                  <CalendarCheck2 className="h-4.5 w-4.5" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:border-[#FDB913]/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3CD] text-[#855B00]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-sm font-semibold text-slate-900">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
