import React, { useRef, useState } from 'react';
import { CheckCircle2, FileText, FileUp, Trash2, UploadCloud } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, formatFileSize } from '../../utils/helpers';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export const UploadReportPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelectFile = (next: File | null) => {
    setError(null);
    setUploadedName(null);
    setProgress(0);
    if (!next) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(next.type)) {
      setError('Invalid file type. Please choose a PDF, JPG, PNG, or WebP file.');
      return;
    }
    setFile(next);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    handleSelectFile(dropped);
  };

  const handleUpload = async () => {
    if (!user || !file) return;
    setUploading(true);
    setError(null);
    setProgress(0);
    try {
      const res = await patientService.uploadReport(user.id, file, setProgress);
      if (res.success) {
        toast.success(res.message || 'Report uploaded successfully.');
        setUploadedName(file.name);
        setFile(null);
        setProgress(100);
        if (inputRef.current) inputRef.current.value = '';
      } else {
        setError(res.message || 'Upload failed.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <GradientHeader
        backTo="/patient"
        title="Upload Report"
        subtitle="Upload lab results, scans, or prescriptions so your doctor can review them"
      />

      <Card className="space-y-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition cursor-pointer ${
            dragging
              ? 'border-[#7D52D9] bg-[#F0E6FF]'
              : 'border-[#D9C7FF] bg-[#FAF7FF] hover:bg-[#F3ECFF]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
          />
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE0FF] text-[#7D52D9]">
            <UploadCloud className="h-8 w-8" />
          </div>
          <p className="text-base font-bold text-[#2E1959]">
            Click or drag &amp; drop to upload medical report
          </p>
          <p className="mt-1 text-xs text-slate-500">Supported formats: PDF, JPG, PNG, WebP</p>
        </div>

        {file && (
          <div className="rounded-2xl border border-[#E6DCFA] bg-white p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0E6FF] text-[#7D52D9]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#2E1959]">{file.name}</p>
                <p className="text-xs text-slate-500">
                  {formatFileSize(file.size)} &bull; {new Date().toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => handleSelectFile(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                aria-label="Remove selected file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {(uploading || progress > 0) && (
              <div className="space-y-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0E6FF]">
                  <div
                    className="h-full rounded-full bg-ova-button transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-right text-[11px] font-semibold text-[#7D52D9]">{progress}%</p>
              </div>
            )}
          </div>
        )}

        {uploadedName && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              <strong>{uploadedName}</strong> uploaded successfully and is now available to your doctor.
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <Button
          fullWidth
          size="lg"
          disabled={!file}
          loading={uploading}
          leftIcon={<FileUp className="h-5 w-5" />}
          onClick={handleUpload}
        >
          {uploading ? 'Uploading...' : 'Upload Report'}
        </Button>
      </Card>
    </div>
  );
};
