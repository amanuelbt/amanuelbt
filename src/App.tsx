import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import {
  buildReadmeFromPrompts,
  EMPTY_PROMPT_VALUES,
  ORIGINAL_README,
  type ProfilePromptValues,
} from './data/originalReadme';
import { PromptBuilder } from './components/PromptBuilder';
import { ReadmePreview } from './components/ReadmePreview';

type ViewMode = 'preview' | 'edit' | 'prompts' | 'source';

const STORAGE_KEY_MARKDOWN = 'amanuelbt_readme_markdown_v2';
const STORAGE_KEY_BASE = 'amanuelbt_readme_base_v2';
const STORAGE_KEY_PROMPTS = 'amanuelbt_readme_prompts_v1';
const STORAGE_KEY_GREETING = 'amanuelbt_readme_greeting_v1';

const NAV_ITEMS: { id: ViewMode; label: string }[] = [
  { id: 'preview', label: 'Preview' },
  { id: 'edit', label: 'Edit' },
  { id: 'prompts', label: 'Prompts' },
  { id: 'source', label: 'Source' },
];

export function App() {
  const [view, setView] = useState<ViewMode>('preview');
  const [markdown, setMarkdown] = useState<string>(() => {
    try {
      const savedBase = window.localStorage.getItem(STORAGE_KEY_BASE);
      const saved = window.localStorage.getItem(STORAGE_KEY_MARKDOWN);
      // If README.md changed on disk, always display the latest file content
      if (savedBase !== ORIGINAL_README) {
        window.localStorage.setItem(STORAGE_KEY_BASE, ORIGINAL_README);
        window.localStorage.setItem(STORAGE_KEY_MARKDOWN, ORIGINAL_README);
        return ORIGINAL_README;
      }
      return saved !== null ? saved : ORIGINAL_README;
    } catch {
      return ORIGINAL_README;
    }
  });
  const [greeting, setGreeting] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY_GREETING) || '## Hi there 👋';
    } catch {
      return '## Hi there 👋';
    }
  });
  const [prompts, setPrompts] = useState<ProfilePromptValues>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_PROMPTS);
      return raw ? { ...EMPTY_PROMPT_VALUES, ...JSON.parse(raw) } : EMPTY_PROMPT_VALUES;
    } catch {
      return EMPTY_PROMPT_VALUES;
    }
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_BASE, ORIGINAL_README);
      window.localStorage.setItem(STORAGE_KEY_MARKDOWN, markdown);
    } catch {
      // Ignore storage quota errors
    }
  }, [markdown]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_GREETING, greeting);
      window.localStorage.setItem(STORAGE_KEY_PROMPTS, JSON.stringify(prompts));
    } catch {
      // Ignore storage quota errors
    }
  }, [greeting, prompts]);

  const stats = useMemo(() => {
    const lines = markdown.split('\n');
    const byteSize = new TextEncoder().encode(markdown).length;
    return {
      lines: lines.length,
      bytes: byteSize,
      isModified: markdown !== ORIGINAL_README,
    };
  }, [markdown]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setMarkdown(ORIGINAL_README);
    setGreeting('## Hi there 👋');
    setPrompts(EMPTY_PROMPT_VALUES);
  };

  const handlePromptChange = (key: keyof ProfilePromptValues, value: string) => {
    setPrompts((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyPrompts = () => {
    setMarkdown(buildReadmeFromPrompts(greeting, prompts));
    setView('preview');
  };

  const handleClearPrompts = () => {
    setGreeting('## Hi there 👋');
    setPrompts(EMPTY_PROMPT_VALUES);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#09090B]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7]">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('preview');
            }}
            className="font-display text-lg font-bold tracking-tight text-[#09090B] whitespace-nowrap shrink-0"
          >
            amanuelbt
          </a>

          <nav
            aria-label="Workspace views"
            className="hidden sm:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#09090B] border-[#2563EB]'
                      : 'text-[#52525B] border-transparent hover:text-[#09090B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download README
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1160px] w-full mx-auto px-5 md:px-8 py-10 md:py-12">
        {/* Repository intro header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-[#E4E4E7]">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(2rem,3.6vw,2.75rem)] font-bold tracking-[-0.03em] leading-[1.12] text-[#09090B] text-balance">
              amanuelbt / amanuelbt
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#52525B]">
              Live preview and editor for the{' '}
              <code className="font-mono text-[13px] bg-[#F4F4F5] px-1.5 py-0.5 rounded text-[#18181B]">
                amanuelbt/amanuelbt
              </code>{' '}
              GitHub profile <code className="font-mono text-[13px] bg-[#F4F4F5] px-1.5 py-0.5 rounded text-[#18181B]">README.md</code>.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#71717A] tabular-nums">
              <span>README.md</span>
              <span aria-hidden="true">·</span>
              <span>{stats.lines} lines</span>
              <span aria-hidden="true">·</span>
              <span>{stats.bytes} bytes</span>
              <span aria-hidden="true">·</span>
              <span>{stats.isModified ? 'Edited locally' : 'Current file'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#18181B] bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Markdown
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={!stats.isModified}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#09090B] bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </section>

        {/* Mobile view selector */}
        <div className="flex sm:hidden items-center gap-1 p-1 mb-6 bg-[#F4F4F5] rounded-lg">
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#09090B] shadow-xs'
                    : 'text-[#52525B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Active workspace */}
        {view === 'preview' && (
          <ReadmePreview
            markdown={markdown}
            onInspectSource={() => setView('source')}
          />
        )}

        {view === 'edit' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <div className="bg-white border border-[#E4E4E7] rounded-xl flex flex-col min-h-[460px]">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between gap-4">
                <label
                  htmlFor="markdown-editor"
                  className="text-xs font-medium text-[#52525B] font-mono"
                >
                  README.md
                </label>
                <span className="text-xs text-[#71717A] tabular-nums">
                  Markdown editor
                </span>
              </div>
              <textarea
                id="markdown-editor"
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                spellCheck={false}
                className="flex-1 w-full p-5 text-[13.5px] leading-relaxed font-mono text-[#18181B] bg-white rounded-b-xl resize-none focus:outline-none"
              />
            </div>

            <div className="flex flex-col">
              <ReadmePreview
                markdown={markdown}
                onInspectSource={() => setView('source')}
              />
            </div>
          </div>
        )}

        {view === 'prompts' && (
          <PromptBuilder
            greeting={greeting}
            values={prompts}
            onGreetingChange={setGreeting}
            onFieldChange={handlePromptChange}
            onApply={handleApplyPrompts}
            onClear={handleClearPrompts}
          />
        )}

        {view === 'source' && (
          <div className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#52525B] font-mono">
                README.md
              </span>
              <span className="text-xs text-[#71717A] tabular-nums">
                {stats.lines} lines · {stats.bytes} bytes
              </span>
            </div>
            <div className="overflow-x-auto p-5 bg-[#FAFAFA]">
              <table className="w-full border-collapse font-mono text-[13px] leading-6">
                <tbody>
                  {markdown.split('\n').map((line, idx) => (
                    <tr key={idx}>
                      <td className="pr-5 text-right select-none text-[#A1A1AA] tabular-nums align-top w-10">
                        {idx + 1}
                      </td>
                      <td className="whitespace-pre text-[#18181B]">{line || ' '}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E4E4E7] bg-white mt-auto">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#71717A]">
          <span>Imported from amanuelbt/amanuelbt</span>
          <span>Changes are saved locally in your browser</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
