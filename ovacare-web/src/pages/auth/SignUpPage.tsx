import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { RoleToggle } from '../../components/RoleToggle';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage } from '../../utils/helpers';
import type { UserRole } from '../../types';

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [role, setRole] = useState<UserRole>('Patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.signup({
        role,
        full_name: fullName,
        email,
        phone,
        password,
        confirm_password: confirmPassword,
      });
      if (res.success) {
        toast.success(res.message || 'Account created successfully! Please log in.');
        navigate('/login');
      } else {
        setError(res.message || 'Signup failed.');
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
          <Link to="/" className="mb-3">
            <img
              src="/ovarylogo.png"
              alt="OvaCare"
              className="h-12 w-12 rounded-2xl object-contain bg-white p-1.5 shadow-[var(--shadow-card)] border border-[#E6DCFA]"
            />
          </Link>
          <h1 className="text-3xl font-extrabold text-[#4D2680] tracking-tight">Create Account</h1>
          <p className="mt-1.5 text-sm text-slate-600">Sign up as Doctor or Patient to get started</p>
        </div>

        <div className="rounded-3xl bg-white/95 backdrop-blur-sm border border-[#E6DCFA] p-6 sm:p-8 shadow-[var(--shadow-ova)]">
          <RoleToggle value={role} onChange={setRole} />

          <p className="mt-3 text-center text-xs text-slate-500">
            {role === 'Doctor'
              ? 'Doctor account can manage patients, view reports and appointments.'
              : 'Patient account can track PCOS progress and view AI suggestions.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<User className="h-4 w-4" />}
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
              required
            />
            <Input
              label="Phone Number"
              type="tel"
              placeholder="+1 234 567 8900"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<Phone className="h-4 w-4" />}
              required
            />
            <Input
              label="Password"
              isPassword
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="new-password"
              required
            />
            <Input
              label="Confirm Password"
              isPassword
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="new-password"
              required
            />

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading} className="mt-1">
              Sign Up as {role}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#7D52D9] hover:text-[#4D2680]">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
