import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarOff, ChevronRight, RefreshCw, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchHrDirectory, fetchLeaveRequests } from '../../services/hrService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { HrEmployee, LeaveRequest } from '../../types';
import { PageHeader, Card, StatCard, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { CardsSkeleton, EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { getStatusVariant } from '../../utils/format';

export default function HrDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<HrEmployee[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [empData, leaveData] = await Promise.all([
        fetchHrDirectory(),
        fetchLeaveRequests(),
      ]);
      setEmployees(empData);
      setLeaves(leaveData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pendingLeaves = leaves.filter((l) => l.status.toUpperCase() === 'PENDING').length;
  const activeCount = employees.filter((e) => e.status_text.toLowerCase() === 'active').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.full_name || 'HR'}`}
        description="Review leave requests, notifications, and your employee directory."
        actions={
          <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      {loading ? (
        <>
          <CardsSkeleton count={3} />
          <ListSkeleton rows={4} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total Staff"
              value={employees.length}
              subtitle={`${activeCount} active`}
              icon={<Users className="h-5 w-5" />}
              accent="amber"
              onClick={() => navigate('/hr/employees')}
            />
            <StatCard
              label="Pending Leaves"
              value={pendingLeaves}
              subtitle={`${leaves.length} total requests`}
              icon={<CalendarOff className="h-5 w-5" />}
              accent="rose"
              onClick={() => navigate('/hr/leaves')}
            />
            <StatCard
              label="Notifications"
              value="Alerts"
              subtitle="View recent updates"
              icon={<Bell className="h-5 w-5" />}
              accent="sky"
              onClick={() => navigate('/hr/notifications')}
            />
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Employee Directory</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/hr/employees')}>
                View all
              </Button>
            </div>
            {employees.length === 0 ? (
              <EmptyState icon={<Users className="h-6 w-6" />} title="No employees found" />
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {employees.slice(0, 6).map((emp) => (
                  <Card
                    key={emp.id}
                    onClick={() => navigate(`/hr/employees/${emp.id}`, { state: { employee: emp } })}
                    className="flex cursor-pointer items-center gap-3.5 transition hover:border-[#FDB913]/60"
                  >
                    <Avatar src={emp.profile_image} name={emp.full_name} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{emp.full_name}</p>
                      <p className="truncate text-xs text-slate-500">{emp.role} • {emp.email}</p>
                    </div>
                    <Badge variant={getStatusVariant(emp.status_text)}>{emp.status_text}</Badge>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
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
