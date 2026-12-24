import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Flame, Footprints, Moon, Ruler, Scale, Zap } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { doctorService } from '../../services/doctorService';
import { useAuth } from '../../store/AuthContext';
import { extractErrorMessage } from '../../utils/helpers';
import type { DoctorPatientStats } from '../../types';

export const DoctorPatientProgressPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();

  const [stats, setStats] = useState<DoctorPatientStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !patientId) return;
    let active = true;
    setLoading(true);
    doctorService
      .getPatientProgress(user.id, Number(patientId))
      .then((res) => {
        if (!active) return;
        if (res.success) setStats(res.stats);
        else setError(res.message || 'Could not load patient progress.');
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
  }, [user, patientId]);

  const metrics = [
    { label: 'Steps', value: `${stats?.steps ?? 0}`, icon: <Footprints className="h-6 w-6 text-[#7D52D9]" />, bg: 'bg-[#F0E6FF]' },
    { label: 'Weight', value: `${stats?.weight ?? 0} kg`, icon: <Scale className="h-6 w-6 text-pink-600" />, bg: 'bg-pink-50' },
    { label: 'Sleep', value: `${stats?.sleep_hours ?? 0} hrs`, icon: <Moon className="h-6 w-6 text-indigo-600" />, bg: 'bg-indigo-50' },
    { label: 'Exercise', value: `${stats?.exercise_minutes ?? 0} min`, icon: <Flame className="h-6 w-6 text-orange-600" />, bg: 'bg-orange-50' },
    { label: 'Height', value: `${stats?.height ?? 0} cm`, icon: <Ruler className="h-6 w-6 text-sky-600" />, bg: 'bg-sky-50' },
    { label: 'Calories', value: `${stats?.calories ?? 0} kcal`, icon: <Zap className="h-6 w-6 text-amber-600" />, bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <GradientHeader
        backTo={`/doctor/patients/${patientId}`}
        eyebrow="Patient Progress"
        title={`Patient ID ${patientId}`}
        subtitle="Latest synced daily wellness and body metrics"
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {metrics.map((m) => (
            <Card key={m.label} className="space-y-3">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${m.bg}`}>
                {m.icon}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{m.label}</p>
                <p className="mt-0.5 text-xl font-extrabold text-[#2E1959]">{m.value}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
