import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { RoleToggle } from '../../components/RoleToggle';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage } from '../../utils/helpers';
import type { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, hasRole, loginUser } = useAuth();
  const toast = useToast();

  const [role, setRole] = useState<UserRole>('Patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to={hasRole('Doctor') ? '/doctor' : '/patient'} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login({ email, password, role });
      if (res.success && res.user) {
        const normalizedRole: UserRole =
          res.user.role.toLowerCase() === 'doctor' ? 'Doctor' : 'Patient';

        loginUser({
          id: Number(res.user.id),
          role: normalizedRole,
          full_name: res.user.full_name,
          email: res.user.email,
          phone: res.user.phone,
        });

        toast.success(res.message || 'Login successful');
        navigate(normalizedRole === 'Doctor' ? '/doctor' : '/patient', { replace: true });
      } else {
        setError(res.message || 'Invalid login credentials.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ova-lavender flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md animate-fade-up">
        <div className="flex flex-col items-center text-center mb-6">
          <Link to="/" className="mb-3 inline-flex items-center gap-2.5 group">
            <img
              src="/ovarylogo.png"
              alt="OvaCare"
              className="h-14 w-14 rounded-2xl object-contain bg-white p-1.5 shadow-[var(--shadow-card)] border border-[#E6DCFA] group-hover:scale-105 transition"
            />
          </Link>
          <h1 className="text-3xl font-extrabold text-[#4D2680] tracking-tight">PCOS Management</h1>
          <p className="mt-1.5 text-sm text-slate-600">Login as Doctor or Patient to continue</p>
        </div>

        <div className="rounded-3xl bg-white/95 backdrop-blur-sm border border-[#E6DCFA] p-6 sm:p-8 shadow-[var(--shadow-ova)]">
          <RoleToggle value={role} onChange={setRole} />

          <p className="mt-4 text-center text-xs text-slate-500 leading-relaxed">
            {role === 'Doctor'
              ? 'Doctor can view patient reports, progress and appointments.'
              : 'Patient can answer PCOS questions, track progress and view AI suggestions.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              isPassword
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="current-password"
              required
            />

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Login as {role}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm">
            <Link
              to="/forgot-password"
              className="font-semibold text-[#7D52D9] hover:text-[#4D2680] transition"
            >
              Forgot password?
            </Link>
            <Link
              to="/signup"
              className="font-semibold text-[#7D52D9] hover:text-[#4D2680] transition"
            >
              Sign up
            </Link>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Use your existing OvaCare app account — connected directly to the shared MySQL database.
        </p>
      </div>
    </div>
  );
};
