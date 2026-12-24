import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ChevronRight,
  HeartPulse,
  Ruler,
  Scale,
  Stethoscope,
  User,
} from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { CHILDREN_OPTIONS } from '../../data/constants';
import { calculateBmi, extractErrorMessage, getBmiLabel } from '../../utils/helpers';

export const PatientDetailsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState(user?.full_name || '');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [hip, setHip] = useState('');
  const [waist, setWaist] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [childrenCount, setChildrenCount] = useState('0');
  const [otherDiseases, setOtherDiseases] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    patientService
      .getProfile(user.id)
      .then((res) => {
        const pd = res.data?.patient_details;
        if (!pd) return;
        setName(pd.name || user.full_name || '');
        if (pd.age) setAge(String(pd.age));
        if (pd.height_cm) setHeight(String(pd.height_cm));
        if (pd.weight_kg) setWeight(String(pd.weight_kg));
        if (pd.hip_cm) setHip(String(pd.hip_cm));
        if (pd.waist_cm) setWaist(String(pd.waist_cm));
        if (pd.marital_status) setMaritalStatus(pd.marital_status);
        if (pd.children_count) setChildrenCount(String(pd.children_count));
        if (pd.other_diseases) setOtherDiseases(pd.other_diseases);
      })
      .catch(() => {
        // Ignore pre-fill errors
      });
  }, [user]);

  const bmiValue = calculateBmi(weight, height);
  const bmiLabel = getBmiLabel(bmiValue);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setLoading(true);
    try {
      const res = await patientService.savePatientDetails({
        user_id: user.id,
        name: name.trim(),
        age,
        height_cm: height,
        weight_kg: weight,
        hip_cm: hip,
        waist_cm: waist,
        marital_status: maritalStatus,
        children_count: maritalStatus === 'Married' ? childrenCount : '0',
        other_diseases: otherDiseases.trim(),
      });
      if (res.success) {
        toast.success(res.message || 'Patient details saved successfully.');
        navigate('/patient');
      } else {
        setError(res.message || 'Could not save patient details.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <GradientHeader
        backTo="/patient"
        title="Patient Details"
        subtitle="Fill in your basic, body measurement, and clinical information"
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#38286B]">
              <User className="h-4 w-4 text-[#7D52D9]" />
              Basic Information
            </div>
            <Input
              label="Full Name"
              placeholder="Enter patient name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              leftIcon={<User className="h-4 w-4" />}
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Age"
                type="number"
                min={1}
                max={120}
                placeholder="e.g. 26"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
              <Input
                label="Height (cm)"
                type="number"
                step="0.1"
                placeholder="e.g. 165"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                leftIcon={<Ruler className="h-4 w-4" />}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Weight (kg)"
                type="number"
                step="0.1"
                placeholder="e.g. 64"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                leftIcon={<Scale className="h-4 w-4" />}
              />
              <div>
                <p className="mb-1.5 text-xs font-semibold tracking-wide text-[#4D2680]">
                  BMI (Auto)
                </p>
                <div className="flex h-[46px] items-center justify-between rounded-2xl border border-[#DFD4F7] bg-[#F8F3FF] px-4">
                  <span className="text-sm font-bold text-[#2E1959]">{bmiValue}</span>
                  {bmiLabel ? (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${bmiLabel.color}`}
                    >
                      {bmiLabel.label}
                    </span>
                  ) : (
                    <Badge tone="neutral">Enter height &amp; weight</Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Body Measurements */}
          <div className="space-y-4 pt-2 border-t border-[#F0E6FF]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#38286B]">
              <Activity className="h-4 w-4 text-[#7D52D9]" />
              Body Measurements
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Hip (cm)"
                type="number"
                step="0.1"
                placeholder="e.g. 95"
                value={hip}
                onChange={(e) => setHip(e.target.value)}
              />
              <Input
                label="Waist (cm)"
                type="number"
                step="0.1"
                placeholder="e.g. 76"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
              />
            </div>
          </div>

          {/* Obstetric Score */}
          <div className="space-y-4 pt-2 border-t border-[#F0E6FF]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#38286B]">
              <HeartPulse className="h-4 w-4 text-[#7D52D9]" />
              Obstetric Score
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4D2680]">
                  Marital Status
                </label>
                <select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value)}
                  className="w-full rounded-2xl border border-[#DFD4F7] bg-white px-4 py-3 text-sm text-[#1F1635] focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
                >
                  <option value="">Select status</option>
                  <option value="Unmarried">Unmarried</option>
                  <option value="Married">Married</option>
                </select>
              </div>
              {maritalStatus === 'Married' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4D2680]">
                    Number of Children
                  </label>
                  <select
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(e.target.value)}
                    className="w-full rounded-2xl border border-[#DFD4F7] bg-white px-4 py-3 text-sm text-[#1F1635] focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
                  >
                    {CHILDREN_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Other Conditions */}
          <div className="space-y-4 pt-2 border-t border-[#F0E6FF]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#38286B]">
              <Stethoscope className="h-4 w-4 text-[#7D52D9]" />
              Other Conditions
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4D2680]">
                Other Diseases
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Thyroid, Diabetes, Hypertension..."
                value={otherDiseases}
                onChange={(e) => setOtherDiseases(e.target.value)}
                className="w-full rounded-2xl border border-[#DFD4F7] bg-white px-4 py-3 text-sm text-[#1F1635] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate('/patient')}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} rightIcon={<ChevronRight className="h-4 w-4" />}>
              Save Details
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
