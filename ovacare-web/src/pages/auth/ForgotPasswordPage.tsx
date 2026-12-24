import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage } from '../../utils/helpers';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({ email, password: newPassword });
      if (res.success) {
        toast.success(res.message || 'Password updated successfully.');
        navigate('/login');
      } else {
        setError(res.message || 'Password reset failed.');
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
          <img
            src="/ovarylogo.png"
            alt="OvaCare"
            className="h-12 w-12 rounded-2xl object-contain bg-white p-1.5 shadow-[var(--shadow-card)] border border-[#E6DCFA] mb-3"
          />
          <h1 className="text-3xl font-extrabold text-[#4D2680] tracking-tight">Reset Password</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your registered email and choose a new password
          </p>
        </div>

        <div className="rounded-3xl bg-white/95 backdrop-blur-sm border border-[#E6DCFA] p-6 sm:p-8 shadow-[var(--shadow-ova)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Registered Email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />
            <Input
              label="New Password"
              isPassword
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              required
            />
            <Input
              label="Confirm New Password"
              isPassword
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              required
            />

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Update Password
            </Button>
          </form>

          <Link
            to="/login"
            className="mt-5 flex items-center justify-center gap-1.5 text-sm font-semibold text-[#7D52D9] hover:text-[#4D2680]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};
