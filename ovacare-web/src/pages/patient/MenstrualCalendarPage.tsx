import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Save } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, toYMD } from '../../utils/helpers';
import type { CycleDayType } from '../../types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MenstrualCalendarPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [displayedMonth, setDisplayedMonth] = useState(() => new Date());
  const [selectedDays, setSelectedDays] = useState<Record<number, CycleDayType>>({});
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<{
    period_start: string;
    period_end: string;
    ovulation_start: string;
    ovulation_end: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    patientService
      .getLatestCalendar(user.id)
      .then((res) => {
        if (!res.success || !res.data) return;
        setLastSaved(res.data);

        const pStart = new Date(`${res.data.period_start}T00:00:00`);
        if (!Number.isNaN(pStart.getTime())) {
          setDisplayedMonth(new Date(pStart.getFullYear(), pStart.getMonth(), 1));
          const map: Record<number, CycleDayType> = {};
          const markRange = (startStr: string, endStr: string, type: CycleDayType) => {
            if (!startStr || !endStr) return;
            const s = new Date(`${startStr}T00:00:00`);
            const e = new Date(`${endStr}T00:00:00`);
            if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || s > e) return;
            const cur = new Date(s);
            while (cur <= e) {
              if (cur.getMonth() === pStart.getMonth() && cur.getFullYear() === pStart.getFullYear()) {
                map[cur.getDate()] = type;
              }
              cur.setDate(cur.getDate() + 1);
            }
          };
          markRange(res.data.period_start, res.data.period_end, 'period');
          markRange(res.data.ovulation_start, res.data.ovulation_end, 'ovulation');
          setSelectedDays(map);
        }
      })
      .catch(() => {
        // Optional preload
      });
  }, [user]);

  const calendarCells = useMemo(() => {
    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [displayedMonth]);

  const monthLabel = displayedMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handleToggleDay = (day: number) => {
    setSelectedDays((prev) => {
      const current = prev[day] || 'regular';
      const next: CycleDayType =
        current === 'regular' ? 'period' : current === 'period' ? 'ovulation' : 'regular';
      return { ...prev, [day]: next };
    });
  };

  const handleChangeMonth = (delta: number) => {
    setDisplayedMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    setSelectedDays({});
  };

  const handleSave = async () => {
    if (!user) return;

    const periodDays = Object.entries(selectedDays)
      .filter(([, type]) => type === 'period')
      .map(([d]) => Number(d))
      .sort((a, b) => a - b);

    const ovulationDays = Object.entries(selectedDays)
      .filter(([, type]) => type === 'ovulation')
      .map(([d]) => Number(d))
      .sort((a, b) => a - b);

    if (periodDays.length === 0) {
      toast.error('Please tap at least one period day before saving.');
      return;
    }

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();

    const pStart = toYMD(new Date(year, month, periodDays[0]));
    const pEnd = toYMD(new Date(year, month, periodDays[periodDays.length - 1]));
    const oStart =
      ovulationDays.length > 0 ? toYMD(new Date(year, month, ovulationDays[0])) : '';
    const oEnd =
      ovulationDays.length > 0
        ? toYMD(new Date(year, month, ovulationDays[ovulationDays.length - 1]))
        : '';

    setSaving(true);
    try {
      const res = await patientService.submitCalendar({
        user_id: user.id,
        period_start: pStart,
        period_end: pEnd,
        ovulation_start: oStart,
        ovulation_end: oEnd,
      });
      if (res.success) {
        toast.success(res.message || 'Cycle saved successfully.');
        setLastSaved({
          period_start: pStart,
          period_end: pEnd,
          ovulation_start: oStart,
          ovulation_end: oEnd,
        });
      } else {
        toast.error(res.message || 'Could not save cycle dates.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <GradientHeader
        backTo="/patient"
        title={`Welcome ${user?.full_name || ''}`}
        subtitle="Track your menstrual & ovulation days easily. Tap a date to cycle: Regular → Period → Ovulation."
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleChangeMonth(-1)}
              className="rounded-xl p-2 text-[#7D52D9] hover:bg-[#F0E6FF] transition cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-bold text-[#2E1959]">{monthLabel}</h2>
            <button
              type="button"
              onClick={() => handleChangeMonth(1)}
              className="rounded-xl p-2 text-[#7D52D9] hover:bg-[#F0E6FF] transition cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1 text-xs font-semibold text-slate-400">
                {day}
              </div>
            ))}

            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-11" />;
              const type = selectedDays[day] || 'regular';
              const classes =
                type === 'period'
                  ? 'bg-[#7D52D9] text-white shadow-sm'
                  : type === 'ovulation'
                  ? 'bg-[#AD85FA]/65 text-white'
                  : 'bg-[#FAF7FF] text-[#2E1959] hover:bg-[#EFE6FF]';

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleToggleDay(day)}
                  className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold transition-all duration-150 cursor-pointer ${classes}`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F0E6FF]">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={() => setSelectedDays({})}
            >
              Clear Month
            </Button>
            <Button leftIcon={<Save className="h-4 w-4" />} loading={saving} onClick={handleSave}>
              Save Cycle
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <h3 className="text-sm font-bold text-[#2E1959]">Legend</h3>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <span className="h-3.5 w-3.5 rounded-full bg-[#7D52D9]" />
              Period Days (1st tap)
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <span className="h-3.5 w-3.5 rounded-full bg-[#AD85FA]/65" />
              Ovulation Window (2nd tap)
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <span className="h-3.5 w-3.5 rounded-full bg-[#FAF7FF] border border-[#E6DCFA]" />
              Regular Days (3rd tap)
            </div>
          </Card>

          {lastSaved && (
            <Card className="space-y-2.5 bg-[#FAF7FF]">
              <h3 className="text-sm font-bold text-[#2E1959]">Latest Saved Cycle</h3>
              <div className="text-xs text-slate-600 space-y-1.5">
                <p>
                  <span className="font-semibold text-[#6B29CF]">Period:</span>{' '}
                  {lastSaved.period_start} → {lastSaved.period_end}
                </p>
                {lastSaved.ovulation_start && (
                  <p>
                    <span className="font-semibold text-[#7D52D9]">Ovulation:</span>{' '}
                    {lastSaved.ovulation_start} → {lastSaved.ovulation_end}
                  </p>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
