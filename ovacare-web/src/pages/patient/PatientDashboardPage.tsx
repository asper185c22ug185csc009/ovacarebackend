import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  FileUp,
  Flame,
  Footprints,
  Moon,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import type { ProgressStats } from '../../types';

interface QuickAction {
  title: string;
  subtitle: string;
  to: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

export const PatientDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoadingStats(true);
    patientService
      .getProgress(user.id)
      .then((res) => {
        if (active && res.status) {
          setStats(res.stats);
        }
      })
      .catch(() => {
        // Leave null if unreachable so we never display fabricated statistics
      })
      .finally(() => {
        if (active) setLoadingStats(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const quickActions: QuickAction[] = [
    {
      title: 'Answer Questionnaire',
      subtitle: '10-question PCOS screening',
      to: '/patient/assessment',
      icon: <ClipboardCheck className="h-6 w-6" />,
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
    {
      title: 'Exercise Videos',
      subtitle: 'Guided yoga & movement',
      to: '/patient/videos',
      icon: <Activity className="h-6 w-6" />,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Menstrual Calendar',
      subtitle: 'Track period & ovulation',
      to: '/patient/calendar',
      icon: <Calendar className="h-6 w-6" />,
      iconBg: 'bg-pink-100',
      iconColor: 'text-pink-600',
    },
    {
      title: 'Awareness Article',
      subtitle: 'Guides & lifestyle tips',
      to: '/patient/awareness',
      icon: <BookOpen className="h-6 w-6" />,
      iconBg: 'bg-teal-100',
      iconColor: 'text-teal-600',
    },
    {
      title: 'Upload Report',
      subtitle: 'Share PDF or scan images',
      to: '/patient/upload-report',
      icon: <FileUp className="h-6 w-6" />,
      iconBg: 'bg-sky-100',
      iconColor: 'text-sky-600',
    },
    {
      title: 'Fix Appointment',
      subtitle: 'Book a doctor consultation',
      to: '/patient/appointments',
      icon: <CalendarClock className="h-6 w-6" />,
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <div className="space-y-6">
      <GradientHeader
        variant="greeting"
        eyebrow="Welcome"
        title={user?.full_name || 'Patient'}
        subtitle="Stay consistent with your daily PCOS care, cycle tracking, and doctor check-ins."
        right={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/patient/details"
              className="inline-flex items-center gap-2 rounded-2xl bg-white/18 px-4 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/28 transition"
            >
              <UserCheck className="h-4 w-4" />
              Health Details
            </Link>
            <Link
              to="/patient/ai-meals"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#6B29CF] shadow-sm hover:bg-[#F8F3FF] transition"
            >
              <Sparkles className="h-4 w-4" />
              AI Meals
            </Link>
          </div>
        }
      />

      {/* Latest Real Daily Progress Snapshot */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#2E1959]">Latest Daily Snapshot</h2>
          <Link
            to="/patient/progress"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#7D52D9] hover:text-[#4D2680] transition"
          >
            View Progress <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {loadingStats ? (
            <>
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </>
          ) : (
            <>
              <Card className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0E6FF] text-[#7D52D9]">
                  <Footprints className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Steps</p>
                  <p className="text-xl font-bold text-[#2E1959]">
                    {stats ? Number(stats.steps).toLocaleString() : '—'}
                  </p>
                </div>
              </Card>

              <Card className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                  <Flame className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Calories</p>
                  <p className="text-xl font-bold text-[#2E1959]">
                    {stats ? `${Number(stats.calories).toLocaleString()} kcal` : '—'}
                  </p>
                </div>
              </Card>

              <Card className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Moon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Sleep</p>
                  <p className="text-xl font-bold text-[#2E1959]">
                    {stats ? `${stats.sleep_hours} hrs` : '—'}
                  </p>
                </div>
              </Card>
            </>
          )}
        </div>
      </section>

      {/* Quick Actions Grid matching SwiftUI PatientDashboardView */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#2E1959]">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link key={action.to} to={action.to} className="group block">
              <Card interactive className="h-full flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${action.iconBg} ${action.iconColor} transition-transform duration-200 group-hover:scale-105`}
                >
                  {action.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-base font-bold text-[#2E1959] group-hover:text-[#7D52D9] transition">
                    {action.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{action.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-[#7D52D9] group-hover:translate-x-0.5 transition" />
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
