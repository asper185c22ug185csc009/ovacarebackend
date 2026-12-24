import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flame, Footprints, Moon, Plus, TrendingUp } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { extractErrorMessage } from '../../utils/helpers';
import type { ProgressStats, WeightPoint } from '../../types';

export const ProgressPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [weights, setWeights] = useState<WeightPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError(null);
    patientService
      .getProgress(user.id)
      .then((res) => {
        if (!active) return;
        if (res.status) {
          setStats(res.stats);
          setWeights(res.weight_progress || []);
        } else {
          setError(res.message || 'Unable to load progress data.');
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
  }, [user]);

  return (
    <div className="space-y-6">
      <GradientHeader
        title="Track Movement"
        subtitle="Monitor your latest steps, calories, sleep hours, and weight progress"
        right={
          <Link to="/patient/progress/record">
            <Button
              variant="secondary"
              leftIcon={<Plus className="h-4 w-4" />}
              className="bg-white text-[#6B29CF] hover:bg-[#F8F3FF]"
            >
              Record Daily Progress
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <Card className="flex flex-col items-center text-center py-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F0E6FF] text-[#7D52D9]">
                <Footprints className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Steps</p>
              <p className="mt-1 text-2xl font-extrabold text-[#2E1959]">
                {stats ? Number(stats.steps).toLocaleString() : '0'}
              </p>
            </Card>

            <Card className="flex flex-col items-center text-center py-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                <Flame className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Calories</p>
              <p className="mt-1 text-2xl font-extrabold text-[#2E1959]">
                {stats ? `${Number(stats.calories).toLocaleString()} kcal` : '0 kcal'}
              </p>
            </Card>

            <Card className="flex flex-col items-center text-center py-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <Moon className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sleep</p>
              <p className="mt-1 text-2xl font-extrabold text-[#2E1959]">
                {stats ? `${stats.sleep_hours} hrs` : '0 hrs'}
              </p>
            </Card>
          </>
        )}
      </div>

      {/* Weight Progress Chart */}
      <Card>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#2E1959]">Weight Progress</h2>
            <p className="text-xs text-slate-500">History from your saved patient details</p>
          </div>
          <Link to="/patient/details" className="text-xs font-semibold text-[#7D52D9] hover:underline">
            Update Weight
          </Link>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : weights.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="h-7 w-7" />}
            title="No weight entries yet"
            description="Save your height and weight inside Patient Details to see your weight trend here."
            action={
              <Link to="/patient/details">
                <Button size="sm">Update Patient Details</Button>
              </Link>
            }
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weights} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6FF" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#6B5C8A', fontSize: 12 }}
                  axisLine={{ stroke: '#E6DCFA' }}
                />
                <YAxis
                  tick={{ fill: '#6B5C8A', fontSize: 12 }}
                  axisLine={{ stroke: '#E6DCFA' }}
                  domain={['auto', 'auto']}
                  unit=" kg"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    borderColor: '#E6DCFA',
                    boxShadow: '0 8px 24px rgba(77,38,128,0.12)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Weight (kg)"
                  stroke="#7D52D9"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#A154FC', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#6B29CF' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
};
