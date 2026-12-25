import type { SkillGroupId } from './lib/skills';
import { isEnglishPath, pathIn } from './lib/paths.ts';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Lang = 'ar' | 'en';
export type Dir = 'rtl' | 'ltr';

/** Ids of the page sections the header can link to. A link appears once its section exists. */
export const NAV_IDS = ['about', 'experience', 'projects', 'skills', 'contact'] as const;
export type NavId = (typeof NAV_IDS)[number];

/** Copy for the hero section. Drafts: edit the text here, the layout does not depend on it. */
export interface HeroCopy {
  badge: string;
  greeting: string;
  /** The short name shown in the accent color after the greeting */
  firstName: string;
  /** What I do, under the greeting */
  intro: string;
  /** The slogan, shown in two lines on the end side */
  taglineSoft: string;
  taglineStrong: string;
  sub: string;
  ctaPrimary: string;
  ctaSecondary: string;
  nowLabel: string;
  now: { title: string; meta: string }[];
  /** The faint line under the slogan, for a mouse and for a touch screen */
  cursorHint: string;
  touchHint: string;
}

/** Copy for the process section under the hero: how a project goes from idea to a working system. */
export interface ProcessCopy {
  label: string;
  title: string;
  intro: string;
  steps: { title: string; text: string; tag: string }[];
  closing: string;
  /** Small prompt shown until the visitor starts scrolling through the pinned steps */
  scrollHint: string;
}

/** Which mockup the demo window draws for a project (see Projects.tsx) */
export type ProjectId = 'rukn' | 'eyas' | 'clinicflow' | 'upclinic' | 'dawak' | 'bite' | 'tasksai' | 'inkode' | 'abcquest' | 'portfolio';

/** One project in the projects section */
export interface ProjectItem {
  id: ProjectId;
  title: string;
  /** Short kind of project, shown above the title */
  kind: string;
  text: string;
  /** What I did on it */
  role: string;
  /** Leave empty to hide the year */
  year: string;
  /** Tech chips; the first one is shown in the accent color */
  stack: string[];
  /** A few short results, shown as checks */
  highlights: string[];
}

/** Copy for the projects section */
export interface ProjectsCopy {
  label: string;
  title: string;
  intro: string;
  roleLabel: string;
  yearLabel: string;
  live: string;
  code: string;
  /** Small prompt under the sliding cards, until the visitor scrolls through them */
  scrollHint: string;
  /** A project's own page (ProjectPage.tsx). `open` is the button that leads there. */
  detail: {
    open: string;
    back: string;
    kind: string;
    overview: string;
    features: string;
    architecture: string;
    value: string;
    shots: string;
    stack: string;
    similar: string;
    more: string;
    notFound: string;
  };
  /** Previous and next: the swipe row's arrows, and the links at the end of a project's page */
  prev: string;
  next: string;
  /** The gallery with every project (ProjectsGallery.tsx) */
  all: { label: string; title: string; viewAll: string; filterLabel: string; filterAll: string };
  items: ProjectItem[];
}

/** What kind of entry a timeline item is; picks its badge */
export type ExperienceType = 'work' | 'training' | 'volunteer' | 'projects' | 'education';

/** One entry of the experience timeline, newest first */
export interface ExperienceItem {
  /** Shown as written, e.g. "سبتمبر 2026 – الحاضر" */
  period: string;
  /** Still going on: shows a live dot next to the period */
  current?: boolean;
  type: ExperienceType;
  role: string;
  org: string;
  text: string;
  /** Tech chips; the first one is shown in the accent color */
  stack: string[];
  /** The main tasks, listed on the experience page */
  points?: string[];
  /** Projects built in this role, shown as a small list under the text */
  projects?: { name: string; text: string }[];
}

/** Copy for the "About me" page and its short card on the home page */
export interface AboutCopy {
  jobTitle: string;
  summary: string;
  contact: string;
  /** The three buttons that jump down the page */
  jump: { story: string; experience: string; certificates: string };
  storyTitle: string;
  /** One string per paragraph */
  story: string[];
  factsTitle: string;
  facts: { label: string; value: string }[];
  certificatesTitle: string;
  certificates: { name: string; issuer: string; year: string }[];
}

/** Copy for the skills section; the tools themselves are in lib/skills.ts */
export interface SkillsCopy {
  title: string;
  groups: Record<SkillGroupId, string>;
  spokenLabel: string;
  spoken: string[];
}

/** Copy for the experience section */
export interface ExperienceCopy {
  label: string;
  title: string;
  intro: string;
  types: Record<ExperienceType, string>;
  /** Label of the live dot on current roles */
  now: string;
  /** Button under the home page timeline that opens the experience page */
  showAll: string;
  items: ExperienceItem[];
}

/** Copy for the education section */
export interface EducationCopy {
  label: string;
  title: string;
  intro: string;
  school: string;
  degree: string;
  period: string;
  place: string;
  /** The honors line, e.g. "With Honors · Excellent" */
  honors: string;
  gpaLabel: string;
  /** Kept as text so it shows exactly as written; the bar reads it as a number out of 100 */
  gpa: string;
  projectsLabel: string;
  projects: { name: string; tag: string; text: string }[];
  /** Link from a project to the projects section */
  seeProject: string;
}

/** One testimonial card. Entries marked sample are placeholders: replace them with real words from real people. */
export interface TestimonialItem {
  name: string;
  role: string;
  text: string;
  sample?: boolean;
  /** A blank card, waiting for the next real testimonial */
  empty?: boolean;
}

/** Copy for the testimonials section (rotating discs and the arc of cards) */
export interface TestimonialsCopy {
  label: string;
  title: string;
  prev: string;
  next: string;
  /** Small tag on a placeholder card */
  sample: string;
  items: TestimonialItem[];
}

/** Copy for the closing call to action. In the title, *stars* mark the words picked out in color. */
export interface ContactCopy {
  status: string;
  title: string;
  subtitle: string;
  primary: string;
  secondary: string;
  copyEmail: string;
  copied: string;
  chips: string[];
}

export interface Dictionary {
  /** Page title and meta description */
  docTitle: string;
  docDescription: string;
  /** Meta descriptions of the other pages */
  pageTitles: { about: string; experience: string; projects: string; contact: string };
  pageDescriptions: { about: string; experience: string; projects: string; contact: string };
  /** Header */
  name: string;
  role: string;
  switchTo: string;
  switchLabel: string;
  navLabel: string;
  menuOpen: string;
  menuClose: string;
  nav: Record<NavId, string>;
  /** Hero */
  hero: HeroCopy;
  /** Process section */
  process: ProcessCopy;
  /** Projects section */
  projects: ProjectsCopy;
  /** The contact page (ContactPage.tsx) */
  contactPage: {
    available: string;
    title: string;
    intro: string;
    emailLabel: string;
    nextTitle: string;
    steps: { title: string; text: string }[];
    name: string;
    namePlaceholder: string;
    message: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
    sent: string;
    /** The message was held back by the sending limits (one a minute, no repeats) */
    limited: string;
    error: string;
    /** The name or the message holds only spaces */
    empty: string;
    /** Under the button when the form opens the visitor's email app (no send address is set up) */
    note: string;
    /** Starts the email's subject line; the sender's name follows */
    subject: string;
  };
  /** The experience page's heading (ExperiencePage.tsx) */
  experiencePage: { title: string; intro: string };
  /** The footer under every page (Footer.tsx) */
  footer: { toTop: string; like: string; unlike: string; likeHint: string };
  /** About me */
  about: AboutCopy;
  /** Skills section */
  skills: SkillsCopy;
  /** Experience section */
  experience: ExperienceCopy;
  /** Education section */
  education: EducationCopy;
  /** Testimonials section */
  testimonials: TestimonialsCopy;
  /** Closing call to action */
  contact: ContactCopy;
}

