import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  ChevronRight,
  Clock,
  Users,
} from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorService } from '../../services/doctorService';
import { useAuth } from '../../store/AuthContext';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../utils/helpers';
import type { DoctorAppointmentItem, DoctorPatientSummary } from '../../types';

function statusTone(status: string): 'red' | 'amber' | 'teal' {
  const s = status.toLowerCase();
  if (s === 'vital') return 'red';
  if (s === 'moderate') return 'amber';
  return 'teal';
}

export const DoctorDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<DoctorPatientSummary[]>([]);
  const [appointments, setAppointments] = useState<DoctorAppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      doctorService.getAllPatients(),
      doctorService.getAppointments(user.id),
    ])
      .then(([pRes, aRes]) => {
        if (!active) return;
        if (pRes.status) setPatients(pRes.patients || []);
        if (aRes.success) setAppointments(aRes.data || []);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const vitalCount = patients.filter((p) => p.status.toLowerCase() === 'vital').length;
  const upcomingPending = appointments.filter((a) => a.status === 'pending').slice(0, 4);

  return (
    <div className="space-y-6">
      <GradientHeader
        variant="greeting"
        eyebrow="Welcome Back,"
        title={`Dr. ${user?.full_name || 'Doctor'}`}
        subtitle="Monitor patient progress, review medical reports, and respond to consultation requests."
        right={
          <Link
            to="/doctor/appointments"
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-[#6B29CF] shadow-sm hover:bg-[#F8F3FF] transition"
          >
            <CalendarClock className="h-4 w-4" />
            Manage Appointments
          </Link>
        }
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : (
          <>
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0E6FF] text-[#7D52D9]">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Patients</p>
                <p className="text-2xl font-extrabold text-[#2E1959]">{patients.length}</p>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Pending Requests</p>
                <p className="text-2xl font-extrabold text-[#2E1959]">{pendingCount}</p>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Vital Attention</p>
                <p className="text-2xl font-extrabold text-[#2E1959]">{vitalCount}</p>
              </div>
            </Card>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* My Patients List matching DoctorDashBoard.swift */}
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#2E1959]">My Patients</h2>
            <Link
              to="/doctor/patients"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#7D52D9] hover:text-[#4D2680]"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : patients.length === 0 ? (
            <EmptyState
              icon={<Users className="h-7 w-7" />}
              title="No patients found"
              description="Registered patients will automatically appear in this list."
            />
          ) : (
            <div className="space-y-2.5">
              {patients.slice(0, 6).map((patient) => {
                const avatar = resolveMediaUrl(patient.profile_image);
                return (
                  <Link
                    key={patient.id}
                    to={`/doctor/patients/${patient.id}`}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#F0E6FF] bg-[#FAF7FF]/60 p-3.5 hover:bg-white hover:border-[#D9C7FF] hover:shadow-sm transition"
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={patient.name}
                        className="h-11 w-11 rounded-full object-cover border border-[#E6DCFA]"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EDE0FF] text-sm font-bold text-[#7D52D9]">
                        {getInitials(patient.name)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#2E1959]">{patient.name}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <Badge tone={statusTone(patient.status)}>{patient.status}</Badge>
                        <span>&bull;</span>
                        <span>{patient.last_updated}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        {/* Pending Appointments Preview */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#2E1959]">Pending Requests</h2>
            <Link
              to="/doctor/appointments"
              className="text-xs font-semibold text-[#7D52D9] hover:underline"
            >
              Open
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : upcomingPending.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF7FF] border border-[#EDE3FF] p-5 text-center text-xs text-slate-500">
              All caught up! No pending appointment requests.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingPending.map((appt) => (
                <Link
                  key={appt.id}
                  to="/doctor/appointments"
                  className="block rounded-2xl border border-[#EDE3FF] bg-[#FAF7FF] p-3.5 hover:bg-white hover:border-[#D9C7FF] transition"
                >
                  <p className="text-sm font-bold text-[#2E1959] truncate">
                    {appt.patient_name || `Patient #${appt.patient_id}`}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {appt.appointment_date} &bull; {appt.appointment_time}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400 truncate">
                    {appt.notes || 'General Consultation'}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
