import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, Plus, RefreshCw, Search, Shield, Trash2, Users } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fetchAllUsers, deleteAdminUser } from '../../services/adminService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { AdminUser } from '../../types';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { PageHeader, Card, StatCard, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { ConfirmDialog } from '../../components/ui/Modal';
import { CardsSkeleton, EmptyState, ErrorState } from '../../components/ui/States';

const ROLE_FILTERS = ['All', 'Director', 'Manager', 'HR', 'Employee', 'Admin'] as const;
const CHART_COLORS = ['#FDB913', '#0F172A', '#10B981', '#0EA5E9', '#64748B'];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 200);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllUsers();
      setUsers(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { Admin: 0, Director: 0, Manager: 0, HR: 0, Employee: 0 };
    users.forEach((u) => {
      const key = u.role.toLowerCase();
      if (key === 'admin') map.Admin += 1;
      else if (key === 'director') map.Director += 1;
      else if (key === 'manager') map.Manager += 1;
      else if (key === 'hr') map.HR += 1;
      else if (key === 'employee') map.Employee += 1;
    });
    return map;
  }, [users]);

  const chartData = useMemo(
    () => Object.entries(counts).map(([role, count]) => ({ role, count })),
    [counts]
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role.toLowerCase() !== roleFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.phone || '').includes(q)
      );
    });
  }, [users, roleFilter, debouncedSearch]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminUser(deleteTarget.id);
      if (res.success) {
        toast.success('User deleted', `${deleteTarget.full_name} has been removed.`);
        setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
        setDeleteTarget(null);
      } else {
        toast.error('Cannot delete user', res.message);
      }
    } catch (err) {
      toast.error('Delete failed', getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.full_name || 'Admin'}`}
        description="Manage organization user accounts, roles, and directory records."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={load}
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => navigate('/admin/create-account')}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Create Account
            </Button>
          </>
        }
      />

      {loading ? (
        <CardsSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Users" value={users.length} icon={<Users className="h-5 w-5" />} accent="amber" />
            <StatCard label="Managers" value={counts.Manager} icon={<Shield className="h-5 w-5" />} accent="slate" />
            <StatCard label="Employees" value={counts.Employee} icon={<Users className="h-5 w-5" />} accent="emerald" />
            <StatCard label="HR & Directors" value={counts.HR + counts.Director} icon={<Shield className="h-5 w-5" />} accent="sky" />
          </div>

          <Card>
            <h2 className="text-sm font-semibold text-slate-900">User Distribution by Role</h2>
            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <XAxis dataKey="role" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#F8F9FA' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={52}>
                    {chartData.map((entry, idx) => (
                      <Cell key={entry.role} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-0 overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
              <Input
                placeholder="Search by name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
                containerClassName="w-full sm:max-w-xs"
              />
              <div className="flex flex-wrap gap-1.5">
                {ROLE_FILTERS.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      roleFilter === role
                        ? 'bg-[#FDB913] text-slate-950 font-semibold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No matching users"
                  description="Try adjusting your search query or role filter."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3">User</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Phone</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((item) => {
                      const isAdminRow = item.role.toLowerCase() === 'admin';
                      return (
                        <tr key={item.id} className="transition hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <Avatar name={item.full_name} size="sm" />
                              <span className="font-semibold text-slate-900">{item.full_name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge variant={isAdminRow ? 'amber' : 'neutral'}>{item.role}</Badge>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{item.email}</td>
                          <td className="px-5 py-3.5 text-slate-600">{item.phone || '—'}</td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/admin/users/${item.id}/edit`, { state: { user: item } })}
                                leftIcon={<Pencil className="h-3.5 w-3.5" />}
                              >
                                Edit
                              </Button>
                              {!isAdminRow && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                  onClick={() => setDeleteTarget(item)}
                                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                                >
                                  Delete
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete User Account"
        message={`Are you sure you want to delete ${deleteTarget?.full_name} (${deleteTarget?.role})? This action permanently removes the user from the database.`}
        confirmLabel="Delete Account"
        isLoading={deleting}
      />
    </div>
  );
}
