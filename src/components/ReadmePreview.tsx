import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { hasHtmlComments, stripHtmlComments } from '../data/originalReadme';

interface ReadmePreviewProps {
  markdown: string;
  onInspectSource?: () => void;
}

const SANITIZE_SCHEMA = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    p: [...(defaultSchema.attributes?.p ?? []), 'align'],
    div: [...(defaultSchema.attributes?.div ?? []), 'align'],
    h1: [...(defaultSchema.attributes?.h1 ?? []), 'align'],
    h2: [...(defaultSchema.attributes?.h2 ?? []), 'align'],
    h3: [...(defaultSchema.attributes?.h3 ?? []), 'align'],
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      'src',
      'alt',
      'width',
      'height',
      'align',
      'loading',
    ],
  },
};

function SafeImage({
  src,
  alt,
  width,
  height,
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <span className="inline-flex items-center px-3 py-2 text-xs text-[#52525B] bg-[#F4F4F5] border border-[#E4E4E7] rounded-lg">
        {alt || src || 'External image unavailable'}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      width={width}
      height={height}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="max-w-full h-auto inline-block rounded-md"
    />
  );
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
          GitHub profile preview
        </span>
      </div>

      {visibleMarkdown.trim().length > 0 ? (
        <article className="readme-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, [rehypeSanitize, SANITIZE_SCHEMA]]}
            components={{
              img: (props) => <SafeImage {...props} />,
              a: ({ href, children, ...rest }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...rest}
                >
                  {children}
                </a>
              ),
              p: ({ children, ...rest }) => {
                const align = (rest as { align?: string }).align;
                return (
                  <p
                    className={
                      align === 'center'
                        ? 'text-center flex flex-col items-center gap-2'
                        : undefined
                    }
                    {...rest}
                  >
                    {children}
                  </p>
                );
              },
            }}
          >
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
