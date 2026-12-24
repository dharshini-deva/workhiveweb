import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, RefreshCw, Search, Users } from 'lucide-react';
import { fetchHrDirectory } from '../../services/hrService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { HrEmployee } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { getStatusVariant } from '../../utils/format';

export default function HrEmployeesPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<HrEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Employee' | 'Manager'>('All');
  const debouncedQuery = useDebounce(query, 200);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHrDirectory();
      setEmployees(data);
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
    const q = debouncedQuery.trim().toLowerCase();
    return employees.filter((e) => {
      if (roleFilter !== 'All' && e.role.toLowerCase() !== roleFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        e.full_name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.phone || '').includes(q)
      );
    });
  }, [employees, roleFilter, debouncedQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Directory"
        description="Browse active managers and employees across WorkHive."
        actions={
          <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search name, email, or phone..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          containerClassName="w-full sm:max-w-xs"
        />
        <div className="flex gap-1.5">
          {(['All', 'Employee', 'Manager'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRoleFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                roleFilter === tab
                  ? 'bg-[#FDB913] text-slate-950 font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <ListSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Users className="h-6 w-6" />} title="No staff found" description="Adjust your search or role filter." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((emp) => (
            <Card
              key={emp.id}
              onClick={() => navigate(`/hr/employees/${emp.id}`, { state: { employee: emp } })}
              className="flex cursor-pointer items-center gap-4 transition hover:border-[#FDB913]/60 hover:shadow-md hover:shadow-slate-900/5"
            >
              <Avatar src={emp.profile_image} name={emp.full_name} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-slate-900">{emp.full_name}</p>
                <p className="truncate text-sm text-slate-500">{emp.email}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge variant="neutral">{emp.role}</Badge>
                  <Badge variant={getStatusVariant(emp.status_text)}>{emp.status_text}</Badge>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
