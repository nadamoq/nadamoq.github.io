/** The projects that have their own page (the ids in src/i18n.tsx); also used for the sitemap */
export const PROJECT_IDS = ['rukn', 'eyas', 'clinicflow', 'upclinic', 'dawak', 'bite', 'tasksai', 'inkode', 'abcquest', 'portfolio'] as const;

/** "Rukn: property rental management | Name" says what the project is, not only what it is called */
export const projectTitle = (project: { title: string; kind: string }, name: string) =>
  `${project.title}: ${project.kind.split(' · ').pop()} | ${name}`;
