import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BarChart3, CalendarDays, ChevronRight, FileText } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';

export const DoctorPatientHubPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();

  const hubItems = [
    {
      title: 'Patient Reports',
      description: 'View and download uploaded PDF lab results and scan images.',
      to: `/doctor/patients/${patientId}/reports`,
      icon: <FileText className="h-6 w-6 text-[#7D52D9]" />,
      bg: 'bg-[#F0E6FF]',
    },
    {
      title: 'Daily Progress',
      description: 'Inspect latest steps, calories, sleep hours, exercise, height, and weight.',
      to: `/doctor/patients/${patientId}/progress`,
      icon: <BarChart3 className="h-6 w-6 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      title: 'Menstrual Calendar',
      description: 'Review the patient’s latest recorded period and ovulation dates.',
      to: `/doctor/patients/${patientId}/calendar`,
      icon: <CalendarDays className="h-6 w-6 text-pink-600" />,
      bg: 'bg-pink-50',
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <GradientHeader
        backTo="/doctor/patients"
        eyebrow="Patient Profile"
        title={`Patient ID ${patientId}`}
        subtitle="Select a section below to inspect this patient’s synced OvaCare records"
      />

      <div className="space-y-4">
        {hubItems.map((item) => (
          <Link key={item.to} to={item.to} className="group block">
            <Card interactive className="flex items-center gap-4">
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${item.bg}`}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold text-[#2E1959] group-hover:text-[#7D52D9] transition">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-[#7D52D9] transition" />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};
