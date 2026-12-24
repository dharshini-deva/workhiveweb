import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, FolderKanban, Plus, RefreshCw, Search, Upload, Users } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { fetchManagerProjects, uploadProjectFile } from '../../services/managerService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { ManagerProject } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { FilePicker } from '../../components/ui/FilePicker';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatCurrency, formatDate, getProjectProgress, getStatusVariant } from '../../utils/format';

export default function ManagerProjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [projects, setProjects] = useState<ManagerProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);

  const [uploadTarget, setUploadTarget] = useState<ManagerProject | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchManagerProjects(user.id);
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

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [projects, debouncedQuery]);

  const handleUpload = async () => {
    if (!uploadTarget || !file) {
      toast.error('Please select a file to upload');
      return;
    }
    setUploading(true);
    try {
      const res = await uploadProjectFile(uploadTarget.id, file);
      if (res.success) {
        toast.success('File uploaded', `${file.name} attached to ${uploadTarget.title}.`);
        setUploadTarget(null);
        setFile(null);
      } else {
        toast.error('Upload failed', res.message);
      }
    } catch (err) {
      toast.error('Upload failed', getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="View projects you manage, track progress, and attach project documents."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button size="sm" onClick={() => navigate('/manager/projects/new')} leftIcon={<Plus className="h-4 w-4" />}>
              Create Project
            </Button>
          </>
        }
      />

      <Input
        placeholder="Search projects..."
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
          icon={<FolderKanban className="h-6 w-6" />}
          title="No projects yet"
          description="Create your first project to organize teams and track employee progress."
          action={
            <Button size="sm" onClick={() => navigate('/manager/projects/new')} leftIcon={<Plus className="h-4 w-4" />}>
              Create Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((project) => {
            const progress = getProjectProgress(project.status);
            return (
              <Card key={project.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{project.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{project.description}</p>
                  </div>
                  <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span>Progress</span>
                    <span className="font-semibold text-slate-700">{progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#FDB913] transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Due: {formatDate(project.deadline)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>{project.team_count ?? 0} teams • {project.member_count ?? 0} members</span>
                  </div>
                  <div className="text-slate-500">
                    Budget: <span className="font-semibold text-slate-800">{formatCurrency(project.budget)}</span>
                  </div>
                  <div className="text-right text-slate-500">
                    Review: <span className="font-medium text-slate-800">{formatDate(project.review_on)}</span>
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setUploadTarget(project);
                      setFile(null);
                    }}
                    leftIcon={<Upload className="h-3.5 w-3.5" />}
                  >
                    Upload File
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/manager/teams/new', { state: { projectId: project.id } })}
                    leftIcon={<Users className="h-3.5 w-3.5" />}
                  >
                    Add Team
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(uploadTarget)}
        onClose={() => setUploadTarget(null)}
        title="Upload Project File"
        description={`Attach a document to ${uploadTarget?.title || 'project'} (PDF, DOC, DOCX, XLS, XLSX, JPG, PNG — max 5 MB).`}
        footer={
          <>
            <Button variant="outline" onClick={() => setUploadTarget(null)} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} isLoading={uploading} disabled={!file} leftIcon={<Upload className="h-4 w-4" />}>
              Upload
            </Button>
          </>
        }
      >
        <FilePicker
          label="Select Document"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
          file={file}
          onChange={setFile}
          hint="Maximum file size: 5 MB"
          required
        />
      </Modal>
    </div>
  );
}
