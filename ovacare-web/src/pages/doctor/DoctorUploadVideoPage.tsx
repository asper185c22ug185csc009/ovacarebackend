import React, { useRef, useState } from 'react';
import { UploadCloud, Video } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { doctorService } from '../../services/doctorService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, formatFileSize } from '../../utils/helpers';

export const DoctorUploadVideoPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !file || !title.trim()) return;

    setUploading(true);
    setError(null);
    setProgress(0);
    try {
      const res = await doctorService.uploadVideo(
        { user_id: user.id, title, description, video: file },
        setProgress
      );
      if (res.success) {
        toast.success(res.message || 'Exercise video uploaded successfully.');
        setTitle('');
        setDescription('');
        setFile(null);
        setProgress(0);
        if (inputRef.current) inputRef.current.value = '';
      } else {
        setError(res.message || 'Video upload failed.');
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
        backTo="/doctor"
        title="Upload Exercise Video"
        subtitle="Publish guided yoga or PCOS exercise videos for all OvaCare patients"
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Video Title"
            placeholder="e.g. 5 Min Morning Yoga"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4D2680]">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Briefly describe the workout focus and benefits..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-[#DFD4F7] bg-white px-4 py-3 text-sm text-[#1F1635] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
            />
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
            }}
            className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#D9C7FF] bg-[#FAF7FF] px-6 py-10 text-center hover:bg-[#F3ECFF] transition cursor-pointer"
          >
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDE0FF] text-[#7D52D9]">
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="text-sm font-bold text-[#2E1959]">
              {file ? file.name : 'Click to select exercise video'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {file ? formatFileSize(file.size) : 'MP4, MOV, AVI, or MKV'}
            </p>
          </div>

          {uploading && (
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

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={uploading}
            disabled={!file || !title.trim()}
            leftIcon={<Video className="h-5 w-5" />}
          >
            {uploading ? 'Uploading...' : 'Upload Video'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
