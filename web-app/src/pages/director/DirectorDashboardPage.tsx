import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ClipboardList, FolderKanban, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import {
  fetchDirectorProjects,
  fetchDirectorRequests,
  processManagerRequest,
} from '../../services/directorService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { DirectorProject, DirectorRequest } from '../../types';
import { PageHeader, Card, StatCard, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Textarea } from '../../components/ui/FormFields';
import { Modal } from '../../components/ui/Modal';
import { CardsSkeleton, EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDateTime, getStatusVariant } from '../../utils/format';

export default function DirectorDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [projects, setProjects] = useState<DirectorProject[]>([]);
  const [requests, setRequests] = useState<DirectorRequest[]>([]);
  const [statusTab, setStatusTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [loading, setLoading] = useState(true);
  const [reqLoading, setReqLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [actionTarget, setActionTarget] = useState<{
    request: DirectorRequest;
    action: 'approve' | 'reject';
  } | null>(null);
  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);

  const loadInitial = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [projData, reqData] = await Promise.all([
        fetchDirectorProjects(user.id),
        fetchDirectorRequests(statusTab),
      ]);
      setProjects(projData);
      setRequests(reqData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user, statusTab]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const switchTab = async (next: 'pending' | 'approved' | 'rejected') => {
    setStatusTab(next);
    setReqLoading(true);
    try {
      const reqData = await fetchDirectorRequests(next);
      setRequests(reqData);
    } catch (err) {
      toast.error('Failed to load requests', getApiErrorMessage(err));
    } finally {
      setReqLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!user || !actionTarget) return;
    setProcessing(true);
    try {
      const res = await processManagerRequest({
        director_id: user.id,
        request_id: actionTarget.request.id,
        action: actionTarget.action,
        comment: comment.trim(),
      });
      if (res.success) {
        toast.success(
          actionTarget.action === 'approve' ? 'Request approved' : 'Request rejected',
          `Manager has been notified.`
        );
        setRequests((prev) => prev.filter((r) => r.id !== actionTarget.request.id));
        setActionTarget(null);
        setComment('');
      } else {
        toast.error('Action failed', res.message);
      }
    } catch (err) {
      toast.error('Action failed', getApiErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  const activeProjects = projects.filter((p) => p.status.toLowerCase() !== 'completed').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.full_name || 'Director'}`}
        description="Monitor organization projects and review manager approval requests."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadInitial}
            isLoading={loading}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh
          </Button>
        }
      />

      {loading ? (
        <>
          <CardsSkeleton count={3} />
          <ListSkeleton rows={3} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={loadInitial} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total Projects"
              value={projects.length}
              subtitle={`${activeProjects} active`}
              icon={<FolderKanban className="h-5 w-5" />}
              accent="amber"
              onClick={() => navigate('/director/projects')}
            />
            <StatCard
              label="Active Projects"
              value={activeProjects}
              icon={<FolderKanban className="h-5 w-5" />}
              accent="emerald"
              onClick={() => navigate('/director/projects')}
            />
            <StatCard
              label={statusTab === 'pending' ? 'Pending Approvals' : `${statusTab} Requests`}
              value={requests.length}
              icon={<ClipboardList className="h-5 w-5" />}
              accent="sky"
            />
          </div>

          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Approval Requests</h2>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                {(['pending', 'approved', 'rejected'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => switchTab(tab)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                      statusTab === tab
                        ? 'bg-[#FDB913] text-slate-950'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {reqLoading ? (
              <ListSkeleton rows={3} />
            ) : requests.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-6 w-6" />}
                title={`No ${statusTab} requests`}
                description="Manager requests for budget, resources, or timelines will appear here."
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {requests.map((req) => (
                  <Card key={req.id} className="flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-semibold text-slate-900">{req.title}</h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Requested by <span className="font-medium text-slate-700">{req.manager_name}</span> •{' '}
                            {formatDateTime(req.created_at)}
                          </p>
                        </div>
                        <Badge variant={getStatusVariant(req.status)}>{req.status}</Badge>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge variant="amber">{req.request_type}</Badge>
                        {req.value && <Badge variant="neutral">Value: {req.value}</Badge>}
                      </div>

                      {req.details && (
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">{req.details}</p>
                      )}
                    </div>

                    {statusTab === 'pending' && (
                      <div className="flex items-center gap-2.5 border-t border-slate-100 pt-3.5">
                        <Button
                          variant="success"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setActionTarget({ request: req, action: 'approve' });
                            setComment('');
                          }}
                          leftIcon={<Check className="h-4 w-4" />}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setActionTarget({ request: req, action: 'reject' });
                            setComment('');
                          }}
                          leftIcon={<X className="h-4 w-4" />}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <Modal
        open={Boolean(actionTarget)}
        onClose={() => setActionTarget(null)}
        title={actionTarget?.action === 'approve' ? 'Approve Request' : 'Reject Request'}
        description={actionTarget?.request.title}
        footer={
          <>
            <Button variant="outline" onClick={() => setActionTarget(null)} disabled={processing}>
              Cancel
            </Button>
            <Button
              variant={actionTarget?.action === 'approve' ? 'success' : 'danger'}
              isLoading={processing}
              onClick={handleConfirmAction}
            >
              {actionTarget?.action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </>
        }
      >
        <Textarea
          label="Comment for Manager (optional)"
          placeholder="Add any feedback or context..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
        />
      </Modal>
    </div>
  );
}
