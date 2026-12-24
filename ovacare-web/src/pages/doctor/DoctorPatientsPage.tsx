import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, Users } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import { doctorService } from '../../services/doctorService';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../utils/helpers';
import type { DoctorPatientSummary } from '../../types';

function statusTone(status: string): 'red' | 'amber' | 'teal' {
  const s = status.toLowerCase();
  if (s === 'vital') return 'red';
  if (s === 'moderate') return 'amber';
  return 'teal';
}

export const DoctorPatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<DoctorPatientSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Vital' | 'Moderate' | 'Stable'>('All');

  const debouncedSearch = useDebounce(search, 200);

  useEffect(() => {
    let active = true;
    setLoading(true);
    doctorService
      .getAllPatients()
      .then((res) => {
        if (active && res.status) setPatients(res.patients || []);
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
    return patients.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesQuery = !q || p.name.toLowerCase().includes(q) || String(p.id).includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [patients, debouncedSearch, statusFilter]);

  return (
    <div className="space-y-6">
      <GradientHeader
        backTo="/doctor"
        title="My Patients"
        subtitle="Select any patient to review reports, daily progress, and menstrual calendar logs"
        right={
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/80" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient..."
              className="w-full rounded-2xl bg-white/18 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/75 backdrop-blur-sm border border-white/20 focus:outline-none focus:bg-white/25 transition"
            />
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['All', 'Vital', 'Moderate', 'Stable'] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-ova-button text-white shadow-sm'
                  : 'bg-white border border-[#E6DCFA] text-[#4D2680] hover:bg-[#F3ECFF]'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No matching patients"
          description="Try adjusting your search query or status filter."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((patient) => {
            const avatar = resolveMediaUrl(patient.profile_image);
            return (
              <Link key={patient.id} to={`/doctor/patients/${patient.id}`} className="group block">
                <Card interactive className="flex items-center gap-3.5 h-full">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={patient.name}
                      className="h-12 w-12 rounded-full object-cover border border-[#E6DCFA]"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EDE0FF] text-sm font-bold text-[#7D52D9]">
                      {getInitials(patient.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#2E1959] group-hover:text-[#7D52D9] transition">
                      {patient.name}
                    </p>
                    <p className="text-[11px] text-slate-400">ID #{patient.id} &bull; {patient.last_updated}</p>
                    <div className="mt-1.5">
                      <Badge tone={statusTone(patient.status)}>{patient.status}</Badge>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-[#7D52D9]" />
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