export const translations: Record<Lang, Dictionary> = {
  ar: {
    docTitle: 'ندى المقيد | مهندسة برمجيات ومطوّرة Backend',
    docDescription: 'ندى المقيد، مهندسة برمجيات ومطوّرة Backend متخصصة في PHP وLaravel وبناء الـ API وقواعد البيانات.',
    pageTitles: {
      about: 'عني: مهندسة برمجيات ومطوّرة Backend | ندى المقيد',
      experience: 'خبراتي في تطوير الـ Backend والويب | ندى المقيد',
      projects: 'مشاريع تطوير الويب والـ Backend | ندى المقيد',
      contact: 'تواصل معي لمشروع أو فرصة عمل | ندى المقيد',
    },
    pageDescriptions: {
      about: 'تعرّف على ندى المقيد، مهندسة برمجيات ومطوّرة Backend: قصتها وخبراتها وشهاداتها.',
      experience: 'خبرات ندى المقيد في تطوير البرمجيات: المهام والمشاريع والتقنيات التي استخدمتها.',
      projects: 'مشاريع ندى المقيد في تطوير الويب والـ Backend، مع تفاصيل كل مشروع والتقنيات المستخدمة فيه.',
      contact: 'تواصل مع ندى المقيد لمناقشة مشروعك أو لفرصة عمل، عبر البريد الإلكتروني أو LinkedIn أو GitHub.',
    },
    name: 'ندى المقيد',
    role: 'مهندسة برمجيات · مطوّرة ويب',
    switchTo: 'EN',
    switchLabel: 'التبديل إلى اللغة الإنجليزية',
    navLabel: 'التنقل الرئيسي',
    menuOpen: 'فتح القائمة',
    menuClose: 'إغلاق القائمة',
    nav: {
      about: 'عني',
      experience: 'خبراتي',
      projects: 'أعمالي',
      skills: 'مهاراتي',
      contact: 'تواصل معي',
    },
    hero: {
      badge: 'مهندسة برمجيات × مطوّرة Backend',
      greeting: 'أهلاً، أنا',
      firstName: 'ندى',
      intro: 'أُهندس الحلول\nلتكبر مع أفكارك',
      taglineSoft: 'عيني على فكرتك،',
      taglineStrong: 'وبإيدي أحوّلها لواقع.',
      sub: 'تطبيقات ويب، لوحات تحكم، وحلول برمجية كلها بمكان واحد.',
      ctaPrimary: 'تصفّح أعمالي',
      ctaSecondary: 'تواصل معي',
      nowLabel: 'أعمل عليه الآن',
      now: [
        { title: 'Rukn', meta: 'منصة تأجير عقارات · Laravel API' },
        { title: 'موقعي الشخصي', meta: 'بورتفوليو ثنائي اللغة · React · TypeScript' },
      ],
      cursorHint: 'حرّك الماوس وشوف',
      touchHint: 'المس الشاشة وشوف',
    },
    process: {
      label: 'الرحلة',
      title: 'من الفكرة… لتجربة رقمية *متكاملة*.',
      intro:
        'كل مشروع يبدأ بفكرة أو مشكلة. دوري إني أحوّلها لنظام واضح: بيانات منظمة، وAPI موثوق، وواجهة تتواصل معه.',
      steps: [
        {
          title: 'الفكرة',
          text: 'نفهم المشكلة والاحتياج الحقيقي قبل أي كود.',
          tag: 'المتطلبات',
        },
        {
          title: 'التخطيط',
          text: 'نحدد البيانات والعمليات والـ API اللي بتربط كل شي ببعض.',
          tag: 'قاعدة البيانات · API',
        },
        {
          title: 'التصميم',
          text: 'نرسم شكل الواجهة وتجربة المستخدم قبل ما نبني، عشان تكون واضحة وسهلة.',
          tag: 'الواجهة · تجربة المستخدم',
        },
        {
          title: 'التنفيذ والاختبار',
          text: 'نبني النظام ونختبره أولاً بأول، ونسلّمك نتيجة قوية: شغّالة، ثابتة، وموثّقة.',
          tag: 'Laravel · الاختبار',
        },
      ],
      closing: 'نتيجة متقنة… بجودة عالية… ونظام مستقر.',
      scrollHint: 'كمّلي التمرير',
    },
    projects: {
      label: 'أعمالي',
      title: 'أفكار صارت أنظمة *شغّالة*.',
      intro: 'أنظمة وتطبيقات بنيتها من الصفر، تجمع بين منطق برمجي متين وتجربة استخدام مدروسة.',
      roleLabel: 'دوري',
      yearLabel: 'السنة',
      live: 'زيارة',
      code: 'الكود',
      scrollHint: 'كمّلي التمرير لتصفّح المشاريع',
      detail: {
        open: 'التفاصيل',
        back: 'كل المشاريع',
        kind: 'نوع المشروع',
        overview: 'نبذة عن المشروع',
        features: 'أبرز الميزات',
        architecture: 'الجانب الهندسي والمعماري',
        value: 'القيمة التي يقدمها المشروع',
        shots: 'صور من المشروع',
        stack: 'التقنيات المستخدمة',
        similar: 'بدك مشروع مشابه؟',
        more: 'مشاريع تانية',
        notFound: 'ما لقينا هالمشروع.',
      },
      prev: 'المشروع السابق',
      next: 'المشروع التالي',
      all: {
        label: 'كل المشاريع',
        title: 'جزء من اللي *بنيته* بمكان واحد.',
        viewAll: 'شوف كل المشاريع',
        filterLabel: 'فلترة حسب التقنية',
        filterAll: 'الكل',
      },
      items: [
        {
          id: 'rukn',
          title: 'Rukn · رُكن',
          kind: 'Your Space, Your Next Move. · إدارة وتأجير العقارات',
          text: 'منصة رقمية متكاملة لإدارة وتأجير العقارات السكنية والتجارية، تربط المُلّاك بالمستأجرين من خلال تجربة موحدة تبدأ باستكشاف العقارات وإرسال طلبات الاستئجار، وتمتد إلى إدارة العقود والفواتير والمدفوعات. توفر المنصة لوحات تحكم مخصصة للمستأجرين والمُلّاك والإدارة، مع أدوات لمتابعة التحصيلات المالية وأتمتة مراحل دورة الإيجار.',
          role: 'Backend Developer',
          year: '2026',
          stack: ['Laravel', 'PHP 8.3+', 'MySQL 8+', 'Laravel Passport', 'REST API', 'Pest', 'PHPUnit'],
          highlights: [
            'بحث عقاري متقدم وخطط تسعير مرنة',
            'لوحات تحكم للمستأجرين والمُلّاك والإدارة',
            'دورة إيجار متكاملة: طلب ← عقد ← فواتير ← دفعات',
            'تحليلات مالية ومهام مجدولة ذكية',
          ],
        },
        {
          id: 'eyas',
          title: 'EYAS Media Group',
          kind: 'موقع شركة ونظام إدارة إعلامي متكامل',
          text: 'منصة رقمية متكاملة لشركة إعلام وتسويق رقمي مقرها غزة، تجمع بين واجهة تعريفية ثنائية اللغة ولوحة تحكم بـ Filament لإدارة المحتوى والخدمات، إلى جانب تجربة بث مباشر للتلفزيون والإذاعة عبر الإنترنت.',
          role: 'Full-stack',
          year: '2026',
          stack: ['Laravel', 'Filament', 'PHP', 'MySQL', 'Pest'],
          highlights: [
            'موقع تعريفي ثنائي اللغة للهوية والخدمات والشراكات',
            'لوحة تحكم إدارية لإدارة المحتوى بـ Filament',
            'بث تلفزيوني وإذاعي مباشر عبر الإنترنت',
            'اختبارات برمجية بـ Pest لضمان الجودة',
          ],
        },
        {
          id: 'clinicflow',
          title: 'ClinicFlow',
          kind: 'Dental Clinic Management System · إدارة العيادات الجامعية',
          text: 'نظام رقمي متكامل لتنظيم عمليات العيادات الجامعية لطب الأسنان، يربط الجوانب الإدارية والسريرية والتعليمية ضمن منظومة واحدة. يوفّر إدارة مركزية للمرضى والمواعيد والإجراءات العلاجية وتقييم الطلبة، مع صلاحيات متعددة وواجهات API ومعالجة خلفية للمهام.',
          role: 'Full-stack',
          year: '',
          stack: ['Laravel', 'PHP', 'MySQL', 'REST API', 'Laravel Fortify', 'JavaScript', 'Bootstrap', 'AJAX'],
          highlights: [
            'إدارة المرضى والمواعيد والإجراءات السريرية',
            'تقييم الطلبة وصلاحيات مخصصة للأدوار المختلفة',
            'استيراد وتصدير Excel وإدارة الصور السريرية',
            'REST API ومعالجة خلفية ومهام مجدولة',
          ],
        },
        {
          id: 'upclinic',
          title: 'UP Clinic',
          kind: 'Smarter Clinical Management, Better Learning · مشروع تخرج جامعي',
          text: 'نظام رقمي متكامل لإدارة العيادات الجامعية، يربط بين الطلاب والأطباء والإدارة ضمن بيئة موحدة لتنظيم الحجوزات ومتابعة الحالات السريرية. يتيح النظام للطلاب حجز مرضى محددين، مع توفير ملف سريري خاص لكل طالب يوثق حالاته ونتائجه وعلاماته الأكاديمية، إلى جانب أدوات إدارية لإدارة الطلاب والأطباء وتنظيم العمليات داخل العيادات.',
          role: 'تحليل المتطلبات وتنفيذ الواجهات والاختبارات',
          year: '2025',
          stack: ['React.js', 'Node.js'],
          highlights: [
            'إدارة الحجوزات والمواعيد',
            'الملف السريري للطالب',
            'حجز المرضى ومتابعة الأداء الأكاديمي',
            'إدارة الطلاب والأطباء والعيادات',
          ],
        },
        {
          id: 'dawak',
          title: 'دواك بإيدك',
          kind: 'My Medicine · البحث عن الأدوية وإدارة الصيدليات',
          text: 'منصة ذكية تربط الباحثين عن الأدوية بالصيدليات لمعرفة أماكن توفر الدواء وكمياته عبر خريطة تفاعلية وحجزه مباشرة، وتمنح الصيادلة نظاماً متكاملاً لإدارة المخزون وتواريخ انتهاء الصلاحية.',
          role: 'Backend Developer',
          year: '',
          stack: ['Laravel', 'MySQL', 'REST API'],
          highlights: [
            'بحث بالاسم التجاري أو المادة الفعالة',
            'خريطة تفاعلية وحساب المسافة لأقرب صيدلية',
            'إدارة المخزون وتنبيهات انتهاء الصلاحية',
            'حجز الدواء وتأكيد توفره من الصيدلي',
          ],
        },
        {
          id: 'bite',
          title: 'Bite',
          kind: 'A Better Taste of Digital Dining · إدارة المطاعم والطلبات',
          text: 'منصة رقمية متكاملة لإدارة المطاعم، توحّد عمليات الطلب داخل المطعم وخارجه ضمن نظام واحد. توفر واجهة مخصصة للجرسون لتسجيل طلبات الزبائن داخل المطعم، وأخرى للعملاء لطلب الوجبات وتخصيصها للتوصيل، مع احتساب الأسعار تلقائيًا وفق الكميات والإضافات المختارة. كما تمنح أصحاب المطاعم لوحة تحكم تحليلية لمتابعة المبيعات والإيرادات والطلبات، واكتشاف الوجبات الأكثر طلبًا.',
          role: 'Full-stack',
          year: '',
          stack: ['Laravel 13', 'PHP 8.3', 'Filament 5', 'Tailwind CSS v4', 'Spatie Translatable', 'Vite 8', 'Alpine.js'],
          highlights: [
            'قائمة طعام تفاعلية وتخصيص ديناميكي للوجبات',
            'واجهة مخصصة للجرسون وأخرى للتوصيل الخارجي',
            'تحليلات المبيعات والإيرادات والوجبات الأكثر طلبًا',
            'تجربة ثنائية اللغة (العربية والإنجليزية)',
          ],
        },
        {
          id: 'tasksai',
          title: 'SmartTask',
          kind: 'منصة ذكية لإدارة المشاريع والمهام',
          text: 'تطبيق ذكي لإدارة المشاريع والمهام يدمج الذكاء الاصطناعي في عملية التخطيط نفسه؛ صف فكرة مشروعك ليولّد لك مهام قابلة للمراجعة والحفظ ضمن خطة عمل واضحة عبر السبرينتات أو مسارات العمل.',
          role: 'Full-stack',
          year: '',
          stack: ['AI', 'Laravel', 'Blade'],
          highlights: [
            'توليد المهام بالذكاء الاصطناعي',
            'تخطيط مرن بالسبرينتات ومسارات العمل',
            'مهام مستقلة أو عامة أو مرتبطة بمشروع',
            'مواعيد نهائية ومتابعة التقدم',
          ],
        },
        {
          id: 'inkode',
          title: 'Inkode',
          kind: 'Where Ideas Become Stories · منصة نشر وتدوين ذكية',
          text: 'منصة نشر وتدوين ذكية تجمع بين صناعة المحتوى المدعومة بالذكاء الاصطناعي والتفاعل الاجتماعي في تجربة واحدة. تتيح للكُتّاب إنشاء مقالاتهم وإدارتها، وبناء جمهور من خلال نظام المتابعة والتوصيات المخصصة، بينما تمنح القراء مساحة للتفاعل والمشاركة واكتشاف محتوى جديد.',
          role: 'Full-stack',
          year: '',
          stack: ['Laravel 12', 'PHP 8.4', 'Tailwind CSS v4', 'Laravel Fortify', 'Pest 3'],
          highlights: [
            'مساعد كتابة بالذكاء الاصطناعي',
            'إدارة متكاملة للمحتوى وتوصيات مخصصة',
            'تعليقات متداخلة وإشعارات فورية',
            'إدارة الصلاحيات والمستخدمين (RBAC)',
          ],
        },
        {
          id: 'abcquest',
          title: 'ABC Quest',
          kind: 'لعبة تفاعلية لتعلّم الحروف والكلمات ونطقها',
          text: 'لعبة ويب تفاعلية بنيتها لعميل لتعليم حروف اللغة الإنجليزية وكلماتها ونطقها، وصُمّمت بأسلوب شبيه بلعبة ماريو حسب طلب العميل. يتحكم اللاعب ببطل صغير يقفز ليلتقط الحرف الصحيح من الكلمة المعروضة أعلى الشاشة، وكل خطوة مدعومة بالصوت والتحفيز ومؤثرات مختلفة للإجابة الصحيحة والخاطئة. تدعم الجوال بأزرار تحكم على الشاشة للقفز واختيار الحرف الصحيح.',
          role: 'Web Developer',
          year: '',
          stack: ['HTML', 'CSS', 'JavaScript'],
          highlights: [
            'وضعان للّعب: التعلّم وتحدّي الذاكرة',
            'نطق صوتي للحروف والكلمات والجمل',
            'تدعم الجوال بأزرار للقفز واختيار الحرف',
            'نقاط ونجوم ومؤثرات صوتية للصح والخطأ',
          ],
        },
        {
          id: 'portfolio',
          title: 'Nada Portfolio · بورتفوليو ندى',
          kind: 'موقعي الشخصي · بورتفوليو ثنائي اللغة',
          text: 'موقعي الشخصي الذي صمّمته وبنيته بنفسي ليعرّف بي وبأعمالي بهوية رقمية واضحة. الشخصية فيه هي شخصيتي أنا، وعيناها تتبعان المصباح الذي يرمز للفكرة، ليدعم شعاري «عيني على فكرتك، وبإيدي أحوّلها لواقع»، واللابتوب الذي أمامها يحمل شعاري. الموقع بلغتين (عربي وإنجليزي)، فيه زر إعجاب مربوط بـ Firebase، ونموذج تواصل تصل رسائله إلى بريدي، وصفحة خاصة لكل مشروع.',
          role: 'Designer & Developer',
          year: '',
          stack: ['React', 'TypeScript', 'Tailwind', 'Firebase'],
          highlights: [
            'شخصيتي أنا، وعيناها تتبعان مصباح الفكرة',
            'شعار مصمَّم ليناسب هويتي الرقمية',
            'زر إعجاب بعدّاد عام مربوط بـ Firebase',
            'نموذج تواصل تصل رسائله إلى بريدي',
          ],
        },
      ],
    },
    contactPage: {
      available: "متاحة لمشاريع جديدة",
      title: "خلينا نبني *إشي مميز*.",
      intro: "احكيلي عن مشروعك أو فكرتك أو الفرصة اللي عندك.",
      emailLabel: "الإيميل",
      nextTitle: "شو بصير بعدين؟",
      steps: [
        { title: "بتبعتلي رسالة", text: "كم سطر عن الفكرة والوقت المتوقع بيكفوا." },
        { title: "برجعلك", text: "بأسئلة وأفكار أولية، ومنتفق على وقت للحكي." },
        { title: "منخطط ومنبدأ", text: "نطاق واضح ومراحل للشغل، وبعدها منبني." },
      ],
      name: "الاسم",
      namePlaceholder: "اسمك",
      message: "الرسالة",
      messagePlaceholder: "احكيلي باختصار عن مشروعك وكيف بقدر أساعد…",
      send: "ابعت الرسالة",
      sending: "جارٍ الإرسال…",
      sent: "وصلتني رسالتك، برجعلك قريباً.",
      limited: "ما انبعتت: إمّا بعتّ رسالة قبل شوي أو هاي الرسالة انبعتت من قبل. استنى دقيقة وجرّب كمان مرة.",
      error: "صار خطأ بالإرسال. جرّب كمان مرة أو ابعتلي على الإيميل مباشرة.",
      empty: "اكتب اسمك ورسالتك، المسافات لحالها ما بتكفي.",
      note: "الزر بيفتح تطبيق الإيميل عندك والرسالة جاهزة، وبتبعتها من هناك.",
      subject: "رسالة من الموقع —",
    },
    experiencePage: {
      title: "*خبراتي*.",
      intro: "بتطوير الويب من سنة 2021، بين التدريب والشغل والإرشاد.",
    },
    footer: {
      toTop: 'لفوق',
      like: 'عجبني الموقع',
      unlike: 'إلغاء الإعجاب',
      likeHint: 'إذا عجبك الموقع، ادعمني واضغط لايك بالزاوية.',
    },
    about: {
      jobTitle: "مطوّرة ويب",
      summary:
        "أُهندس الحلول البرمجية من الفكرة إلى التنفيذ. مهندسة برمجيات أعمل على تطوير تطبيقات الويب وبناء حلول تقنية متكاملة، باستخدام مجموعة من التقنيات والأدوات، من PHP وLaravel إلى تطوير واجهات RESTful APIs وتكامل الأنظمة.\nأهتم بالتفاصيل التي تصنع الفرق؛ من هندسة البرمجيات والكود النظيف، إلى تصميم قواعد البيانات وتحسين الأداء، واستكشاف آفاق الذكاء الاصطناعي.",
      contact: "تواصل معي",
      jump: { story: "قصتي", experience: "خبراتي", certificates: "شهاداتي" },
      storyTitle: "قصتي",
      story: [
        "مهندسة برمجيات وخريجة جامعة فلسطين لعام 2025، بتقدير امتياز ومعدل 90.59%. أؤمن أن البرمجة أكثر من مجرد كتابة كود؛ هي وسيلة لفهم المشكلات وتحويل الأفكار إلى حلول عملية ذات قيمة حقيقية.",
        "خلال رحلتي الأكاديمية، اكتسبت أساسًا متينًا في هندسة البرمجيات، وتعمقت في مفاهيم تطوير الأنظمة، وقواعد البيانات، وهندسة الحلول البرمجية. ومع الوقت، اتجه اهتمامي إلى تطوير تطبيقات الويب، وتحديدًا بناء الأنظمة المتكاملة باستخدام PHP وLaravel.",
        "لم أكتفِ بالجانب الخلفي من التطوير، بل حرصت على فهم الواجهات وتجربة المستخدم، لأتمكن من رؤية المشروع كمنتج متكامل، بدءًا من تصميم قاعدة البيانات وبناء منطق النظام، وصولًا إلى الواجهة التي يتفاعل معها المستخدم.",
        "من خلال مشاريعي، أسعى إلى بناء حلول برمجية تجمع بين جودة الكود، والتنظيم، والأداء، وسهولة الاستخدام. وأهتم بأن تكون الأنظمة التي أطورها قابلة للصيانة والتوسع، وقادرة على تلبية احتياجات المستخدمين بصورة عملية.",
        "أواصل اليوم تطوير مهاراتي وخوض تجارب جديدة في عالم البرمجة، مدفوعة بشغفي بالتعلم ورغبتي في بناء منتجات رقمية تترك أثرًا حقيقيًا.",
      ],
      factsTitle: "حقائق سريعة",
      facts: [
        { label: "المكان", value: "غزة، فلسطين" },
        { label: "التخصص", value: "Backend بـ PHP و Laravel" },
        { label: "الدراسة", value: "هندسة البرمجيات · جامعة فلسطين · 2025" },
        { label: "المعدل", value: "90.59 · مع مرتبة الشرف" },
        { label: "اللغات", value: "العربية (الأم) · الإنجليزية (متقدم)" },
        { label: "حالياً", value: "EYAS Media Group · إرشاد في Paper Airplanes" },
      ],
      certificatesTitle: "دراستي و*شهاداتي*.",
      certificates: [
        { name: "Project Management using Agile", issuer: "Edraak", year: "2025" },
        { name: "Front-End Web Development", issuer: "Top Tech", year: "07/2021 – 09/2021" },
        { name: "Data Structures and Algorithms", issuer: "Riyada Center for Training & Development", year: "2022" },
        { name: "Java Programming", issuer: "Riyada Center for Training & Development", year: "2022" },
        { name: "AI for Freelancers", issuer: "GoDigital Palestine", year: "" },
        { name: "English Access Microscholarship", issuer: "AMIDEAST", year: "2016 – 2018" },
      ],
    },
    skills: {
      title: 'الأدوات اللي *بشتغل فيها*',
      groups: { backend: 'Backend', ai: 'AI و APIs', frontend: 'الواجهة', data: 'البيانات', tools: 'الأدوات' },
      spokenLabel: 'اللغات',
      spoken: ['العربية · اللغة الأم', 'الإنجليزية · متقدم'],
    },
    experience: {
      label: 'تاريخي العملي والأكاديمي',
      title: 'رحلتي *المهنية والتقنية*.',
      intro: 'الأدوار اللي اشتغلت فيها، وشو بنيت فيها، والتقنيات اللي استخدمتها، وآخرها دراستي الأكاديمية.',
      types: {
        work: 'عمل',
        training: 'تدريب',
        volunteer: 'تطوّع',
        projects: 'مشاريع',
        education: 'تعليم',
      },
      now: 'حالياً',
      showAll: 'عرض التاريخ الكامل',
      items: [
        {
          period: 'سبتمبر 2026 – ديسمبر 2026',
          current: true,
          type: 'volunteer',
          role: 'مينتور متطوعة · Web Development Mentor',
          org: 'مبادرة Paper Airplanes · برنامج Women in Tech',
          text: 'إرشاد ومتابعة تقنية للمتدربات في مساق Web Development 2، ومرافقتهن في بناء مشاريع ويب عملية، وتطبيق الكود النظيف وأفضل الممارسات.',
          points: [
            "إرشاد ومتابعة تقنية للمتدربات في مساق Web Development 2",
            "مراجعة الكود وتقديم ملاحظات تقنية",
            "إرشادهن في العمل التعاوني بـ Git و GitHub",
            "المساعدة في القرارات المعمارية واختيار أنماط التصميم",
          ],
          stack: ['Mentoring', 'Web Development', 'Clean Code', 'Code Review'],
        },
        {
          period: 'سبتمبر 2026 – الحاضر',
          current: true,
          type: 'work',
          role: 'Laravel Backend Developer',
          org: 'إياس ميديا جروب · EYAS Media Group',
          text: 'تطوير وإدارة وظائف الـ Backend ولوحات التحكم باستخدام Laravel وFilamentPHP، والمساهمة الفعّالة في اتخاذ القرارات التقنية والمعمارية، وتحسين بنية النظام وتنظيم سير العمل البرمجي، مع الاهتمام بجودة الكود وقابلية الصيانة والأمان وكفاءة معالجة البيانات.',
          points: [
            'تطوير وإدارة وظائف الـ Backend ولوحات التحكم باستخدام Laravel وFilamentPHP',
            'المساهمة الفعّالة في اتخاذ القرارات التقنية والمعمارية',
            'تحسين بنية النظام وتنظيم سير العمل البرمجي',
            'الاهتمام بجودة الكود وقابلية الصيانة والأمان وكفاءة معالجة البيانات',
          ],
          stack: ['Laravel', 'FilamentPHP', 'Architecture', 'Security'],
        },
        {
          period: 'أبريل 2026 – الحاضر',
          current: true,
          type: 'training',
          role: 'متدربة Backend · مشروع eLancer',
          org: 'حاضنة تكنولوجيا المعلومات · UCAS-TI',
          text: 'أكثر من 90 ساعة تدريب مكثف في PHP الحديث وLaravel والعمل الحر: منصة تدوين بلوحة تحكم وصلاحيات عبر Fortify، وREST APIs بإصدارات (v1) ومصادقة Sanctum، وميزات ذكاء اصطناعي (توليد المحتوى والبحث الدلالي)، وإشعارات فورية بـ Pusher وQueues، وأساسيات النشر.',
          points: [
            "REST APIs بإصدارات (v1) ومصادقة Sanctum",
            "منصة تدوين بلوحة تحكم وصلاحيات عبر Fortify",
            "ميزات ذكاء اصطناعي: توليد المحتوى والبحث الدلالي",
            "إشعارات فورية بـ Pusher و Queues",
          ],
          stack: ['Laravel', 'Sanctum', 'Fortify', 'Pusher', 'Queues', 'Docker', 'Nginx', 'GitHub Actions'],
        },
        {
          period: 'مارس 2026 – أبريل 2026',
          type: 'training',
          role: 'تدريب العمل الحر وريادة الأعمال',
          org: 'شباب بلا حدود · Youth Without Borders (YWB) · مركز الابتكار للشباب',
          text: 'مشاركة في برنامج تدريبي شامل في مركز الابتكار للشباب لتطوير المهارات المهنية والتقنية وريادة الأعمال، مع تعرّف عملي على العمل الحر وفرص العمل الرقمي، وبناء العلامة الشخصية، وتطوير الأعمال، والتواصل، وإدارة الوقت، بهدف رفع فرص التوظيف والاستعداد للعمل المستقل.',
          points: [
            'التعرّف عملياً على العمل الحر وفرص العمل الرقمي',
            'بناء العلامة الشخصية وتطوير الأعمال',
            'تطوير مهارات التواصل وإدارة الوقت',
            'الاستعداد للعمل المستقل ورفع فرص التوظيف',
          ],
          stack: ['Freelancing', 'Entrepreneurship', 'Personal Branding', 'Business Development', 'Communication', 'Time Management'],
        },
        {
          period: '2025',
          type: 'training',
          role: 'متدربة تقنية · قسم الحاسوب',
          org: 'مستشفى الرنتيسي',
          text: 'خبرة عملية في بيئة تقنية مؤسسية: دعم الأنظمة، ومتابعة قواعد البيانات والبنية البرمجية الداخلية، والمساهمة في العمليات التقنية اليومية.',
          points: [
            "دعم الأنظمة",
            "متابعة قواعد البيانات والبنية البرمجية الداخلية",
            "المساهمة في العمليات التقنية اليومية",
          ],
          stack: ['IT Support', 'Databases', 'Systems'],
        },
        {
          period: 'يوليو 2023 – أكتوبر 2023',
          type: 'training',
          role: 'متدربة Backend Development',
          org: 'شركة الرياض',
          text: 'تطوير مهارات بناء تطبيقات الويب من جانب الخادم، وتعزيز الأسس في قواعد البيانات والمنطق البرمجي وربط الواجهات.',
          points: [
            "بناء نماذج لأنظمة بصلاحيات متعددة وخدمة تذاكر ولوحات إدارة",
            "جلب البيانات بـ AJAX بدون تحديث الصفحة",
            "تعزيز أسس قواعد البيانات والمنطق البرمجي",
          ],
          stack: ['Backend', 'Databases', 'APIs'],
        },
        {
          period: '2021',
          type: 'training',
          role: 'تدريب Frontend Development',
          org: 'شركة توب تيك · Top Tech',
          text: 'أساسيات تصميم وتطوير واجهات تفاعلية ومتجاوبة بتقنيات الويب الأساسية، وفهم الربط بين الواجهات الأمامية والخلفية.',
          points: [
            "تصميم وتطوير واجهات تفاعلية ومتجاوبة",
            "فهم الربط بين الواجهة الأمامية والخلفية",
          ],
          stack: ['HTML', 'CSS', 'JavaScript', 'Responsive'],
        },
      ],
    },
    education: {
      label: 'تعليمي',
      title: 'الأساس الأكاديمي.',
      intro: 'خلفيتي الأكاديمية وشهاداتي.',
      school: 'جامعة فلسطين',
      degree: 'بكالوريوس في هندسة البرمجيات',
      period: '2020 – 2025',
      place: 'غزة، فلسطين 🇵🇸',
      honors: 'مع مرتبة الشرف · امتياز',
      gpaLabel: 'المعدل التراكمي',
      gpa: '90.59',
      projectsLabel: 'مشاريع',
      projects: [
        {
          name: 'Up-Clinic',
          tag: 'مشروع التخرج · 2025',
          text: 'منصة لطلاب طب الأسنان في عيادات الجامعة بدل الورق: ملفات المرضى، وحجز المواعيد، ومتابعة التقدّم في التدريب السريري.',
        },
      ],
      seeProject: 'شوف المشروع',
    },
    testimonials: {
      label: 'آراء',
      title: 'كيف كانت تجربة *العمل معي*؟',
      prev: 'السابق',
      next: 'التالي',
      sample: 'نموذج',
      items: [
        {
          name: 'Mohammed Fawzi Abu Nahla',
          role: 'Senior Full-Stack Engineer & Technical Lead · MSN-IT',
          text: 'تشرفت بالإشراف على المهندسة ندى المقيد والعمل معها عن قرب خلال فترة تدريبها وعملها معنا في شركة MSN-IT International LTD، حيث أثبتت كفاءة تقنية عالية والتزاماً استثنائياً كمطورة برمجيات (Back-End Developer). تتميز ندى بقدرتها السريعة على فهم متطلبات الأنظمة المعقدة، وكتابة كود برمجي نظيف ومنظم وقابل للصيانة، إلى جانب حرصها على جودة العمل والتعاون الفعّال مع الفريق. كما أظهرت قدرة مميزة على التعلم المستمر والتعامل مع التحديات التقنية بكفاءة واحترافية. أوصي بها بشدة لأي فريق هندسي يبحث عن مطورة برمجيات موثوقة ومبدعة، وأتمنى لها دوام النجاح والتوفيق في مسيرتها المهنية.',
        },
        {
          name: 'حسام الدين محيسن',
          role: 'مدير التسويق الرقمي وإدارة المشاريع · مرشد ندى',
          text: 'المهندسة ندى من افضل المهندسات اللواتي قمت بتدريبهن عندها خبرات ومهارات قوية وملتزمة في عملها وطموحة ومتابعة لكل جديد وهي اضافة لاي مؤسسة ارجو لها التوفيق',
        },
        {
          name: 'Rola Altawil',
          role: 'Software Engineer · عملت مع ندى في فريق UP Clinic',
          text: 'Working with Nada on our graduation project, UP Clinic, was a great experience. She is a very hardworking and dedicated developer who always gives her best in everything she does. What I liked most about working with her was how easy and comfortable our teamwork was. She is supportive, friendly, and always keeps the team motivated, even when we are under pressure. I truly recommend Nada for any job or opportunity she goes for!',
        },
        {
          name: 'Ahmed Hasan',
          role: 'Backend Software Engineer · من نفس الفريق',
          text: 'Nada is one of the strongest backend developers I’ve worked with. I trust her technical judgment, and I’ve seen the care she puts into getting even the smallest details right. If I needed someone to take ownership of a complex backend project, Nada would be my first choice.',
        },
        {
          name: 'حسام الدين محيسن',
          role: 'مدير التسويق الرقمي وإدارة المشاريع · مرشد ندى',
          text: 'المهندسة ندى من المهندسات في البرمجيات الرائعات وطموحة ومتابعة لكل جديد ولديها أعمال رائعة وحلول متقنة أنصح بالتعامل معها وأرجو لها التوفيق',
        },
        {
          name: 'Husam B.',
          role: 'عميل',
          text: 'ندى فهمت العمل كويس وانجزته أسرع مما توقعت وسيكون هناك تعاونات اخرى',
        },
      ],
    },
    contact: {
      status: 'متاحة لمشاريع جديدة',
      title: 'عندك فكرة؟ *خلينا نبنيها سوا.*',
      subtitle: 'احكيلي شو بدك تبني، وبرجعلك بأفكار وخطة مبدئية وخطوات الجاية.',
      primary: 'ابدأ مشروعك',
      secondary: 'شوف أعمالي',
      copyEmail: 'نسخ الإيميل',
      copied: 'تم النسخ',
      chips: ['تواصل مباشر وسريع', 'عن بُعد', 'نقاش أولي بدون التزام'],
    },
  },
  en: {
    docTitle: 'Nada Almoqayad | Software Engineer & Back-End Developer',
    docDescription: 'Nada Almoqayad, software engineer and back-end developer specializing in PHP, Laravel, databases, and APIs.',
    pageTitles: {
      about: 'About Me: Back-End Developer | Nada Almoqayad',
      experience: 'Back-End & Web Development Experience | Nada Almoqayad',
      projects: 'Web & Back-End Projects | Nada Almoqayad',
      contact: 'Contact Me for Projects & Jobs | Nada Almoqayad',
    },
    pageDescriptions: {
      about: 'Meet Nada Almoqayad, software engineer and back-end developer: her story, experience and certificates.',
      experience: 'Nada Almoqayad’s software development experience: roles, tasks, projects and the technologies used.',
      projects: 'Web and back-end projects by Nada Almoqayad, with the details and tech stack of each one.',
      contact: 'Get in touch with Nada Almoqayad about a project or a job opportunity, by email, LinkedIn or GitHub.',
    },
    name: 'Nada Almoqayad',
    role: 'Software Engineer · Web Developer',
    switchTo: 'AR',
    switchLabel: 'Switch to Arabic',
    navLabel: 'Main navigation',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    nav: {
      about: 'About',
      experience: 'Experience',
      projects: 'Projects',
      skills: 'Skills',
      contact: 'Contact',
    },
    hero: {
      badge: 'Software Engineer × Back-End Developer',
      greeting: "Hi, I'm",
      firstName: 'Nada',
      intro: 'I engineer solutions\nthat grow with your ideas',
      taglineSoft: 'Eyes on your idea,',
      taglineStrong: 'hands on the build.',
      sub: 'Web apps, dashboards, and software solutions all in one place.',
      ctaPrimary: 'View my work',
      ctaSecondary: 'Get in touch',
      nowLabel: 'Building right now',
      now: [
        { title: 'Rukn', meta: 'Rental platform · Laravel API' },
        { title: 'My portfolio', meta: 'Bilingual portfolio · React · TypeScript' },
      ],
      cursorHint: 'Move your mouse and see',
      touchHint: 'Touch the screen and see',
    },
    process: {
      label: 'The process',
      title: 'From idea… to a complete *digital experience*.',
      intro:
        'Every project starts with an idea or a problem. My job is turning it into a clear system: organized data, a reliable API, and an interface that talks to it.',
      steps: [
        {
          title: 'The idea',
          text: 'We start from the real need, before any code.',
          tag: 'Requirements',
        },
        {
          title: 'The plan',
          text: 'We define the data, the logic, and the API that connects everything.',
          tag: 'Database · API',
        },
        {
          title: 'The design',
          text: 'We shape the interface and the user experience before building, so it is clear and easy to use.',
          tag: 'Interface · UX',
        },
        {
          title: 'Build & testing',
          text: 'I build and test as I go, then hand over a strong result: working, stable, and documented.',
          tag: 'Laravel · Testing',
        },
      ],
      closing: 'A polished result… built to a high standard… and stable.',
      scrollHint: 'Keep scrolling',
    },
    projects: {
      label: 'Projects',
      title: 'Ideas that became *working systems*.',
      intro: 'Systems and apps I built from scratch, pairing solid programming logic with a thoughtful user experience.',
      roleLabel: 'Role',
      yearLabel: 'Year',
      live: 'Visit',
      code: 'Code',
      scrollHint: 'Keep scrolling to browse the projects',
      detail: {
        open: 'Details',
        back: 'All projects',
        kind: 'Type',
        overview: 'Project overview',
        features: 'Key features',
        architecture: 'Engineering & architecture',
        value: 'Project value',
        shots: 'Screenshots',
        stack: 'Technology stack',
        similar: 'Want something similar?',
        more: 'More projects',
        notFound: 'That project was not found.',
      },
      prev: 'Previous project',
      next: 'Next project',
      all: {
        label: 'All projects',
        title: 'Part of what I’ve *built*, in one place.',
        viewAll: 'See all projects',
        filterLabel: 'Filter by technology',
        filterAll: 'All',
      },
      items: [
        {
          id: 'rukn',
          title: 'Rukn',
          kind: 'Your Space, Your Next Move. · Property Management & Rentals',
          text: 'An integrated digital platform for managing and renting residential and commercial properties, connecting landlords and tenants in a unified workflow from property discovery and rental requests through lease contracts, automated invoicing, and payment tracking across dedicated dashboards.',
          role: 'Backend Developer',
          year: '2026',
          stack: ['Laravel', 'PHP 8.3+', 'MySQL 8+', 'Laravel Passport', 'REST API', 'Pest', 'PHPUnit'],
          highlights: [
            'Advanced Property Search & Flexible Lease Durations',
            'Dedicated Dashboards for Tenants, Landlords & Admins',
            'End-to-End Rental Lifecycle & Automated Invoicing',
            'Financial Analytics & Scheduled Background Tasks',
          ],
        },
        {
          id: 'eyas',
          title: 'EYAS Media Group',
          kind: 'Corporate Website & Management System',
          text: 'An integrated digital platform for a Gaza-based media and digital marketing agency, combining a bilingual corporate showcase, a Filament admin panel for managing services and content, and live online TV and radio streaming.',
          role: 'Full-stack',
          year: '2026',
          stack: ['Laravel', 'Filament', 'PHP', 'MySQL', 'Pest'],
          highlights: [
            'Bilingual corporate showcase for services & partnerships',
            'Admin panel built with Filament for content management',
            'Live online TV and radio broadcasting',
            'Automated test coverage with Pest',
          ],
        },
        {
          id: 'clinicflow',
          title: 'ClinicFlow',
          kind: 'Dental Clinic Management System',
          text: 'A comprehensive digital system designed to streamline dental university clinic operations by connecting administrative workflows with clinical training activities. Provides centralized patient and appointment management, clinical procedure tracking, student evaluations, role-based access, REST APIs, and automated background workflows.',
          role: 'Full-stack',
          year: '',
          stack: ['Laravel', 'PHP', 'MySQL', 'REST API', 'Laravel Fortify', 'JavaScript', 'Bootstrap', 'AJAX'],
          highlights: [
            'Patient Management, Scheduling & Clinical Procedures',
            'Role-Based Access & Student Clinical Evaluations',
            'Excel Import/Export & Clinical Image Management',
            'REST API, Notifications & Background Job Scheduling',
          ],
        },
        {
          id: 'upclinic',
          title: 'UP Clinic',
          kind: 'Smarter Clinical Management, Better Learning · University Graduation Project',
          text: 'An integrated university clinic management platform connecting students, supervising doctors, and administration in one unified system to organize bookings and track clinical cases. Enables students to reserve assigned patients and build a dedicated clinical portfolio documenting cases, evaluations, and grades alongside management tools for students, doctors, and daily clinic operations.',
          role: 'Requirements analysis, UI implementation & testing',
          year: '2025',
          stack: ['React.js', 'Node.js'],
          highlights: [
            'Clinical Appointment Management & Patient Booking',
            'Student Clinical Portfolios & Academic Tracking',
            'Student & Doctor Management',
            'Centralized Clinic Administration',
          ],
        },
        {
          id: 'dawak',
          title: 'Dawak Bi-Idak',
          kind: 'My Medicine · Medicine Search & Pharmacy Platform',
          text: 'A smart platform connecting patients with pharmacies to check medicine availability and stock on an interactive map and reserve directly, paired with an inventory and expiry tracking system for pharmacists.',
          role: 'Backend Developer',
          year: '',
          stack: ['Laravel', 'MySQL', 'REST API'],
          highlights: [
            'Search by brand or active ingredient',
            'Interactive map & nearest-pharmacy distance',
            'Inventory & expiry date alerts',
            'Direct booking & pharmacist confirmation',
          ],
        },
        {
          id: 'bite',
          title: 'Bite',
          kind: 'A Better Taste of Digital Dining · Restaurant & Ordering System',
          text: 'An integrated restaurant management platform unifying dine-in and delivery ordering within a single system. Provides a dedicated waiter interface for rapid table orders and a customer flow to customize meals for delivery with automatic pricing by quantities and add-ons, alongside an owner analytics dashboard tracking sales, revenue, orders, and top-selling dishes.',
          role: 'Full-stack',
          year: '',
          stack: ['Laravel 13', 'PHP 8.3', 'Filament 5', 'Tailwind CSS v4', 'Spatie Translatable', 'Vite 8', 'Alpine.js'],
          highlights: [
            'Interactive Digital Menu & Dynamic Meal Customization',
            'Dedicated Waiter Interface & Online Food Delivery',
            'Sales Analytics & Top-Selling Meals Dashboard',
            'Bilingual Arabic & English Experience',
          ],
        },
        {
          id: 'tasksai',
          title: 'SmartTask',
          kind: 'AI-Powered Project & Task Management',
          text: 'An intelligent project and task management app that brings AI directly into planning—describe your project idea to generate reviewable tasks organized into clear sprints or sequential workflows.',
          role: 'Full-stack',
          year: '',
          stack: ['AI', 'Laravel', 'Blade'],
          highlights: [
            'AI task generation from descriptions',
            'Agile sprint & workflow planning',
            'Standalone, public & project tasks',
            'Deadlines & progress tracking',
          ],
        },
        {
          id: 'inkode',
          title: 'Inkode',
          kind: 'Where Ideas Become Stories · Smart Blogging Platform',
          text: 'A smart publishing and blogging platform combining AI-assisted content creation with social engagement in one experience. Writers create and manage articles and grow an audience through follows and personalized recommendations, while readers explore, react, and discover new stories.',
          role: 'Full-stack',
          year: '',
          stack: ['Laravel 12', 'PHP 8.4', 'Tailwind CSS v4', 'Laravel Fortify', 'Pest 3'],
          highlights: [
            'AI Writing Assistant',
            'Content Management & Personalized Feeds',
            'Nested Comments & Real-Time Notifications',
            'Role-Based Access Control (RBAC)',
          ],
        },
        {
          id: 'abcquest',
          title: 'ABC Quest',
          kind: 'Interactive game for learning letters, words and pronunciation',
          text: 'An interactive web game I built for a client to teach English letters, words and how to pronounce them, designed in a Mario-like style at the client’s request. The player steers a small hero who jumps to catch the right letter of the word shown at the top of the screen, with sound, encouragement and different effects for right and wrong answers at every step. It works on phones, with on-screen controls for jumping and choosing the right letter.',
          role: 'Web Developer',
          year: '',
          stack: ['HTML', 'CSS', 'JavaScript'],
          highlights: [
            'Two modes: learning and a memory challenge',
            'Spoken letters, words and sentences',
            'Phone-friendly: buttons to jump and pick the letter',
            'Points, stars and sound effects for right and wrong',
          ],
        },
        {
          id: 'portfolio',
          title: 'Nada Portfolio · بورتفوليو ندى',
          kind: 'My personal site · a bilingual portfolio',
          text: 'My personal website, which I designed and built myself to introduce me and my work with a clear digital identity. The character on it is me, and her eyes follow the bulb that stands for the idea, backing my line “Eyes on your idea, hands on the build”, while the laptop in front of her carries my logo. The site comes in two languages (Arabic and English), with a like button wired to Firebase, a contact form whose messages reach my email, and a page for every project.',
          role: 'Designer & Developer',
          year: '',
          stack: ['React', 'TypeScript', 'Tailwind', 'Firebase'],
          highlights: [
            'The character is me, and her eyes follow the idea bulb',
            'A logo designed to fit my digital identity',
            'A like button with a public counter on Firebase',
            'A contact form whose messages reach my email',
          ],
        },
      ],
    },
    contactPage: {
      available: "Available for new projects",
      title: "Let's build *something great*.",
      intro: "Tell me about your project, idea or opportunity.",
      emailLabel: "Email",
      nextTitle: "What happens next",
      steps: [
        { title: "You send a message", text: "A few lines about the idea and the timeline are plenty." },
        { title: "I get back to you", text: "With questions and first ideas, and we pick a time to talk." },
        { title: "We plan and start", text: "A clear scope and milestones, then we build." },
      ],
      name: "Name",
      namePlaceholder: "Your name",
      message: "Message",
      messagePlaceholder: "Briefly describe your project and how I can help…",
      send: "Send message",
      sending: "Sending…",
      sent: "Your message reached me. I'll get back to you soon.",
      limited: "Not sent: you sent a message a moment ago, or this exact message was already sent. Wait a minute and try again.",
      error: "Something went wrong sending it. Try again, or email me directly.",
      empty: "Write your name and a message; spaces alone are not enough.",
      note: "The button opens your email app with the message ready; you send it from there.",
      subject: "Message from your site —",
    },
    experiencePage: {
      title: "My *experience*.",
      intro: "In web development since 2021, through training, work and mentoring.",
    },
    footer: {
      toTop: 'Back to top',
      like: 'I like this site',
      unlike: 'Remove my like',
      likeHint: 'If you like the site, support me and tap the like in the corner.',
    },
    about: {
      jobTitle: "Web Developer",
      summary:
        "I engineer software solutions from idea to delivery. As a software engineer, I develop web applications and build complete technical solutions with a range of technologies and tools, from PHP and Laravel to RESTful APIs and system integration.\nI care about the details that make the difference: from software engineering and clean code to database design and performance tuning, and exploring what AI can do.",
      contact: "Get in touch",
      jump: { story: "My story", experience: "Experience", certificates: "Certificates" },
      storyTitle: "My story",
      story: [
        "I am a software engineer and a 2025 graduate of the University of Palestine, with an Excellent grade and a GPA of 90.59%. I believe programming is more than writing code; it is a way to understand problems and turn ideas into practical solutions of real value.",
        "During my studies I built a solid foundation in software engineering and went deeper into system development, databases and the architecture of software solutions. Over time my interest turned to web applications, and specifically to building complete systems with PHP and Laravel.",
        "I did not stop at the back end. I made a point of understanding interfaces and user experience, so I can see a project as one complete product: from designing the database and building the system logic to the interface the user works with.",
        "Through my projects I aim to build software that brings together code quality, organization, performance and ease of use. I care that the systems I develop can be maintained and grown, and that they meet people’s needs in a practical way.",
        "Today I keep developing my skills and taking on new experiences in programming, driven by my love of learning and my wish to build digital products that leave a real mark.",
      ],
      factsTitle: "Quick facts",
      facts: [
        { label: "Location", value: "Gaza, Palestine" },
        { label: "Focus", value: "Back-end with PHP and Laravel" },
        { label: "Degree", value: "Software Engineering · University of Palestine · 2025" },
        { label: "GPA", value: "90.59 · with honors" },
        { label: "Languages", value: "Arabic (native) · English (advanced)" },
        { label: "Now", value: "EYAS Media Group · mentoring at Paper Airplanes" },
      ],
      certificatesTitle: "Studies and *certificates*.",
      certificates: [
        { name: "Project Management using Agile", issuer: "Edraak", year: "2025" },
        { name: "Front-End Web Development", issuer: "Top Tech", year: "07/2021 – 09/2021" },
        { name: "Data Structures and Algorithms", issuer: "Riyada Center for Training & Development", year: "2022" },
        { name: "Java Programming", issuer: "Riyada Center for Training & Development", year: "2022" },
        { name: "AI for Freelancers", issuer: "GoDigital Palestine", year: "" },
        { name: "English Access Microscholarship", issuer: "AMIDEAST", year: "2016 – 2018" },
      ],
    },
    skills: {
      title: 'Tools I *work with*',
      groups: { backend: 'Backend', ai: 'AI & APIs', frontend: 'Frontend', data: 'Data', tools: 'Tools' },
      spokenLabel: 'Languages',
      spoken: ['Arabic · Native', 'English · Advanced'],
    },
    experience: {
      label: 'Experience & education',
      title: 'My *professional and technical* journey.',
      intro: 'The roles I have had, what I built in them, the tools I used, and finally my academic foundation.',
      types: {
        work: 'Work',
        training: 'Training',
        volunteer: 'Volunteer',
        projects: 'Projects',
        education: 'Education',
      },
      now: 'Now',
      showAll: 'View full history',
      items: [
        {
          period: 'Sep 2026 – Dec 2026',
          current: true,
          type: 'volunteer',
          role: 'Volunteer Web Development Mentor',
          org: 'Paper Airplanes · Women in Tech program',
          text: 'Mentoring and technical follow-up for trainees in the Web Development 2 course, guiding them through practical web projects with clean code and best practices.',
          points: [
            "Mentoring and technical follow-up for trainees in the Web Development 2 course",
            "Code reviews with constructive technical feedback",
            "Guiding collaborative work with Git and GitHub",
            "Helping with architecture decisions and design pattern choices",
          ],
          stack: ['Mentoring', 'Web Development', 'Clean Code', 'Code Review'],
        },
        {
          period: 'Sep 2026 – Present',
          current: true,
          type: 'work',
          role: 'Laravel Backend Developer',
          org: 'EYAS Media Group',
          text: 'Developing and managing back-end features and admin panels using Laravel and FilamentPHP, actively contributing to technical and architectural decisions, improving system structure and development workflows, with strong focus on code quality, maintainability, security, and efficient data processing.',
          points: [
            'Developing and managing back-end features and admin panels with Laravel and FilamentPHP',
            'Actively contributing to technical and architectural decisions',
            'Improving system structure and organizing the development workflow',
            'Focusing on code quality, maintainability, security, and efficient data processing',
          ],
          stack: ['Laravel', 'FilamentPHP', 'Architecture', 'Security'],
        },
        {
          period: 'Apr 2026 – Present',
          current: true,
          type: 'training',
          role: 'Backend Developer Trainee · eLancer project',
          org: 'IT Incubator · UCAS-TI',
          text: 'Over 90 hours of intensive training in modern PHP, Laravel and freelancing: a blogging platform with an admin panel and permissions via Fortify, versioned REST APIs (v1) with Sanctum auth, AI features (content generation and semantic search), real-time notifications with Pusher and queues, and deployment basics.',
          points: [
            "Versioned REST APIs (v1) with Sanctum authentication",
            "A blogging platform with an admin panel and Fortify permissions",
            "AI features: content generation and semantic search",
            "Real-time notifications with Pusher and queues",
          ],
          stack: ['Laravel', 'Sanctum', 'Fortify', 'Pusher', 'Queues', 'Docker', 'Nginx', 'GitHub Actions'],
        },
        {
          period: 'Mar 2026 – Apr 2026',
          type: 'training',
          role: 'Freelancing & Entrepreneurship Training',
          org: 'Youth Without Borders (YWB) · Youth Innovation Hub',
          text: 'Took part in a comprehensive training program at the Youth Innovation Hub, focused on developing professional, technical, and entrepreneurial skills. Gained practical exposure to freelancing, digital work opportunities, personal branding, business development, communication, and time management, with an emphasis on improving employability and preparing for independent work.',
          points: [
            'Practical exposure to freelancing and digital work opportunities',
            'Personal branding and business development',
            'Communication and time management skills',
            'Improving employability and preparing for independent work',
          ],
          stack: ['Freelancing', 'Entrepreneurship', 'Personal Branding', 'Business Development', 'Communication', 'Time Management'],
        },
        {
          period: '2025',
          type: 'training',
          role: 'IT Trainee · Computer Department',
          org: 'Al-Rantisi Hospital',
          text: 'Hands-on experience in an institutional IT environment: supporting systems, following up on databases and internal software, and helping with daily technical operations.',
          points: [
            "Systems support",
            "Following up on databases and internal software infrastructure",
            "Contributing to daily technical operations",
          ],
          stack: ['IT Support', 'Databases', 'Systems'],
        },
        {
          period: 'Jul 2023 – Oct 2023',
          type: 'training',
          role: 'Backend Development Trainee',
          org: 'Al-Riyadh Company',
          text: 'Building server-side web applications, and strengthening the basics of databases, application logic, and connecting interfaces.',
          points: [
            "Module prototypes: multi-role authentication, ticket handling and admin panels",
            "Loading data with AJAX without page refreshes",
            "Strengthening database and application logic fundamentals",
          ],
          stack: ['Backend', 'Databases', 'APIs'],
        },
        {
          period: '2021',
          type: 'training',
          role: 'Frontend Development Training',
          org: 'Top Tech',
          text: 'The practical basics of designing and building interactive, responsive interfaces with core web technologies, and how the front end connects to the back end.',
          points: [
            "Designing and building interactive, responsive interfaces",
            "Learning how the front end connects to the back end",
          ],
          stack: ['HTML', 'CSS', 'JavaScript', 'Responsive'],
        },
      ],
    },
    education: {
      label: 'Education',
      title: 'The academic foundation.',
      intro: 'My academic background and certifications.',
      school: 'University of Palestine',
      degree: 'B.Sc. in Software Engineering',
      period: '2020 – 2025',
      place: 'Gaza, Palestine 🇵🇸',
      honors: 'With Honors · Excellent',
      gpaLabel: 'GPA',
      gpa: '90.59',
      projectsLabel: 'Projects',
      projects: [
        {
          name: 'Up-Clinic',
          tag: 'Graduation project · 2025',
          text: 'A platform that replaces paper for dental students in the university clinics: patient records, appointments, and clinical training progress.',
        },
      ],
      seeProject: 'See the project',
    },
    testimonials: {
      label: 'Testimonials',
      title: 'What was it like *working with me*?',
      prev: 'Previous',
      next: 'Next',
      sample: 'Sample',
      items: [
        {
          name: 'Mohammed Fawzi Abu Nahla',
          role: 'Senior Full-Stack Engineer & Technical Lead · MSN-IT',
          text: 'I had the pleasure of mentoring and working closely with Eng. Nada Almoqayad during her training and professional experience at MSN-IT International LTD. Throughout this period, Nada demonstrated exceptional technical proficiency and dedication as a Back-End Developer. She has a strong ability to understand complex system requirements, write clean and maintainable code, and collaborate effectively with her team. Her commitment to continuous learning, attention to detail, and ability to tackle technical challenges with professionalism make her a valuable asset to any engineering team. I highly recommend her for software development opportunities and am confident she will continue to excel in her professional career.',
        },
        {
          name: 'حسام الدين محيسن',
          role: 'Digital Marketing & Project Manager · Nada’s Mentor',
          text: 'المهندسة ندى من افضل المهندسات اللواتي قمت بتدريبهن عندها خبرات ومهارات قوية وملتزمة في عملها وطموحة ومتابعة لكل جديد وهي اضافة لاي مؤسسة ارجو لها التوفيق',
        },
        {
          name: 'Rola Altawil',
          role: 'Software Engineer · UP Clinic Teammate',
          text: 'Working with Nada on our graduation project, UP Clinic, was a great experience. She is a very hardworking and dedicated developer who always gives her best in everything she does. What I liked most about working with her was how easy and comfortable our teamwork was. She is supportive, friendly, and always keeps the team motivated, even when we are under pressure. I truly recommend Nada for any job or opportunity she goes for!',
        },
        {
          name: 'Ahmed Hasan',
          role: 'Backend Software Engineer · Same team',
          text: 'Nada is one of the strongest backend developers I’ve worked with. I trust her technical judgment, and I’ve seen the care she puts into getting even the smallest details right. If I needed someone to take ownership of a complex backend project, Nada would be my first choice.',
        },
        {
          name: 'حسام الدين محيسن',
          role: 'Digital Marketing & Project Manager · Nada’s Mentor',
          text: 'المهندسة ندى من المهندسات في البرمجيات الرائعات وطموحة ومتابعة لكل جديد ولديها أعمال رائعة وحلول متقنة أنصح بالتعامل معها وأرجو لها التوفيق',
        },
        {
          name: 'Husam B.',
          role: 'Client',
          text: 'Nada understood the work well and delivered it faster than I expected. There will be more collaborations to come.',
        },
      ],
    },
    contact: {
      status: 'Available for new projects',
      title: "Got an idea? *Let's build it together.*",
      subtitle: 'Tell me what you want to build, and I will come back with ideas, a rough plan and next steps.',
      primary: 'Start a project',
      secondary: 'See my work',
      copyEmail: 'Copy email',
      copied: 'Copied',
      chips: ['Quick, direct contact', 'Remote', 'No-commitment first chat'],
    },
  },
};

