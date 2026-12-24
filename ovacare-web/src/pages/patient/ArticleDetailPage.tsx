import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { AWARENESS_ARTICLES } from '../../data/articles';

export const ArticleDetailPage: React.FC = () => {
  const { articleId } = useParams<{ articleId: string }>();
  const article = AWARENESS_ARTICLES.find((a) => a.id === articleId);

  if (!article) {
    return (
      <Card className="max-w-xl mx-auto text-center space-y-4">
        <h2 className="text-lg font-bold text-[#2E1959]">Article not found</h2>
        <Link to="/patient/awareness">
          <Button>Back to Awareness Articles</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <GradientHeader
        backTo="/patient/awareness"
        eyebrow={article.category.toUpperCase()}
        title={article.title}
        subtitle={article.summary}
      />

      <Card className="space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[#F0E6FF]">
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${article.badgeBgClass}`}>
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 text-[#7D52D9]" />
            {article.readTime}
          </span>
        </div>

        <div className="space-y-4 text-sm sm:text-base leading-7 text-slate-700">
          {article.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="rounded-2xl bg-[#F8F3FF] border border-[#E6DCFA] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#4D2680]">Key Takeaways</h3>
          <ul className="space-y-2">
            {article.keyTakeaways.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5 text-sm text-[#2E1959]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D52D9]" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
};
