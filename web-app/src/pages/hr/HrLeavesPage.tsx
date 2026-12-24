import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarOff, Check, RefreshCw, Trash2, X } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { fetchLeaveRequests, processLeaveRequest } from '../../services/hrService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { LeaveRequest } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDate, formatDateTime, getStatusVariant } from '../../utils/format';

export default function HrLeavesPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [busyId, setBusyId] = useState<string | number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LeaveRequest | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeaveRequests();
      setLeaves(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return leaves;
    return leaves.filter((l) => l.status.toUpperCase() === filter);
  }, [leaves, filter]);

  const handleAction = async (leave: LeaveRequest, action: 'accept' | 'reject' | 'delete') => {
    if (!user) return;
    setBusyId(leave.id);
    try {
      const res = await processLeaveRequest({
        leave_id: leave.id,
        action,
        hr_id: user.id,
      });
      if (res.success) {
        toast.success(
          action === 'accept'
            ? 'Leave approved'
            : action === 'reject'
              ? 'Leave rejected'
              : 'Leave deleted',
          res.message
        );
        if (action === 'delete') {
          setLeaves((prev) => prev.filter((item) => item.id !== leave.id));
          setDeleteTarget(null);
        } else {
          setLeaves((prev) =>
            prev.map((item) =>
              item.id === leave.id
                ? { ...item, status: action === 'accept' ? 'APPROVED' : 'REJECTED' }
                : item
            )
          );
        }
      } else {
        toast.error('Action failed', res.message);
      }
    } catch (err) {
      toast.error('Action failed', getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Requests"
        description="Approve, reject, or manage employee leave submissions."
        actions={
          <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
              filter === tab
                ? 'bg-[#FDB913] text-slate-950 font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            {tab.toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarOff className="h-6 w-6" />}
          title="No leave requests"
          description={`There are no ${filter === 'ALL' ? '' : filter.toLowerCase() + ' '}leave requests right now.`}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((leave) => {
            const isPending = leave.status.toUpperCase() === 'PENDING';
            const isBusy = busyId === leave.id;
            return (
              <Card key={leave.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {leave.employee_name || `Employee #${leave.user_id}`}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Submitted {formatDateTime(leave.created_at)}
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(leave.status)}>{leave.status.toLowerCase()}</Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="amber">{leave.leave_type || 'Leave'}</Badge>
                    {leave.duration && <Badge variant="neutral">{leave.duration}</Badge>}
                  </div>

                  <p className="mt-3 text-xs font-medium text-slate-600">
                    {formatDate(leave.start_date)} → {formatDate(leave.end_date)}
                  </p>
                  {leave.reason && (
                    <p className="mt-2 rounded-xl bg-[#F8F9FA] p-3 text-sm text-slate-700">
                      {leave.reason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  {isPending && (
                    <>
                      <Button
                        variant="success"
                        size="sm"
                        className="flex-1"
                        disabled={isBusy}
                        isLoading={isBusy}
                        onClick={() => handleAction(leave, 'accept')}
                        leftIcon={<Check className="h-4 w-4" />}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        className="flex-1"
                        disabled={isBusy}
                        onClick={() => handleAction(leave, 'reject')}
                        leftIcon={<X className="h-4 w-4" />}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => setDeleteTarget(leave)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleAction(deleteTarget, 'delete')}
        title="Delete Leave Request"
        message={`Remove the leave request from ${deleteTarget?.employee_name || 'this employee'}? The employee will be notified.`}
        confirmLabel="Delete"
        isLoading={busyId === deleteTarget?.id}
      />
    </div>
  );
}
