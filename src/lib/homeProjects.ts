import type { ProjectItem } from '../i18n';

/** Projects that live only on the full projects page and never on the home page */
const FULL_PAGE_ONLY = ['portfolio'];

/**
 * The projects on the home page. They are the same as the full projects page, except that ABC Quest
 * takes ClinicFlow's place in the row (ClinicFlow stays only on the full page, where ABC Quest is
 * just another project) and the portfolio itself is left out.
 */
export function homeProjects(items: ProjectItem[]): ProjectItem[] {
  const shown = items.filter((p) => !FULL_PAGE_ONLY.includes(p.id));
  const abc = shown.find((p) => p.id === 'abcquest');
  if (!abc) return shown;
  return shown.filter((p) => p.id !== 'abcquest').map((p) => (p.id === 'clinicflow' ? abc : p));
}
