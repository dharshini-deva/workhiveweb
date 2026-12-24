import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FolderPlus } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { createProject } from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/FormFields';

export default function CreateProjectPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [reviewOn, setReviewOn] = useState('');
  const [budget, setBudget] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createProject({
        manager_id: user.id,
        title: title.trim(),
        description: description.trim(),
        deadline,
        review_on: reviewOn,
        budget: budget.trim(),
      });
      if (res.success) {
        toast.success('Project created', res.message);
        navigate('/manager/projects');
      } else {
        toast.error('Failed to create project', res.message);
      }
    } catch (err) {
      toast.error('Failed to create project', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Create Project"
        description="Define scope, deadlines, review dates, and budget for a new project."
        actions={
          <Button variant="outline" size="sm" onClick={() => navigate('/manager/projects')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        }
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Project Title"
            placeholder="e.g. Customer Portal Redesign"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
            label="Description"
            placeholder="Outline deliverables and project objectives..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            <Input label="Review Date" type="date" value={reviewOn} onChange={(e) => setReviewOn(e.target.value)} />
          </div>
          <Input
            label="Budget"
            type="text"
            placeholder="e.g. 50000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => navigate('/manager/projects')}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting} leftIcon={<FolderPlus className="h-4 w-4" />}>
              Create Project
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
