import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { createManagerRequest, fetchManagerProjects } from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ManagerProject } from '../../types';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/FormFields';

const REQUEST_TYPES = ['Budget', 'Resource', 'Timeline', 'Other'];

export default function ManagerSendRequestPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [projects, setProjects] = useState<ManagerProject[]>([]);
  const [title, setTitle] = useState('');
  const [requestType, setRequestType] = useState('Budget');
  const [projectId, setProjectId] = useState('0');
  const [value, setValue] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchManagerProjects(user.id)
      .then(setProjects)
      .catch(() => setProjects([]));
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim()) {
      toast.error('Request title is required');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createManagerRequest({
        manager_id: user.id,
        project_id: projectId,
        title: title.trim(),
        request_type: requestType,
        details: details.trim(),
        value: value.trim(),
      });
      if (res.success) {
        toast.success('Request sent', 'Directors have been notified for approval.');
        setTitle('');
        setValue('');
        setDetails('');
        navigate('/manager');
      } else {
        toast.error('Request failed', res.message);
      }
    } catch (err) {
      toast.error('Request failed', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Send Request to Director"
        description="Submit a budget increase, resource allocation, or timeline extension request for approval."
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Request Title"
            placeholder="e.g. Additional Cloud Credits"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Request Type"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              options={REQUEST_TYPES.map((t) => ({ value: t, label: t }))}
              required
            />
            <Select
              label="Related Project (optional)"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              options={[
                { value: '0', label: 'General / None' },
                ...projects.map((p) => ({ value: String(p.id), label: p.title })),
              ]}
            />
          </div>
          <Input
            label="Amount / Count"
            placeholder="e.g. 15000 or 2 developers"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <Textarea
            label="Details / Justification"
            placeholder="Explain why this request is needed..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={4}
          />
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" isLoading={submitting} leftIcon={<Send className="h-4 w-4" />}>
              Send Request
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
