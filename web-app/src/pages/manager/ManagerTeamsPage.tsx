import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, Search, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchManagerTeams } from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ManagerTeam } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { getStatusVariant } from '../../utils/format';

export default function ManagerTeamsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [teams, setTeams] = useState<ManagerTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchManagerTeams(user.id);
      setTeams(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.team_name.toLowerCase().includes(q) ||
        (t.project_title || '').toLowerCase().includes(q)
    );
  }, [teams, debouncedQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teams"
        description="Manage teams you have created across your active projects."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button size="sm" onClick={() => navigate('/manager/teams/new')} leftIcon={<Plus className="h-4 w-4" />}>
              Create Team
            </Button>
          </>
        }
      />

      <Input
        placeholder="Search teams or projects..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
        containerClassName="w-full sm:max-w-xs"
      />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No teams created yet"
          description="Build a team by selecting a project, managers, and employees."
          action={
            <Button size="sm" onClick={() => navigate('/manager/teams/new')} leftIcon={<Plus className="h-4 w-4" />}>
              Create Team
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((team) => (
            <Card key={team.team_id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{team.team_name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{team.project_title || '—'}</p>
                </div>
                {team.project_status && (
                  <Badge variant={getStatusVariant(team.project_status)}>{team.project_status}</Badge>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>Created by <strong className="text-slate-800">{team.manager_name}</strong></span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                  <Users className="h-3.5 w-3.5 text-[#B47C00]" />
                  {team.team_size}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
