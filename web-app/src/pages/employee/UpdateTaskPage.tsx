import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FilePlus2 } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { addDailyTask, fetchEmployeeProjects } from '../../services/employeeService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { EmployeeProject } from '../../types';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/FormFields';
import { EmptyState, Skeleton } from '../../components/ui/States';

const STATUS_OPTIONS = ['In Progress', 'Completed', 'On Hold'];

export default function UpdateTaskPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [projects, setProjects] = useState<EmployeeProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectId, setProjectId] = useState('');
  const [taskName, setTaskName] = useState('');
  const [status, setStatus] = useState('In Progress');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchEmployeeProjects(user.id)
      .then((data) => {
        setProjects(data);
        if (data.length > 0) setProjectId(String(data[0].id));
      })
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!projectId) {
      toast.error('Please select a project');
      return;
    }
    if (!taskName.trim()) {
      toast.error('Task name is required');
      return;
    }

    setSubmitting(true);
    try {
      const res = await addDailyTask({
        project_id: projectId,
        employee_id: user.id,
        task_name: taskName.trim(),
        status,
        description: description.trim(),
      });
      if (res.success) {
        toast.success('Task updated', 'Your daily report has been submitted for manager review.');
        navigate('/employee/projects');
      } else {
        toast.error('Update failed', res.message);
      }
    } catch (err) {
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Update Today's Task"
        description="Log your daily progress. Submitting updates the project status and notifies your manager for review."
        actions={
          <Button variant="outline" size="sm" onClick={() => navigate('/employee')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        }
      />

      {loading ? (
        <Card className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-24 w-full" />
        </Card>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No assigned projects"
          description="You must be assigned to a project team before logging daily task updates."
        />
      ) : (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Select Project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              options={projects.map((p) => ({ value: String(p.id), label: p.title }))}
              required
            />
            <Input
              label="Task Name"
              placeholder="e.g. Completed checkout validation UI"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              required
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
              required
            />
            <Textarea
              label="Description"
              placeholder="Summarize what you worked on today..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Button variant="outline" onClick={() => navigate('/employee')}>
                Cancel
              </Button>
              <Button type="submit" isLoading={submitting} leftIcon={<FilePlus2 className="h-4 w-4" />}>
                Submit Update
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
