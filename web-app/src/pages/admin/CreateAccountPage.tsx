import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { createUserAccount } from '../../services/adminService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormFields';
import { FilePicker } from '../../components/ui/FilePicker';
import { isValidEmail, isValidPhone } from '../../utils/format';

const CREATABLE_ROLES = ['Director', 'Manager', 'HR', 'Employee'] as const;

export default function CreateAccountPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [role, setRole] = useState<string>('Employee');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!role) next.role = 'Role is required';
    if (!fullName.trim()) next.fullName = 'Full name is required';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address';
    if (password.length < 4) next.password = 'Password must be at least 4 characters';
    if (!isValidPhone(phone)) next.phone = 'Enter a 10-digit phone number';
    if (!dob) next.dob = 'Date of birth is required';
    if (!profileImage) next.profileImage = 'Profile photo is required by backend';
    if (!resume) next.resume = 'Resume file is required by backend';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !validate() || !profileImage || !resume) return;

    setSubmitting(true);
    try {
      const res = await createUserAccount({
        admin_id: user.id,
        role,
        full_name: fullName,
        email,
        password,
        phone,
        dob,
        profile_image: profileImage,
        resume,
      });
      if (res.success) {
        toast.success('Account created', res.message);
        navigate('/admin');
      } else {
        toast.error('Failed to create account', res.message);
      }
    } catch (err) {
      toast.error('Request failed', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create Account"
        description="Provision a new Director, Manager, HR, or Employee user with profile photo and resume."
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

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Account Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              options={CREATABLE_ROLES.map((r) => ({ value: r, label: r }))}
              error={errors.role}
              required
            />
            <Input
              label="Full Name"
              placeholder="e.g. Priya Sharma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              required
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Set initial password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              required
            />
            <Input
              label="Phone Number"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={errors.phone}
              required
            />
            <Input
              label="Date of Birth"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              error={errors.dob}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FilePicker
              label="Profile Photo"
              accept="image/*"
              file={profileImage}
              onChange={setProfileImage}
              hint="PNG or JPG recommended"
              error={errors.profileImage}
              required
            />
            <FilePicker
              label="Resume Document"
              accept="application/pdf,.pdf,.png,.jpg"
              file={resume}
              onChange={setResume}
              hint="PDF format recommended"
              error={errors.resume}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
            <Button variant="outline" onClick={() => navigate('/admin')}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting} leftIcon={<UserPlus className="h-4 w-4" />}>
              Create {role} Account
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
