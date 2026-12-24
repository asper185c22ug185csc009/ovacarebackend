import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Skeleton } from '../../components/ui/Skeleton';
import { patientService } from '../../services/patientService';
import { authService } from '../../services/authService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../utils/helpers';
import type { PatientDetails } from '../../types';

export const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [patientDetails, setPatientDetails] = useState<PatientDetails | null>(null);

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    patientService
      .getProfile(user.id)
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setFullName(res.data.user.full_name || user.full_name);
        setEmail(res.data.user.email || user.email);
        setPhone(res.data.user.phone || user.phone);
        setAvatarUrl(resolveMediaUrl(res.data.user.profile_url));
        setPatientDetails(res.data.patient_details);
      })
      .catch((err) => {
        if (active) toast.error(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, toast]);

  const handleLogout = () => {
    setLogoutOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      const res = await authService.deletePatientAccount(user.id);
      if (res.success) {
        toast.success(res.message || 'Account deleted successfully.');
        setDeleteOpen(false);
        logout();
        navigate('/login', { replace: true });
      } else {
        toast.error(res.message || 'Failed to delete account.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <GradientHeader
        title="Profile"
        subtitle="Manage your account and personal health details"
      />

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Card className="space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="h-24 w-24 rounded-full object-cover border-4 border-[#F0E6FF] shadow-md"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#F0E6FF] text-3xl font-extrabold text-[#7D52D9] border-4 border-white shadow-md">
                {getInitials(fullName)}
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-[#2E1959]">{fullName}</h2>
              {patientDetails?.patient_since && (
                <p className="text-xs font-medium text-slate-500">
                  Patient since {patientDetails.patient_since}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 border-t border-[#F0E6FF] pt-5">
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3ECFF] text-[#7D52D9]">
                <Mail className="h-4 w-4" />
              </div>
              <span>{email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3ECFF] text-[#7D52D9]">
                <Phone className="h-4 w-4" />
              </div>
              <span>{phone || '—'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3ECFF] text-[#7D52D9]">
                <UserIcon className="h-4 w-4" />
              </div>
              <span>{patientDetails?.age ? `${patientDetails.age} years` : 'Age not set'}</span>
            </div>
          </div>

          {patientDetails && (
            <div className="grid grid-cols-3 gap-3 border-t border-[#F0E6FF] pt-5 text-center">
              <div className="rounded-2xl bg-[#FAF7FF] p-3 border border-[#EDE3FF]">
                <p className="text-[11px] font-medium text-slate-500">Height</p>
                <p className="text-sm font-bold text-[#2E1959]">
                  {patientDetails.height_cm ? `${patientDetails.height_cm} cm` : '—'}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF7FF] p-3 border border-[#EDE3FF]">
                <p className="text-[11px] font-medium text-slate-500">Weight</p>
                <p className="text-sm font-bold text-[#2E1959]">
                  {patientDetails.weight_kg ? `${patientDetails.weight_kg} kg` : '—'}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF7FF] p-3 border border-[#EDE3FF]">
                <p className="text-[11px] font-medium text-slate-500">BMI</p>
                <p className="text-sm font-bold text-[#2E1959]">
                  {patientDetails.bmi ? Number(patientDetails.bmi).toFixed(1) : '—'}
                </p>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="space-y-3">
        <Link to="/patient/profile/edit" className="block">
          <Card interactive className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3 text-sm font-semibold text-[#2E1959]">
              <Pencil className="h-4 w-4 text-[#7D52D9]" />
              Edit Profile
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </Card>
        </Link>

        <button type="button" onClick={() => setDeleteOpen(true)} className="w-full text-left cursor-pointer">
          <Card interactive className="flex items-center justify-between py-4 hover:border-rose-200">
            <div className="flex items-center gap-3 text-sm font-semibold text-rose-600">
              <Trash2 className="h-4 w-4" />
              Delete Account
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </Card>
        </button>
      </div>

      <Button
        fullWidth
        size="lg"
        leftIcon={<LogOut className="h-5 w-5" />}
        onClick={() => setLogoutOpen(true)}
      >
        Log Out
      </Button>

      <Dialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Logout"
        description="Are you sure you want to logout?"
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutOpen(false)}>Cancel</Button>
            <Button onClick={handleLogout}>Yes, Logout</Button>
          </>
        }
      />

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Account"
        description="This action is permanent. Your patient account and profile details will be deleted from the database."
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={handleDeleteAccount}>
              Delete Permanently
            </Button>
          </>
        }
      />
    </div>
  );
};
