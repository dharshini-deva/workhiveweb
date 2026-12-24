import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, FilePlus2, FolderKanban, RefreshCw } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchEmployeeDailyTasks, fetchEmployeeProjects } from '../../services/employeeService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { DailyTask, EmployeeProject } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDate, formatDateTime, getProjectProgress, getStatusVariant, getTodayIso } from '../../utils/format';

export default function EmployeeProjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<EmployeeProject[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayIso());
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [projData, taskData] = await Promise.all([
        fetchEmployeeProjects(user.id),
        fetchEmployeeDailyTasks(user.id, selectedDate),
      ]);
      setProjects(projData);
      setTasks(taskData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user, selectedDate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDateChange = async (date: string) => {
    setSelectedDate(date);
    if (!user) return;
    setTasksLoading(true);
    try {
      const taskData = await fetchEmployeeDailyTasks(user.id, date);
      setTasks(taskData);
    } catch {
      setTasks([]);
    } finally {
      setTasksLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Projects & Daily Tasks"
        description="View projects assigned to your teams and review daily task logs by date."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={loadAll} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button size="sm" onClick={() => navigate('/employee/update-task')} leftIcon={<FilePlus2 className="h-4 w-4" />}>
              Update Task
            </Button>
          </>
        }
      />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAll} />
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Assigned Projects</h2>
            {projects.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="h-6 w-6" />}
                title="No projects assigned yet"
                description="Once a manager adds you to a project team, it will appear here."
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((p) => {
                  const progress = getProjectProgress(p.status);
                  return (
                    <Card key={p.id} className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-slate-900">{p.title}</h3>
                        <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                          <span>Progress</span>
                          <span className="font-semibold text-slate-700">{progress}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#FDB913]" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Due: {formatDate(p.deadline)}
                        </span>
                        <span>Review: {formatDate(p.review_on)}</span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Daily Task Logs</h2>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                containerClassName="w-full sm:w-48"
              />
            </div>

            {tasksLoading ? (
              <ListSkeleton rows={2} />
            ) : tasks.length === 0 ? (
              <EmptyState
                title={`No tasks logged for ${formatDate(selectedDate)}`}
                description="Select another date or submit a new daily task update."
              />
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <Card key={task.id} className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">{task.task_name}</h3>
                        <p className="text-xs text-slate-500">
                          {task.project_title} • {formatDateTime(task.created_at)}
                        </p>
                      </div>
                      <Badge variant={getStatusVariant(task.status)}>{task.status}</Badge>
                    </div>
                    {task.description && <p className="text-sm text-slate-600">{task.description}</p>}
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
