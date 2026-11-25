import type { Lang, ProjectId } from '../i18n';

/**
 * Extra content for a project's own page, on top of what the project cards already have in
 * i18n.tsx. Everything here is optional: a project with no entry still gets a full page from its
 * card text and highlights.
 *
 *   features  what was built, one line each, in both languages
 *   shots     more screenshots, files in public/projects (e.g. '/projects/inkode-editor.webp')
 */
export interface ProjectDetail {
  features?: Record<Lang, string[]>;
  shots?: string[];
}

export const PROJECT_DETAILS: Partial<Record<ProjectId, ProjectDetail>> = {
  inkode: {
    features: {
      ar: [
        'صلاحيات حسب الدور (RBAC)',
        'حفظ المقالات، وتعليقات متداخلة، وإشعارات فورية للمستخدمين',
        'توليد المحتوى والمساعدة بالكتابة عبر OpenAI، والرد بيوصل مباشرة بـ Server-Sent Events',
        'طبقات خدمات منفصلة واختبارات بـ Pest 3',
      ],
      en: [
        'Role-based access control (RBAC)',
        'Bookmarks, nested comments and real-time user notifications',
        'AI content generation and writing help with OpenAI, streamed over Server-Sent Events',
        'Modular service layers, tested with Pest 3',
      ],
    },
  },
  clinicflow: {
    features: {
      ar: [
        'إدارة ملفات المرضى، ومواعيد الطلاب مع المشرفين، والتقييمات السريرية',
        'Laravel Observers ومعمارية مبنية على الأحداث (Event-Driven)',
        'مهام مجدولة تولّد تقارير PDF وExcel تلقائياً',
        'منطق خاص لتوزيع المواعيد ومتابعة تقييمات الطلاب',
      ],
      en: [
        'Patient records, student and supervisor appointments, and clinical evaluations',
        'Laravel Observers and an event-driven architecture',
        'Scheduled jobs that generate PDF and Excel reports automatically',
        'Dedicated logic for assigning slots and tracking student evaluations',
      ],
    },
  },
  tasksai: {
    features: {
      ar: [
        'إدارة مشاريع بأسلوب Agile',
        'الذكاء الاصطناعي بيحسب أولوية المهام وبيقسّمها لمهام فرعية',
        'تحديثات فورية وصلاحيات مخصصة للمستخدمين',
      ],
      en: [
        'Agile project management',
        'AI that calculates task priorities and breaks tasks into subtasks',
        'Real-time updates and custom user permissions',
      ],
    },
  },
};
