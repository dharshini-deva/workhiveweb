import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import {
  createTeam,
  fetchManagerProjects,
  fetchUsersByRole,
} from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ManagerProject, SelectableUser } from '../../types';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormFields';
import { ErrorState, Skeleton } from '../../components/ui/States';

export default function CreateTeamPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const preselectedProjectId = (location.state as { projectId?: number } | null)?.projectId;

  const [projects, setProjects] = useState<ManagerProject[]>([]);
  const [managers, setManagers] = useState<SelectableUser[]>([]);
  const [employees, setEmployees] = useState<SelectableUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [teamName, setTeamName] = useState('');
  const [projectId, setProjectId] = useState(preselectedProjectId ? String(preselectedProjectId) : '');
  const [selectedManagerIds, setSelectedManagerIds] = useState<number[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [projData, mgrData, empData] = await Promise.all([
          fetchManagerProjects(user.id),
          fetchUsersByRole('Manager'),
          fetchUsersByRole('Employee'),
        ]);
        if (!active) return;
        setProjects(projData);
        setManagers(mgrData);
        setEmployees(empData);
        if (!preselectedProjectId && projData.length > 0) {
          setProjectId(String(projData[0].id));
        }
        setSelectedManagerIds([Number(user.id)]);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, preselectedProjectId]);

  const toggleId = (id: number, list: number[], setList: (next: number[]) => void) => {
    setList(list.includes(id) ? list.filter((v) => v !== id) : [...list, id]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!teamName.trim()) {
      toast.error('Team name is required');
      return;
    }
    if (!projectId) {
      toast.error('Please select a project');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createTeam({
        creator_id: user.id,
        project_id: projectId,
        team_name: teamName,
        manager_ids: selectedManagerIds,
        member_ids: selectedMemberIds,
      });
      if (res.success) {
        toast.success('Team created', res.message);
        navigate('/manager/teams');
      } else {
        toast.error('Could not create team', res.message);
      }
    } catch (err) {
      toast.error('Could not create team', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create Team"
        description="Assign managers and employees to one of your projects."
        actions={
          <Button variant="outline" size="sm" onClick={() => navigate('/manager/teams')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        }
      />

      {loading ? (
        <Card className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-24 w-full" />
        </Card>
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Team Name"
                placeholder="e.g. Core Mobile Squad"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                required
              />
              <Select
                label="Project"
                placeholder="Select a project"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                options={projects.map((p) => ({ value: String(p.id), label: p.title }))}
                required
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Assign Managers ({selectedManagerIds.length} selected)
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {managers.map((m) => {
                  const active = selectedManagerIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleId(m.id, selectedManagerIds, setSelectedManagerIds)}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-[#FDB913] bg-[#FFFBEB]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <Avatar src={m.profile_image} name={m.full_name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{m.full_name}</p>
                        <p className="truncate text-xs text-slate-500">{m.email}</p>
                      </div>
                      {active && <Check className="h-4 w-4 shrink-0 text-[#B47C00]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Assign Employees ({selectedMemberIds.length} selected)
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {employees.map((emp) => {
                  const active = selectedMemberIds.includes(emp.id);
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => toggleId(emp.id, selectedMemberIds, setSelectedMemberIds)}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-[#FDB913] bg-[#FFFBEB]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <Avatar src={emp.profile_image} name={emp.full_name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{emp.full_name}</p>
                        <p className="truncate text-xs text-slate-500">{emp.email}</p>
                      </div>
                      {active && <Check className="h-4 w-4 shrink-0 text-[#B47C00]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Button variant="outline" onClick={() => navigate('/manager/teams')}>
                Cancel
              </Button>
              <Button type="submit" isLoading={submitting} leftIcon={<Users className="h-4 w-4" />}>
                Create Team
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
