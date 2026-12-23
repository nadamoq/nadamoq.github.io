/** The skills section's rows. Tool names are the same in both languages; row titles are in i18n.tsx. */

export type SkillGroupId = 'backend' | 'ai' | 'frontend' | 'data' | 'tools';

export const SKILL_GROUPS: { id: SkillGroupId; skills: string[] }[] = [
  { id: 'backend', skills: ['PHP', 'Laravel', 'REST APIs', 'Filament', 'Queues'] },
  { id: 'ai', skills: ['Claude', 'Gemini API', 'Grok API', 'OpenAI API', 'SSE Streaming', 'Third-party APIs'] },
  { id: 'frontend', skills: ['HTML', 'CSS', 'JavaScript', 'AJAX', 'Tailwind CSS', 'Blade', 'Alpine.js', 'React.js'] },
  { id: 'data', skills: ['MySQL', 'Redis', 'Firebase'] },
  { id: 'tools', skills: ['Git', 'GitHub', 'GitLab', 'Postman', 'Pest', 'Docker', 'Figma'] },
];
