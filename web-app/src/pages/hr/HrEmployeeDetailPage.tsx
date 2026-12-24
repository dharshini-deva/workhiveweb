import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Mail, Phone, Shield } from 'lucide-react';
import { fetchHrEmployeeById } from '../../services/hrService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { HrEmployee } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { formatDate, getStatusVariant } from '../../utils/format';

export default function HrEmployeeDetailPage() {
  const { employeeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initial = (location.state as { employee?: HrEmployee } | null)?.employee || null;
  const [employee, setEmployee] = useState<HrEmployee | null>(initial);
  const [loading, setLoading] = useState(!initial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!employeeId) return;
    let active = true;
    (async () => {
      if (!initial) setLoading(true);
      try {
        const data = await fetchHrEmployeeById(employeeId);
        if (active) setEmployee(data);
      } catch (err) {
        if (active && !initial) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [employeeId, initial]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Employee Details"
        actions={
          <Button variant="outline" size="sm" onClick={() => navigate('/hr/employees')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        }
      />

      {loading ? (
        <Card className="space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
          <Skeleton className="h-24 w-full" />
        </Card>
      ) : error ? (
        <ErrorState message={error} onRetry={() => navigate('/hr/employees')} />
      ) : employee ? (
        <Card className="space-y-6">
          <div className="flex flex-col items-center gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:text-left">
            <Avatar src={employee.profile_image} name={employee.full_name} size="xl" />
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{employee.full_name}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="amber">{employee.role}</Badge>
                <Badge variant={getStatusVariant(employee.status_text)}>{employee.status_text}</Badge>
              </div>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F8F9FA] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Mail className="h-3.5 w-3.5" /> Email
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 break-all">{employee.email}</dd>
            </div>
            <div className="rounded-xl bg-[#F8F9FA] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Phone className="h-3.5 w-3.5" /> Phone
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{employee.phone || '—'}</dd>
            </div>
            <div className="rounded-xl bg-[#F8F9FA] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Shield className="h-3.5 w-3.5" /> Employee ID
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                EMP-{String(employee.id).padStart(4, '0')}
              </dd>
            </div>
            <div className="rounded-xl bg-[#F8F9FA] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" /> Joined On
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{formatDate(employee.created_at)}</dd>
            </div>
          </dl>
        </Card>
      ) : null}
    </div>
  );
}
