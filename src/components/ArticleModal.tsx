import {useEffect} from 'react';
import {X} from 'lucide-react';
import type {ArticleItem} from '../data/defaultSiteContent';

interface ArticleModalProps {
  article: ArticleItem | null;
  onClose: () => void;
  onDiscuss: (subject: string) => void;
}

export function ArticleModal({article, onClose, onDiscuss}: ArticleModalProps) {
  useEffect(() => {
    if (!article) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[3px] animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <article
        className="relative max-h-[86vh] w-full max-w-[660px] overflow-y-auto rounded-[20px] border border-[#333333] bg-[#0e0e0e] p-8 shadow-2xl sm:p-11 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#333333] bg-black text-white transition-colors hover:bg-white hover:text-black"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#b5b5b5]">
          <span>{article.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{article.date}</span>
          <span aria-hidden="true">·</span>
          <span>{article.readingTime}</span>
        </div>

        <h3
          id="article-modal-title"
          className="mt-3 pr-10 font-display text-[28px] font-bold leading-[1.15] tracking-[-0.025em] text-white sm:text-[34px]"
        >
          {article.title}
        </h3>

        <p className="mt-4 text-[16px] leading-[1.68] text-[#d4d4d4]">{article.description}</p>

        <div className="mt-7 space-y-5 border-t border-[#262626] pt-7 text-[15.5px] leading-[1.78] text-[#cfcfcf]">
          {article.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-9 flex flex-col items-start justify-between gap-4 border-t border-[#262626] pt-6 sm:flex-row sm:items-center">
          <span className="text-[14px] text-[#b5b5b5]">
            Have thoughts on this essay? I&apos;d love to hear them.
          </span>
          <button
            type="button"
            onClick={() => {
              const title = `Feedback on: ${article.title}`;
              onClose();
              onDiscuss(title);
            }}
            className="whitespace-nowrap shrink-0 rounded-full border border-white px-6 py-2 text-[14px] font-medium text-white transition-colors hover:bg-white hover:text-black"
          >
            Share feedback
          </button>
        </div>
      </article>
    </div>
  );
}
