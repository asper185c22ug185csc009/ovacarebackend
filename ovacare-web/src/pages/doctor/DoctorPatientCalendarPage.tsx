import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorService } from '../../services/doctorService';
import { extractErrorMessage } from '../../utils/helpers';
import type { CycleDates, CycleDayType } from '../../types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DoctorPatientCalendarPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();

  const [cycle, setCycle] = useState<CycleDates | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId) return;
    let active = true;
    setLoading(true);
    doctorService
      .getPatientCalendar(Number(patientId))
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setCycle(res.data);
        } else {
          setCycle(null);
        }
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
  }, [patientId]);

  const { monthLabel, cells, highlighted } = useMemo(() => {
    if (!cycle?.period_start) {
      return { monthLabel: '', cells: [] as Array<number | null>, highlighted: {} as Record<number, CycleDayType> };
    }
    const base = new Date(`${cycle.period_start}T00:00:00`);
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const gridCells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) gridCells.push(null);
    for (let d = 1; d <= daysInMonth; d++) gridCells.push(d);

    const map: Record<number, CycleDayType> = {};
    const addRange = (startStr: string, endStr: string, type: CycleDayType) => {
      if (!startStr || !endStr) return;
      const s = new Date(`${startStr}T00:00:00`);
      const e = new Date(`${endStr}T00:00:00`);
      if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || s > e) return;
      const cur = new Date(s);
      while (cur <= e) {
        if (cur.getFullYear() === year && cur.getMonth() === month) {
          map[cur.getDate()] = type;
        }
        cur.setDate(cur.getDate() + 1);
      }
    };
    addRange(cycle.period_start, cycle.period_end, 'period');
    addRange(cycle.ovulation_start, cycle.ovulation_end, 'ovulation');

    return {
      monthLabel: base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      cells: gridCells,
      highlighted: map,
    };
  }, [cycle]);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <GradientHeader
        backTo={`/doctor/patients/${patientId}`}
        title="Menstrual Calendar"
        subtitle={`Patient ID ${patientId}`}
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : !cycle ? (
        <EmptyState
          icon={<CalendarDays className="h-7 w-7" />}
          title="No cycle data recorded"
          description="This patient has not logged menstrual cycle dates yet."
        />
      ) : (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#2E1959]">{monthLabel}</h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#7D52D9]" /> Period
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#AD85FA]/65" /> Ovulation
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1 text-xs font-semibold text-slate-400">
                {w}
              </div>
            ))}
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-10" />;
              const type = highlighted[day];
              const cls =
                type === 'period'
                  ? 'bg-[#7D52D9] text-white font-bold shadow-sm'
                  : type === 'ovulation'
                  ? 'bg-[#AD85FA]/65 text-white font-semibold'
                  : 'text-[#2E1959]';
              return (
                <div
                  key={day}
                  className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm ${cls}`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-[#F0E6FF] text-xs">
            <div className="rounded-2xl bg-[#FAF7FF] p-3.5 border border-[#EDE3FF]">
              <p className="font-semibold text-[#6B29CF]">Recorded Period Window</p>
              <p className="mt-1 text-slate-700">
                {cycle.period_start} → {cycle.period_end}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7FF] p-3.5 border border-[#EDE3FF]">
              <p className="font-semibold text-[#7D52D9]">Recorded Ovulation Window</p>
              <p className="mt-1 text-slate-700">
                {cycle.ovulation_start && cycle.ovulation_end
                  ? `${cycle.ovulation_start} → ${cycle.ovulation_end}`
                  : 'Not recorded'}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
