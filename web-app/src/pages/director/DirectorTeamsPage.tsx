import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchDirectorTeamDetail, fetchDirectorTeams } from '../../services/directorService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { DirectorTeam, DirectorTeamDetail } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ListSkeleton, Skeleton } from '../../components/ui/States';
import { getStatusVariant } from '../../utils/format';

export default function DirectorTeamsPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<DirectorTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detail, setDetail] = useState<DirectorTeamDetail | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDirectorTeams(user.id);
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

  const openDetail = async (teamId: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);
    try {
      const data = await fetchDirectorTeamDetail(teamId);
      setDetail(data);
    } catch (err) {
      setDetailError(getApiErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.team_name.toLowerCase().includes(q) ||
        (t.project_title || '').toLowerCase().includes(q) ||
        t.manager_name.toLowerCase().includes(q)
    );
  }, [teams, debouncedQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teams"
        description="Inspect project teams, assigned managers, and team members."
        actions={
          <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      <Input
        placeholder="Search teams, projects, or managers..."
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
          title="No teams found"
          description="Teams created by managers will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((team) => (
            <Card
              key={team.team_id}
              onClick={() => openDetail(team.team_id)}
              className="cursor-pointer transition hover:border-[#FDB913]/60 hover:shadow-md hover:shadow-slate-900/5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{team.team_name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {team.project_title || 'Unlinked project'}
                  </p>
                </div>
                {team.project_status && (
                  <Badge variant={getStatusVariant(team.project_status)}>{team.project_status}</Badge>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>Lead: <strong className="text-slate-800">{team.manager_name}</strong></span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                  <Users className="h-3.5 w-3.5 text-[#B47C00]" />
                  {team.team_size}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detail?.team_name || 'Team Details'}
        description={detail?.project_title ? `Project: ${detail.project_title}` : undefined}
        maxWidth="max-w-lg"
      >
        {detailLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : detailError ? (
          <ErrorState message={detailError} />
        ) : detail ? (
          <div className="space-y-5">
            {detail.project_status && (
              <Badge variant={getStatusVariant(detail.project_status)}>{detail.project_status}</Badge>
            )}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Managers ({detail.managers.length})
              </h4>
              {detail.managers.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No managers assigned.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {detail.managers.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 rounded-xl bg-[#F8F9FA] p-2.5">
                      <Avatar src={m.image} name={m.name} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.role}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Members ({detail.members.length})
              </h4>
              {detail.members.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No team members assigned.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {detail.members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 rounded-xl bg-[#F8F9FA] p-2.5">
                      <Avatar src={m.image} name={m.name} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.role}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
