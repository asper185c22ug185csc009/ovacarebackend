import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Check, X } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorService } from '../../services/doctorService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, getInitials } from '../../utils/helpers';
import type { DoctorAppointmentItem } from '../../types';

type FilterTab = 'pending' | 'accepted' | 'rejected' | 'all';

function badgeTone(status: string): 'amber' | 'green' | 'red' {
  if (status === 'accepted') return 'green';
  if (status === 'rejected') return 'red';
  return 'amber';
}

export const DoctorAppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState<FilterTab>('pending');
  const [appointments, setAppointments] = useState<DoctorAppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await doctorService.getAppointments(
        user.id,
        tab === 'all' ? undefined : tab
      );
      if (res.success) {
        setAppointments(res.data || []);
      } else {
        setError(res.message || 'Could not load appointments.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user, tab]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  const handleDecision = async (apptId: number, status: 'accepted' | 'rejected') => {
    if (!user) return;
    setActionId(apptId);
    try {
      const res = await doctorService.updateAppointmentStatus(user.id, apptId, status);
      if (res.success) {
        toast.success(res.message || `Appointment ${status}.`);
        await loadAppointments();
      } else {
        toast.error(res.message || 'Failed to update appointment.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <GradientHeader
        backTo="/doctor"
        title="Appointments"
        subtitle={`${appointments.length} ${tab === 'all' ? 'total' : tab} consultation request(s)`}
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['pending', 'accepted', 'rejected', 'all'] as FilterTab[]).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                active
                  ? 'bg-ova-button text-white shadow-sm'
                  : 'bg-white border border-[#E6DCFA] text-[#4D2680] hover:bg-[#F3ECFF]'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-7 w-7" />}
          title={`No ${tab === 'all' ? '' : tab} appointments`}
          description="Consultation requests booked by patients will appear here automatically."
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <Card key={appt.id} className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EDE0FF] text-sm font-bold text-[#7D52D9]">
                  {getInitials(appt.patient_name)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#2E1959] truncate">
                      {appt.patient_name || `Patient #${appt.patient_id}`}
                    </p>
                    <Badge tone={badgeTone(appt.status)} className="capitalize">
                      {appt.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{appt.patient_email}</p>
                  <p className="mt-1 text-xs font-medium text-[#4D2680]">
                    {appt.appointment_date} &bull; {appt.appointment_time}
                  </p>
                  {appt.notes && (
                    <p className="mt-0.5 text-xs text-slate-500">{appt.notes}</p>
                  )}
                </div>
              </div>

              {appt.status === 'pending' && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    loading={actionId === appt.id}
                    leftIcon={<Check className="h-4 w-4" />}
                    onClick={() => void handleDecision(appt.id, 'accepted')}
                  >
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={actionId === appt.id}
                    leftIcon={<X className="h-4 w-4" />}
                    className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                    onClick={() => void handleDecision(appt.id, 'rejected')}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
