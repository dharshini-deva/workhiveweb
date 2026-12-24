import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Mail, Phone, Save, Shield } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { fetchUserProfile, updateUserDetails } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { UserProfile } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { isValidEmail, isValidPhone } from '../../utils/format';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role.toLowerCase() === 'admin';

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUserProfile(user.id);
      setProfile(data);
      setFullName(data.full_name);
      setEmail(data.email);
      setPhone(data.phone);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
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
      const res = await updateUserDetails({
        user_id: user.id,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: profile.role,
      });
      if (res.success) {
        toast.success('Profile updated');
        setProfile((p) => (p ? { ...p, full_name: fullName.trim(), email: email.trim(), phone: phone.trim() } : p));
        updateUser({ full_name: fullName.trim(), email: email.trim() });
        setEditing(false);
      } else {
        toast.error('Update failed', res.message);
      }
    } catch (err) {
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your account details and session."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Sign out
          </Button>
        }
      />

      {loading ? (
        <Card className="space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </Card>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : profile ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="flex flex-col items-center text-center lg:col-span-1">
            <Avatar src={profile.profile_image} name={profile.full_name} size="xl" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">{profile.full_name}</h2>
            <Badge variant="amber" className="mt-2">
              {profile.role}
            </Badge>
            <div className="mt-5 w-full space-y-2.5 border-t border-slate-100 pt-5 text-left text-sm">
              <div className="flex items-center gap-2.5 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400" />
                <span className="truncate">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{profile.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>DOB: {profile.dob || '—'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Shield className="h-4 w-4 text-slate-400" />
                <span>ID: #{profile.id}</span>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Account Information</h3>
                <p className="text-xs text-slate-500">
                  {isAdmin
                    ? 'Update your profile information saved in the database.'
                    : 'Contact your system administrator to change account details.'}
                </p>
              </div>
              {isAdmin && !editing && (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="mt-5 space-y-4">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone number"
                />
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditing(false);
                      setFullName(profile.full_name);
                      setEmail(profile.email);
                      setPhone(profile.phone);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" isLoading={saving} leftIcon={<Save className="h-4 w-4" />}>
                    Save changes
                  </Button>
                </div>
              </form>
            ) : (
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ['Full Name', profile.full_name],
                  ['Role', profile.role],
                  ['Email Address', profile.email],
                  ['Phone', profile.phone || '—'],
                  ['Date of Birth', profile.dob || '—'],
                  ['Account ID', `#${profile.id}`],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl bg-[#F8F9FA] p-3.5">
                    <dt className="text-xs font-medium text-slate-500">{label}</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900 break-all">{val}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Card>
        </div>
      ) : null}
    </div>
  );
}
