import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowLeft } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormFields';
import { USER_ROLES, type UserRole } from '../../types';
import { loginUser } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { isValidEmail, roleHomePath } from '../../utils/format';

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [role, setRole] = useState<UserRole | ''>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ role?: string; email?: string; password?: string }>({});

  if (isAuthenticated && user) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  const validate = () => {
    const next: { role?: string; email?: string; password?: string } = {};
    if (!role) next.role = 'Please select your role to continue';
    if (!email.trim()) next.email = 'Email address is required';
    else if (!isValidEmail(email)) next.email = 'Enter a valid email address';
    if (!password) next.password = 'Password is required';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate() || !role) return;

    setIsLoading(true);
    try {
      const result = await loginUser(email, password, role);
      if (result.success && result.user) {
        login(result.user);
        toast.success(`Welcome back, ${result.user.full_name}`);
        navigate(roleHomePath(result.user.role), { replace: true });
      } else {
        setError(result.message || 'Invalid credentials');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to sign in. Please check your connection and try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <Link
          to="/"
          className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <Logo size="lg" showText={false} />
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Welcome to WorkHive
            </h1>
            <p className="mt-1 text-sm text-slate-500">Select your role and sign in to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <Select
              label="Role Selection"
              placeholder="Select Role to Continue"
              value={role}
              onChange={(e) => {
                setRole(e.target.value as UserRole);
                setFieldErrors((p) => ({ ...p, role: undefined }));
              }}
              options={USER_ROLES.map((r) => ({ value: r, label: r }))}
              error={fieldErrors.role}
              required
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              leftIcon={<Mail className="h-4 w-4" />}
              error={fieldErrors.email}
              required
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              leftIcon={<Lock className="h-4 w-4" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="rounded-md p-1 text-slate-400 transition hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              error={fieldErrors.password}
              required
            />

            <Button type="submit" size="lg" className="mt-2 w-full" isLoading={isLoading}>
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
            By continuing, you agree to the{' '}
            <span className="font-medium text-[#B47C00]">Terms of Service</span> and{' '}
            <span className="font-medium text-[#B47C00]">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
