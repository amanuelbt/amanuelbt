import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { hasHtmlComments, stripHtmlComments } from '../data/originalReadme';

interface ReadmePreviewProps {
  markdown: string;
  onInspectSource?: () => void;
}

export function ReadmePreview({ markdown, onInspectSource }: ReadmePreviewProps) {
  const containsComments = hasHtmlComments(markdown);
  const visibleMarkdown = stripHtmlComments(markdown);

  return (
    <div className="bg-white border border-[#E4E4E7] rounded-xl p-6 md:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E4E4E7]">
        <span className="text-xs font-medium text-[#52525B] font-mono">
          README.md
        </span>
        <span className="text-xs text-[#71717A]">
          Rendered preview
        </span>
      </div>

      {visibleMarkdown.trim().length > 0 ? (
        <article className="readme-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {visibleMarkdown}
          </ReactMarkdown>
        </article>
      ) : (
        <p className="text-sm text-[#71717A]">
          No visible content yet. Add text in Edit or fill in the starter Prompts to populate this profile.
        </p>
      )}

      {containsComments && (
        <div className="mt-8 pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3 text-xs text-[#71717A]">
          <span>
            This file contains hidden HTML comments (GitHub’s starter profile prompts), which are omitted in rendered view.
          </span>
          {onInspectSource && (
            <button
              type="button"
              onClick={onInspectSource}
              className="text-[#2563EB] hover:text-[#1D4ED8] font-medium whitespace-nowrap shrink-0 underline underline-offset-2 cursor-pointer"
            >
              View source
            </button>
          )}
        </div>
      )}
    </div>
  );
}