/** Arabic is the default; the pages under /en/ are the English ones */
const readLang = (): Lang => (isEnglishPath(window.location.pathname) ? 'en' : 'ar');

interface LanguageContextValue {
  lang: Lang;
  dir: Dir;
  t: Dictionary;
  toggle: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** `pageTitle` and `pageDescription` describe pages other than home; each must be the same function on every render */
export function LanguageProvider({
  children,
  pageTitle,
  pageDescription,
}: {
  children: ReactNode;
  pageTitle?: (t: Dictionary) => string;
  pageDescription?: (t: Dictionary) => string;
}) {
  const [lang, setLang] = useState<Lang>(readLang);
  const dir: Dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = translations[lang];

  // Keep the document in sync: language, direction, title and description
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;
    document.title = pageTitle ? pageTitle(t) : t.docTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', pageDescription ? pageDescription(t) : t.docDescription);
    // The canonical address follows the language too
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      const url = new URL(canonical.href);
      url.pathname = pathIn(url.pathname, lang);
      canonical.href = url.href;
    }
  }, [lang, dir, t, pageTitle, pageDescription]);

  // Switches in place, and moves the address to the same page in the other language
  const toggle = useCallback(() => {
    const next: Lang = readLang() === 'ar' ? 'en' : 'ar';
    const { pathname, search, hash } = window.location;
    window.history.replaceState(window.history.state, '', pathIn(pathname, next) + search + hash);
    setLang(next);
  }, []);

  const value = useMemo(() => ({ lang, dir, t, toggle }), [lang, dir, t, toggle]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return ctx;
}
