import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, FileText } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorService } from '../../services/doctorService';
import { useAuth } from '../../store/AuthContext';
import { extractErrorMessage, formatDate, formatFileSize, resolveMediaUrl } from '../../utils/helpers';
import type { PatientReportItem } from '../../types';

export const DoctorPatientReportsPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();

  const [reports, setReports] = useState<PatientReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !patientId) return;
    let active = true;
    setLoading(true);
    doctorService
      .getPatientReports(user.id, Number(patientId))
      .then((res) => {
        if (!active) return;
        if (res.success) setReports(res.data || []);
        else setError(res.message || 'Could not load reports.');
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

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <GradientHeader
        backTo={`/doctor/patients/${patientId}`}
        title="Patient Reports"
        subtitle={`Uploaded lab results and scans for Patient ID ${patientId}`}
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-7 w-7" />}
          title="No reports uploaded"
          description="This patient has not uploaded any medical reports yet."
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const url = resolveMediaUrl(report.file_url || report.file_path);
            return (
              <Card key={report.id} interactive className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0E6FF] text-[#7D52D9]">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#2E1959]">{report.file_name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatDate(report.upload_date)} &bull; {formatFileSize(report.file_size)} &bull;{' '}
                    {report.file_type || 'document'}
                  </p>
                </div>
                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F0E6FF] px-3.5 py-2 text-xs font-semibold text-[#6B29CF] hover:bg-[#E6DCFA] transition"
                  >
                    Open
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
