import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Stethoscope } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { KNOWN_DOCTORS, TIME_SLOTS } from '../../data/constants';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, getTodayYMD } from '../../utils/helpers';

export const FixAppointmentPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [selectedDate, setSelectedDate] = useState(getTodayYMD());
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<number>(KNOWN_DOCTORS[0].id);
  const [notes, setNotes] = useState('General Consultation');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookedSummary, setBookedSummary] = useState<string | null>(null);

  const isValid = Boolean(selectedDate && selectedTime && selectedDoctorId);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isValid) return;

    setLoading(true);
    setError(null);
    setBookedSummary(null);

    try {
      const res = await patientService.bookAppointment({
        patient_id: user.id,
        doctor_id: selectedDoctorId,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        notes: notes.trim() || 'General Consultation',
      });
      if (res.status) {
        const doctor = KNOWN_DOCTORS.find((d) => d.id === selectedDoctorId);
        const msg = `${doctor?.name || 'Doctor'} • ${selectedDate} at ${selectedTime}`;
        setBookedSummary(msg);
        toast.success(res.message || 'Appointment booked successfully.');
        setSelectedTime('');
      } else {
        setError(res.message || 'Could not book appointment.');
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
        title="Fix Doctor Appointment"
        subtitle="Select your preferred date, time slot, and doctor to request a consultation"
      />

      <form onSubmit={handleBook} className="space-y-5">
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-[#2E1959]">
            <Calendar className="h-5 w-5 text-[#7D52D9]" />
            Select Date
          </div>
          <Input
            type="date"
            value={selectedDate}
            min={getTodayYMD()}
            onChange={(e) => setSelectedDate(e.target.value)}
            required
          />
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#2E1959]">
            <Clock className="h-5 w-5 text-[#7D52D9]" />
            Select Time Slot
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {TIME_SLOTS.map((slot) => {
              const active = selectedTime === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedTime(slot)}
                  className={`rounded-2xl border py-3 px-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#F0E6FF] border-[#7D52D9] text-[#4D2680] shadow-sm'
                      : 'bg-white border-[#E6DCFA] text-[#2E1959] hover:border-[#A154FC]/60 hover:bg-[#FAF7FF]'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#2E1959]">
            <Stethoscope className="h-5 w-5 text-[#7D52D9]" />
            Select Doctor
          </div>
          <div className="space-y-2.5">
            {KNOWN_DOCTORS.map((doc) => {
              const active = selectedDoctorId === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDoctorId(doc.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition cursor-pointer ${
                    active
                      ? 'border-[#7D52D9] bg-[#F3ECFF] shadow-sm'
                      : 'border-[#E6DCFA] bg-white hover:bg-[#FAF7FF]'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-[#2E1959]">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.specialty}</p>
                  </div>
                  <span
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-[#7D52D9]' : 'border-slate-300'
                    }`}
                  >
                    {active && <span className="h-2.5 w-2.5 rounded-full bg-[#7D52D9]" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4D2680]">
              Consultation Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Briefly describe your reason for consultation..."
              className="w-full rounded-2xl border border-[#DFD4F7] bg-white px-4 py-3 text-sm text-[#1F1635] focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
            />
          </div>
        </Card>

        {bookedSummary && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Appointment request sent: {bookedSummary}</span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <Button type="submit" fullWidth size="lg" disabled={!isValid} loading={loading}>
          Book Appointment
        </Button>
      </form>
    </div>
  );
};
