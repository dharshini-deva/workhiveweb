import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  CalendarOff,
  FilePlus2,
  FolderKanban,
  MessageSquareText,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import {
  fetchEmployeeDailyTasks,
  fetchEmployeeProjects,
  fetchEmployeeReminders,
} from '../../services/employeeService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { DailyTask, EmployeeProject, Reminder } from '../../types';
import { PageHeader, Card, StatCard, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { CardsSkeleton, EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatTime, getStatusVariant, getTodayIso } from '../../utils/format';

export default function EmployeeDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<EmployeeProject[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const today = getTodayIso();
      const [projData, taskData, remData] = await Promise.all([
        fetchEmployeeProjects(user.id),
        fetchEmployeeDailyTasks(user.id, today),
        fetchEmployeeReminders(user.id),
      ]);
      setProjects(projData);
      setTasks(taskData);
      setReminders(remData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const todayIso = getTodayIso();
  const todayReminders = reminders.filter(
    (r) =>
      Number(r.repeat_everyday) === 1 ||
      (r.start_date <= todayIso && (r.end_date || r.start_date) >= todayIso)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.full_name || 'Employee'}`}
        description="Track assigned projects, daily reports, schedule, and leave requests."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button size="sm" onClick={() => navigate('/employee/update-task')} leftIcon={<FilePlus2 className="h-4 w-4" />}>
              {tasks.length === 0 ? 'Update Task' : 'Add Update'}
            </Button>
          </>
        }
      />

      {loading ? (
        <>
          <CardsSkeleton count={3} />
          <ListSkeleton rows={3} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Projects"
              value={projects.length}
              subtitle="Assigned"
              icon={<FolderKanban className="h-5 w-5" />}
              accent="amber"
              onClick={() => navigate('/employee/projects')}
            />
            <StatCard
              label="Today's Schedule"
              value={todayReminders.length}
              subtitle={`${reminders.length} total reminders`}
              icon={<CalendarClock className="h-5 w-5" />}
              accent="sky"
              onClick={() => navigate('/employee/schedule')}
            />
            <StatCard
              label="Today's Report"
              value={tasks.length === 0 ? 'Not Updated' : 'Updated'}
              subtitle={`${tasks.length} task ${tasks.length === 1 ? 'log' : 'logs'} today`}
              icon={<FilePlus2 className="h-5 w-5" />}
              accent={tasks.length === 0 ? 'rose' : 'emerald'}
              onClick={() => navigate('/employee/update-task')}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Today's Schedule</h2>
                <Button variant="ghost" size="sm" onClick={() => navigate('/employee/schedule')}>
                  Manage
                </Button>
              </div>
              {todayReminders.length === 0 ? (
                <EmptyState
                  icon={<CalendarClock className="h-5 w-5" />}
                  title="No reminders for today"
                  description="Add a reminder to stay on top of meetings and deadlines."
                  className="py-8"
                />
              ) : (
                <ul className="space-y-2.5">
                  {todayReminders.slice(0, 5).map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FA] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{r.title}</p>
                        {r.description && <p className="truncate text-xs text-slate-500">{r.description}</p>}
                      </div>
                      <Badge variant="amber">
                        {formatTime(r.start_time)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Today's Report</h2>
                <Badge variant={tasks.length === 0 ? 'warning' : 'success'}>
                  {tasks.length === 0 ? 'Not Updated' : 'Updated'}
                </Badge>
              </div>
              {tasks.length === 0 ? (
                <EmptyState
                  icon={<FilePlus2 className="h-5 w-5" />}
                  title="No daily update logged yet"
                  description="Submit today's progress so your manager can review it."
                  action={
                    <Button size="sm" onClick={() => navigate('/employee/update-task')}>
                      Update Task
                    </Button>
                  }
                  className="py-8"
                />
              ) : (
                <ul className="space-y-2.5">
                  {tasks.slice(0, 5).map((task) => (
                    <li key={task.id} className="rounded-xl bg-[#F8F9FA] px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{task.task_name}</p>
                        <Badge variant={getStatusVariant(task.status)}>{task.status}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{task.project_title}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate('/employee/leave')}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-[#FDB913]/60"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <CalendarOff className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Apply for Leave</p>
                <p className="text-xs text-slate-500">Submit a leave request to HR</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/employee/assistant')}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-[#FDB913]/60"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3CD] text-[#855B00]">
                <MessageSquareText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">WorkHive AI Assistant</p>
                <p className="text-xs text-slate-500">Get help with tasks, leaves & tips</p>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
