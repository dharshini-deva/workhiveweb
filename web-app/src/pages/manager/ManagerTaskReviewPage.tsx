import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { fetchPendingTasks, reviewDailyTask } from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ManagerPendingTask } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Textarea } from '../../components/ui/FormFields';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { formatDateTime, getStatusVariant } from '../../utils/format';

export default function ManagerTaskReviewPage() {
  const { taskId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const initialTask = (location.state as { task?: ManagerPendingTask } | null)?.task || null;
  const [task, setTask] = useState<ManagerPendingTask | null>(initialTask);
  const [loading, setLoading] = useState(!initialTask);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState<'approved' | 'rejected' | null>(null);

  useEffect(() => {
    if (initialTask || !user || !taskId) return;
    let active = true;
    (async () => {
      try {
        const list = await fetchPendingTasks(user.id);
        const found = list.find((t) => String(t.id) === String(taskId));
        if (!active) return;
        if (!found) setError('Pending task not found or already reviewed.');
        else setTask(found);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialTask, user, taskId]);

  const handleReview = async (status: 'approved' | 'rejected') => {
    if (!user || !task) return;
    setSubmitting(status);
    try {
      const res = await reviewDailyTask({
        task_id: task.id,
        status,
        comment: comment.trim(),
        manager_id: user.id,
      });
      if (res.success) {
        toast.success(
          status === 'approved' ? 'Task approved' : 'Task rejected',
          `${task.employee_name} has been notified.`
        );
        navigate('/manager');
      } else {
        toast.error('Review failed', res.message);
      }
    } catch (err) {
      toast.error('Review failed', getApiErrorMessage(err));
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Review Daily Task"
        description="Approve or reject this employee submission and notify them with feedback."
        actions={
          <Button variant="outline" size="sm" onClick={() => navigate('/manager')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        }
      />

      {loading ? (
        <Card className="space-y-4">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </Card>
      ) : error ? (
        <ErrorState message={error} onRetry={() => navigate('/manager')} />
      ) : task ? (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{task.task_name}</h2>
              <p className="mt-1 text-sm text-slate-500">Project: {task.project_title}</p>
            </div>
            <Badge variant={getStatusVariant(task.task_status)}>{task.task_status}</Badge>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F8F9FA] p-3.5">
              <dt className="text-xs font-medium text-slate-500">Employee</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{task.employee_name}</dd>
            </div>
            <div className="rounded-xl bg-[#F8F9FA] p-3.5">
              <dt className="text-xs font-medium text-slate-500">Submitted At</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{formatDateTime(task.created_at)}</dd>
            </div>
          </dl>

          <div>
            <h3 className="text-sm font-semibold text-slate-700">Task Description</h3>
            <p className="mt-1.5 rounded-xl bg-[#F8F9FA] p-4 text-sm leading-relaxed text-slate-700">
              {task.description || 'No additional description provided.'}
            </p>
          </div>

          <Textarea
            label="Manager Comment (optional)"
            placeholder="Write feedback for the employee..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
          />

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row">
            <Button
              variant="success"
              className="flex-1"
              isLoading={submitting === 'approved'}
              disabled={submitting !== null}
              onClick={() => handleReview('approved')}
              leftIcon={<Check className="h-4 w-4" />}
            >
              Approve Task
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              isLoading={submitting === 'rejected'}
              disabled={submitting !== null}
              onClick={() => handleReview('rejected')}
              leftIcon={<X className="h-4 w-4" />}
            >
              Reject Task
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
