import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, Eye, FolderKanban, Plus, RefreshCw, Send, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchManagerProjects, fetchPendingTasks } from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ManagerPendingTask, ManagerProject } from '../../types';
import { PageHeader, Card, StatCard, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { CardsSkeleton, EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDateTime, getStatusVariant } from '../../utils/format';

export default function ManagerDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<ManagerProject[]>([]);
  const [tasks, setTasks] = useState<ManagerPendingTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [projData, taskData] = await Promise.all([
        fetchManagerProjects(user.id),
        fetchPendingTasks(user.id),
      ]);
      setProjects(projData);
      setTasks(taskData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const activeProjects = projects.filter((p) => p.status.toLowerCase() !== 'completed').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.full_name || 'Manager'}`}
        description="Oversee your projects, teams, and employee task submissions."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button size="sm" onClick={() => navigate('/manager/projects/new')} leftIcon={<Plus className="h-4 w-4" />}>
              New Project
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
              label="Active Projects"
              value={activeProjects}
              subtitle={`${projects.length} total`}
              icon={<FolderKanban className="h-5 w-5" />}
              accent="amber"
              onClick={() => navigate('/manager/projects')}
            />
            <StatCard
              label="Pending Tasks"
              value={tasks.length}
              subtitle="Awaiting your review"
              icon={<CheckSquare className="h-5 w-5" />}
              accent="sky"
            />
            <StatCard
              label="Quick Actions"
              value="Teams"
              subtitle="Create team or send request"
              icon={<Users className="h-5 w-5" />}
              accent="emerald"
              onClick={() => navigate('/manager/teams/new')}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => navigate('/manager/projects/new')}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-[#FDB913]/60 hover:bg-[#FFFBEB]/40"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3CD] text-[#855B00]">
                <Plus className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Create Project</p>
                <p className="text-xs text-slate-500">Launch a new client project</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/manager/teams/new')}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-[#FDB913]/60 hover:bg-[#FFFBEB]/40"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Create Team</p>
                <p className="text-xs text-slate-500">Assign managers & employees</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/manager/requests/new')}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-[#FDB913]/60 hover:bg-[#FFFBEB]/40"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Send Request</p>
                <p className="text-xs text-slate-500">Request approval from Director</p>
              </div>
            </button>
          </div>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Review Tasks</h2>
            {tasks.length === 0 ? (
              <EmptyState
                icon={<CheckSquare className="h-6 w-6" />}
                title="No pending tasks to review"
                description="Daily task updates submitted by employees on your projects will appear here."
              />
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <Card
                    key={task.id}
                    className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-900">{task.task_name}</h3>
                        <Badge variant={getStatusVariant(task.task_status)}>{task.task_status}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        Project: <span className="font-medium text-slate-800">{task.project_title}</span> • Submitted by{' '}
                        <span className="font-medium text-slate-800">{task.employee_name}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">Submitted: {formatDateTime(task.created_at)}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/manager/tasks/${task.id}`, { state: { task } })}
                      leftIcon={<Eye className="h-4 w-4" />}
                    >
                      View & Review
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
