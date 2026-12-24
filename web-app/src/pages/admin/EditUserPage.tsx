import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { fetchAllUsers, updateAdminUser } from '../../services/adminService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { AdminUser } from '../../types';
import { USER_ROLES } from '../../types';
import { useToast } from '../../store/ToastContext';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormFields';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { isValidEmail, isValidPhone } from '../../utils/format';

export default function EditUserPage() {
  const { userId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const initialUser = (location.state as { user?: AdminUser } | null)?.user || null;

  const [loading, setLoading] = useState(!initialUser);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState(initialUser?.full_name || '');
  const [email, setEmail] = useState(initialUser?.email || '');
  const [phone, setPhone] = useState(initialUser?.phone || '');
  const [role, setRole] = useState(initialUser?.role || 'Employee');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialUser || !userId) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const list = await fetchAllUsers();
        const found = list.find((u) => String(u.id) === String(userId));
        if (!active) return;
        if (!found) {
          setError('User account not found.');
        } else {
          setFullName(found.full_name);
          setEmail(found.email);
          setPhone(found.phone || '');
          setRole(found.role);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialUser, userId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    if (!fullName.trim()) {
      toast.error('Full name is required');
      return;
    }
    if (!isValidEmail(email)) {
      toast.error('Enter a valid email address');
      return;
    }
    if (phone && !isValidPhone(phone)) {
      toast.error('Phone number must be 10 digits');
      return;
    }

    setSaving(true);
    try {
      const res = await updateAdminUser({
        user_id: userId,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
      });
      if (res.success) {
        toast.success('User updated', res.message);
        navigate('/admin');
      } else {
        toast.error('Update failed', res.message);
      }
    } catch (err) {
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Edit User"
        description={`Update account details for user #${userId}.`}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin')}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>
        }
      />

      {loading ? (
        <Card className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </Card>
      ) : error ? (
        <ErrorState message={error} onRetry={() => navigate('/admin')} />
      ) : (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              options={USER_ROLES.map((r) => ({ value: r, label: r }))}
              required
            />
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Button variant="outline" onClick={() => navigate('/admin')}>
                Cancel
              </Button>
              <Button type="submit" isLoading={saving} leftIcon={<Save className="h-4 w-4" />}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
