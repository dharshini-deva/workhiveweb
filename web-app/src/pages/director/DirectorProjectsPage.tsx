import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, FolderKanban, RefreshCw, Search, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchDirectorProjects } from '../../services/directorService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { DirectorProject } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDate, getProjectProgress, getStatusVariant } from '../../utils/format';

export default function DirectorProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<DirectorProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const debouncedQuery = useDebounce(query, 200);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDirectorProjects(user.id);
      setProjects(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const statuses = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.status).filter(Boolean)))],
    [projects]
  );

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.owner_name.toLowerCase().includes(q)
      );
    });
  }, [projects, debouncedQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects Overview"
        description="Track every project across managers and teams."
        actions={
          <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search projects or managers..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          containerClassName="w-full sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === st
                  ? 'bg-[#FDB913] text-slate-950 font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No projects found"
          description="Projects created by managers will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const progress = getProjectProgress(project.status);
            return (
              <Card key={project.id} className="flex flex-col gap-4 transition hover:border-[#FDB913]/50">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{project.title}</h3>
                  <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span>Progress</span>
                    <span className="font-semibold text-slate-700">{progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#FDB913] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>{project.teams_count} teams</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{formatDate(project.deadline)}</span>
                  </div>
                  <div className="col-span-2 text-slate-500">
                    Manager: <span className="font-medium text-slate-800">{project.owner_name}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
