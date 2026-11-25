/** The skills section's rows. Tool names are the same in both languages; row titles are in i18n.tsx. */

export type SkillGroupId = 'backend' | 'ai' | 'frontend' | 'data' | 'tools';

export const SKILL_GROUPS: { id: SkillGroupId; skills: string[] }[] = [
  { id: 'backend', skills: ['PHP', 'Laravel', 'REST APIs', 'Filament', 'Queues'] },
  { id: 'ai', skills: ['Claude API', 'Gemini API', 'Grok API', 'OpenAI API', 'SSE Streaming', 'Third-party APIs'] },
  { id: 'frontend', skills: ['JavaScript', 'AJAX', 'Tailwind CSS', 'Blade', 'Alpine.js', 'Inertia.js'] },
  { id: 'data', skills: ['MySQL', 'Redis', 'Firebase'] },
  { id: 'tools', skills: ['Git', 'GitHub', 'GitLab', 'Postman', 'Pest', 'Docker (basics)', 'Figma'] },
];
