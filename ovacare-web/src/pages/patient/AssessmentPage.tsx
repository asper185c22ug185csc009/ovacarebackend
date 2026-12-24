import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarClock, CheckCircle2, ChevronRight, RotateCcw } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PCOS_QUESTIONS } from '../../data/constants';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage } from '../../utils/helpers';
import type { AssessmentResult, PCOSCategory } from '../../types';

const OPTIONS = ['Yes', 'No', 'Sometimes'] as const;

export const AssessmentPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(PCOS_QUESTIONS.length).fill(''));
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const total = PCOS_QUESTIONS.length;
  const currentAnswer = answers[step];
  const allAnswered = answers.every((a) => a !== '');
  const progressPct = Math.round(((step + (currentAnswer ? 1 : 0)) / total) * 100);

  const handleSelect = (option: string) => {
    const next = [...answers];
    next[step] = option;
    setAnswers(next);
    if (step < total - 1) {
      window.setTimeout(() => setStep((s) => Math.min(s + 1, total - 1)), 180);
    }
  };

  const handleSubmit = async () => {
    if (!user || !allAnswered) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await patientService.submitPcosAssessment(user.id, answers);
      if (res.success && res.data) {
        setResult(res.data);
        toast.success(res.message || 'PCOS assessment recorded successfully.');
      } else {
        setError(res.message || 'Could not submit assessment.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setAnswers(Array(total).fill(''));
    setStep(0);
    setResult(null);
    setError(null);
  };

  const categoryDescriptions: Record<PCOSCategory, string> = {
    mild: 'Based on your responses, you have mild PCOS symptoms. Continue tracking your cycle, diet, and daily activity.',
    moderate:
      'Based on your responses, you have moderate PCOS symptoms. Consider sharing your logs and scheduling a doctor check-in.',
    severe:
      'Based on your responses, you have severe PCOS symptoms. We recommend consulting your gynecologist soon for a thorough evaluation.',
  };

  if (result) {
    const levels: Array<{ id: PCOSCategory; label: string; activeClass: string }> = [
      { id: 'mild', label: 'Mild', activeClass: 'bg-[#F2F2F7] text-[#1F1635] border-slate-300 shadow-md' },
      { id: 'moderate', label: 'Moderate', activeClass: 'bg-[#D1BAFF] text-[#3B1D6B] border-[#A154FC]/40 shadow-md' },
      { id: 'severe', label: 'Severe', activeClass: 'bg-[#6B29CF] text-white border-[#4D2680] shadow-lg' },
    ];

    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <GradientHeader
          backTo="/patient"
          title="Your PCOS Category"
          subtitle="Assessment saved directly to your OvaCare health record"
        />

        <Card className="space-y-6 text-center">
          <div className="inline-flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-3 max-w-md mx-auto">
            {levels.map((lvl) => {
              const active = result.category.toLowerCase() === lvl.id;
              return (
                <div
                  key={lvl.id}
                  className={`rounded-2xl border py-4 px-6 text-lg font-bold transition ${
                    active ? lvl.activeClass : 'bg-slate-50 text-slate-400 border-transparent opacity-45'
                  }`}
                >
                  {lvl.label}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#F8F3FF] border border-[#E6DCFA] p-5 text-sm text-[#38286B] leading-relaxed">
            {categoryDescriptions[result.category.toLowerCase() as PCOSCategory] ||
              categoryDescriptions.moderate}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-[#EDE3FF] p-3">
              <p className="text-xs text-slate-500">Yes</p>
              <p className="text-xl font-bold text-[#7D52D9]">{result.yes_count}</p>
            </div>
            <div className="rounded-2xl border border-[#EDE3FF] p-3">
              <p className="text-xs text-slate-500">Sometimes</p>
              <p className="text-xl font-bold text-amber-600">{result.sometimes_count}</p>
            </div>
            <div className="rounded-2xl border border-[#EDE3FF] p-3">
              <p className="text-xs text-slate-500">Score</p>
              <p className="text-xl font-bold text-[#2E1959]">{result.score_percent}%</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Button variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={handleReset}>
              Retake Assessment
            </Button>
            <Link to="/patient/appointments">
              <Button leftIcon={<CalendarClock className="h-4 w-4" />} fullWidth>
                Book Doctor Consultation
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <GradientHeader
        backTo="/patient"
        eyebrow={`Question ${step + 1} of ${total}`}
        title="PCOS Assessment"
        subtitle="Answer all 10 quick questions to evaluate your symptom level"
      />

      <Card className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B29CF]">
            <span>Progress</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0E6FF]">
            <div
              className="h-full rounded-full bg-ova-button transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="py-2">
          <h2 className="text-xl sm:text-2xl font-bold text-[#2E1959] leading-snug">
            {PCOS_QUESTIONS[step]}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {OPTIONS.map((option) => {
            const selected = currentAnswer === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelect(option)}
                className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left text-base font-semibold transition-all duration-150 cursor-pointer ${
                  selected
                    ? 'border-[#7D52D9] bg-[#F0E6FF] text-[#4D2680] shadow-sm'
                    : 'border-[#E6DCFA] bg-white text-[#2E1959] hover:border-[#A154FC]/60 hover:bg-[#FAF7FF]'
                }`}
              >
                <span>{option}</span>
                <ChevronRight
                  className={`h-5 w-5 ${selected ? 'text-[#7D52D9]' : 'text-slate-300'}`}
                />
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex items-center justify-between pt-3 border-t border-[#F0E6FF]">
          <Button
            variant="outline"
            size="sm"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Previous
          </Button>

          {allAnswered ? (
            <Button onClick={handleSubmit} loading={submitting}>
              Submit Assessment
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={step >= total - 1 || !currentAnswer}
              onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
