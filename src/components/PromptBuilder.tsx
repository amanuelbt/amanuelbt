import {
  PROFILE_PROMPT_FIELDS,
  type ProfilePromptValues,
} from '../data/originalReadme';

interface PromptBuilderProps {
  greeting: string;
  values: ProfilePromptValues;
  onGreetingChange: (value: string) => void;
  onFieldChange: (key: keyof ProfilePromptValues, value: string) => void;
  onApply: () => void;
  onClear: () => void;
}

export function PromptBuilder({
  greeting,
  values,
  onGreetingChange,
  onFieldChange,
  onApply,
  onClear,
}: PromptBuilderProps) {
  const filledCount = Object.values(values).filter((v) => v.trim().length > 0).length;

  return (
    <div className="bg-white border border-[#E4E4E7] rounded-xl p-6 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 mb-6 border-b border-[#E4E4E7]">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#09090B]">
            Profile Starter Prompts
          </h2>
          <p className="mt-1 text-sm text-[#52525B]">
            These eight prompts come directly from the commented template inside your imported{' '}
            <code className="font-mono text-[13px] bg-[#F4F4F5] px-1.5 py-0.5 rounded">
              README.md
            </code>
            .
          </p>
        </div>
        <span className="text-xs text-[#71717A] tabular-nums whitespace-nowrap shrink-0">
          {filledCount} / {PROFILE_PROMPT_FIELDS.length} filled
        </span>
      </div>

      <div className="mb-6">
        <label
          htmlFor="readme-greeting"
          className="block text-sm font-medium text-[#18181B] mb-1.5"
        >
          Opening heading
        </label>
        <input
          id="readme-greeting"
          type="text"
          value={greeting}
          onChange={(e) => onGreetingChange(e.target.value)}
          placeholder="## Hi there 👋"
          className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg text-[#09090B] placeholder:text-[#A1A1AA] transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
        {PROFILE_PROMPT_FIELDS.map((field) => (
          <div key={field.key}>
            <label
              htmlFor={`prompt-${field.key}`}
              className="block text-sm font-medium text-[#18181B] mb-1.5"
            >
              {field.label}
            </label>
            <input
              id={`prompt-${field.key}`}
              type="text"
              value={values[field.key]}
              onChange={(e) => onFieldChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg text-[#09090B] placeholder:text-[#A1A1AA] transition-colors"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 pt-5 border-t border-[#E4E4E7] flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClear}
          className="px-4 py-2 text-sm font-medium text-[#52525B] hover:text-[#09090B] border border-[#E4E4E7] rounded-lg bg-white hover:bg-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Clear fields
        </button>
        <button
          type="button"
          onClick={onApply}
          className="px-5 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Apply to README
        </button>
      </div>
    </div>
  );
}
