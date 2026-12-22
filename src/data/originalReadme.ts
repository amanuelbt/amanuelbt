import rawReadme from '../../README.md?raw';

export const ORIGINAL_README = rawReadme;

export interface ProfilePromptField {
  key:
    | 'workingOn'
    | 'learning'
    | 'collaborateOn'
    | 'helpWith'
    | 'askMeAbout'
    | 'reachMe'
    | 'pronouns'
    | 'funFact';
  emoji: string;
  label: string;
  prefix: string;
  placeholder: string;
}

export const PROFILE_PROMPT_FIELDS: ProfilePromptField[] = [
  {
    key: 'workingOn',
    emoji: '🔭',
    label: 'Currently working on',
    prefix: 'I’m currently working on',
    placeholder: 'e.g. a full-stack web app in TypeScript',
  },
  {
    key: 'learning',
    emoji: '🌱',
    label: 'Currently learning',
    prefix: 'I’m currently learning',
    placeholder: 'e.g. distributed systems and Rust',
  },
  {
    key: 'collaborateOn',
    emoji: '👯',
    label: 'Looking to collaborate on',
    prefix: 'I’m looking to collaborate on',
    placeholder: 'e.g. open-source developer tools',
  },
  {
    key: 'helpWith',
    emoji: '🤔',
    label: 'Looking for help with',
    prefix: 'I’m looking for help with',
    placeholder: 'e.g. design systems and accessibility',
  },
  {
    key: 'askMeAbout',
    emoji: '💬',
    label: 'Ask me about',
    prefix: 'Ask me about',
    placeholder: 'e.g. React, APIs, and databases',
  },
  {
    key: 'reachMe',
    emoji: '📫',
    label: 'How to reach me',
    prefix: 'How to reach me:',
    placeholder: 'e.g. email or GitHub handle',
  },
  {
    key: 'pronouns',
    emoji: '😄',
    label: 'Pronouns',
    prefix: 'Pronouns:',
    placeholder: 'e.g. he/him',
  },
  {
    key: 'funFact',
    emoji: '⚡',
    label: 'Fun fact',
    prefix: 'Fun fact:',
    placeholder: 'e.g. I enjoy building weekend hardware hacks',
  },
];

export type ProfilePromptValues = Record<ProfilePromptField['key'], string>;

export const EMPTY_PROMPT_VALUES: ProfilePromptValues = {
  workingOn: '',
  learning: '',
  collaborateOn: '',
  helpWith: '',
  askMeAbout: '',
  reachMe: '',
  pronouns: '',
  funFact: '',
};

/**
 * Strips HTML comments the same way GitHub hides them in rendered README views.
 */
export function stripHtmlComments(markdown: string): string {
  return markdown.replace(/<!--[\s\S]*?-->/g, '').trimEnd();
}

export function hasHtmlComments(markdown: string): boolean {
  return /<!--[\s\S]*?-->/.test(markdown);
}

/**
 * Compiles the structured starter prompt fields into a clean GitHub profile README.
 */
export function buildReadmeFromPrompts(
  greeting: string,
  values: ProfilePromptValues
): string {
  const heading = greeting.trim() || '## Hi there 👋';
  const lines = PROFILE_PROMPT_FIELDS.map((field) => {
    const val = values[field.key].trim();
    return val ? `- ${field.emoji} ${field.prefix} ${val}` : null;
  }).filter((line): line is string => line !== null);

  if (lines.length === 0) {
    return `${heading}\n`;
  }

  return `${heading}\n\n${lines.join('\n')}\n`;
}
