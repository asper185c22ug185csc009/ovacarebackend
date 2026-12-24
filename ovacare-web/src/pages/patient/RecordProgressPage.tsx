import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Flame, Footprints, Moon, Timer } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, getTodayYMD } from '../../utils/helpers';

export const RecordProgressPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [entryDate, setEntryDate] = useState(getTodayYMD());
  const [steps, setSteps] = useState('');
  const [calories, setCalories] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);

    if (!entryDate || steps === '' || calories === '' || sleepHours === '' || exerciseMinutes === '') {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await patientService.submitDailyProgress({
        user_id: user.id,
        entry_date: entryDate,
        steps: Number(steps),
        calories: Number(calories),
        sleep_hours: Number(sleepHours),
        exercise_minutes: Number(exerciseMinutes),
      });
      if (res.success) {
        toast.success(res.message || 'Daily progress recorded successfully.');
        navigate('/patient/progress');
      } else {
        setError(res.message || 'Failed to save progress.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <GradientHeader
        backTo="/patient/progress"
        title="Daily Progress Entry"
        subtitle="Log today’s movement, nutrition, sleep, and exercise minutes"
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Date"
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            leftIcon={<Calendar className="h-4 w-4" />}
            required
          />
          <Input
            label="Steps"
            type="number"
            min={0}
            placeholder="e.g. 8500"
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            leftIcon={<Footprints className="h-4 w-4" />}
            required
          />
          <Input
            label="Calories (kcal)"
            type="number"
            min={0}
            placeholder="e.g. 1900"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            leftIcon={<Flame className="h-4 w-4" />}
            required
          />
          <Input
            label="Sleep Hours"
            type="number"
            min={0}
            max={24}
            step="0.5"
            placeholder="e.g. 7.5"
            value={sleepHours}
            onChange={(e) => setSleepHours(e.target.value)}
            leftIcon={<Moon className="h-4 w-4" />}
            required
          />
          <Input
            label="Exercise Minutes"
            type="number"
            min={0}
            placeholder="e.g. 30"
            value={exerciseMinutes}
            onChange={(e) => setExerciseMinutes(e.target.value)}
            leftIcon={<Timer className="h-4 w-4" />}
            required
          />

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate('/patient/progress')}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Save Progress
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
