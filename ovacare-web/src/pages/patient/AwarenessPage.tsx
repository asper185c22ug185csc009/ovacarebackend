import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Clock } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { AWARENESS_ARTICLES } from '../../data/articles';

export const AwarenessPage: React.FC = () => {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(AWARENESS_ARTICLES.map((a) => a.category)))],
    []
  );
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered =
    selectedCategory === 'All'
      ? AWARENESS_ARTICLES
      : AWARENESS_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="space-y-6">
      <GradientHeader
        backTo="/patient"
        title="Awareness Articles"
        subtitle="Stay informed about PCOS symptoms, nutrition, movement, and mental wellness"
      />

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-ova-button text-white shadow-sm'
                  : 'bg-white border border-[#E6DCFA] text-[#4D2680] hover:bg-[#F3ECFF]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((article) => (
          <Link key={article.id} to={`/patient/awareness/${article.id}`} className="group block">
            <Card interactive className="h-full flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F3ECFF] text-[#7D52D9] group-hover:scale-105 transition">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${article.badgeBgClass}`}
                  >
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {article.readTime}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#2E1959] group-hover:text-[#7D52D9] transition">
                  {article.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-500">{article.summary}</p>
              </div>
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate-300 group-hover:text-[#7D52D9] transition" />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};
