import React, { useEffect, useMemo, useState } from 'react';
import { Play, PlaySquare, Search, Video } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Dialog } from '../../components/ui/Dialog';
import { useDebounce } from '../../hooks/useDebounce';
import { patientService } from '../../services/patientService';
import { extractErrorMessage, formatFileSize, resolveMediaUrl } from '../../utils/helpers';
import type { VideoDTO } from '../../types';

export const ExerciseVideosPage: React.FC = () => {
  const [videos, setVideos] = useState<VideoDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeVideo, setActiveVideo] = useState<VideoDTO | null>(null);

  const debouncedSearch = useDebounce(search, 200);

  useEffect(() => {
    let active = true;
    setLoading(true);
    patientService
      .getVideos()
      .then((res) => {
        if (!active) return;
        if (res.success) {
          setVideos(res.data || []);
        } else {
          setError(res.message || 'Failed to load videos.');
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
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q)
    );
  }, [videos, debouncedSearch]);

  const activeUrl = activeVideo ? resolveMediaUrl(activeVideo.video_url || activeVideo.video_path) : null;

  return (
    <div className="space-y-6">
      <GradientHeader
        backTo="/patient"
        title="Exercise Videos"
        subtitle="Stay active, stay healthy with guided PCOS yoga and wellness routines"
        right={
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/80" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos..."
              className="w-full rounded-2xl bg-white/18 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/75 backdrop-blur-sm border border-white/20 focus:outline-none focus:bg-white/25 transition"
            />
          </div>
        }
      />

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Video className="h-7 w-7" />}
          title={search ? 'No matching videos' : 'No videos available yet'}
          description={
            search
              ? 'Try clearing your search to browse all exercise videos.'
              : 'Guided exercise videos uploaded to OvaCare will appear here.'
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((video) => (
            <button
              key={String(video.id)}
              type="button"
              onClick={() => setActiveVideo(video)}
              className="text-left group cursor-pointer"
            >
              <Card interactive className="h-full flex flex-col gap-4">
                <div className="relative flex h-36 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3ECFF] to-[#E6DCFA] overflow-hidden">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#7D52D9] shadow-md transition-transform duration-200 group-hover:scale-110">
                    <Play className="h-6 w-6 fill-current ml-0.5" />
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#4D2680]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {formatFileSize(video.video_size)}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-[#2E1959] group-hover:text-[#7D52D9] transition line-clamp-2">
                    {video.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                    {video.description || 'Guided wellness exercise session'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7D52D9]">
                  <PlaySquare className="h-4 w-4" />
                  Watch Video
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.title || 'Exercise Video'}
        description={activeVideo?.description}
        maxWidthClass="max-w-3xl"
      >
        {activeUrl ? (
          <video
            key={activeUrl}
            src={activeUrl}
            controls
            autoPlay
            className="w-full rounded-2xl bg-black aspect-video"
          >
            Your browser does not support embedded video playback.
          </video>
        ) : (
          <p className="text-sm text-rose-600">Video URL is unavailable.</p>
        )}
      </Dialog>
    </div>
  );
};
