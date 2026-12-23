import type { Lang, ProjectId } from '../i18n';

export interface ProjectFeatureItem {
  title: string;
  text: string;
}

export interface ProjectStackGroup {
  category: string;
  items: string[];
}

export interface ProjectBrandIdentity {
  logo: string;
  /** Hides a tiny bottom-right generation sparkle on solid-black logo tiles without cropping the mark */
  hideCornerMark?: boolean;
  title: Record<Lang, string>;
  formula?: { token: string; meaning: Record<Lang, string> }[];
  text: Record<Lang, string>;
}

export interface ProjectShotItem {
  src: string;
  title: Record<Lang, string>;
  caption?: Record<Lang, string>;
  tab?: string;
  layout?: 'wide' | 'tall' | 'poster';
  aspect?: 'ultra' | 'landscape';
  featured?: boolean;
  scroll?: boolean;
}

/**
 * Extra content for a project's own page, on top of what the project cards already have in
 * i18n.tsx. Everything here is optional: a project with no entry still gets a full page from its
 * card text and highlights.
 *
 *   tagline      short English/bilingual subtitle under the page heading
 *   overview     multi-paragraph project overview, in both languages
 *   brand        optional logo mark and naming origin showcase
 *   features     key features (either plain one-liners or { title, text } items), in both languages
 *   stackGroups  categorized technology stack (e.g. Backend, Frontend, Security, Testing)
 *   value        multi-paragraph section explaining the value the project delivers
 *   shots        curated screenshots/posters shown on the project's own page
 *   architecture engineering and architectural highlights
 */
export interface ProjectDetail {
  tagline?: string;
  /** A result shown as one more fact in the project's facts strip (e.g. the graduation grade) */
  result?: Record<Lang, { label: string; value: string }>;
  overview?: Record<Lang, string[]>;
  brand?: ProjectBrandIdentity;
  features?: Record<Lang, (string | ProjectFeatureItem)[]>;
  stackGroups?: Record<Lang, ProjectStackGroup[]>;
  value?: Record<Lang, string[]>;
  shots?: (string | ProjectShotItem)[];
  architecture?: Record<Lang, ProjectFeatureItem[]>;
}

export const PROJECT_DETAILS: Partial<Record<ProjectId, ProjectDetail>> = {
  rukn: {
    tagline: 'Your Space, Your Next Move.',
    shots: ['/projects/rukn-listings.webp', '/projects/rukn-favorites.webp'],
    overview: {
      ar: [
        'منصة رقمية متكاملة لإدارة وتأجير العقارات السكنية والتجارية، تهدف إلى تبسيط رحلة التأجير وربط المُلّاك بالمستأجرين ضمن منظومة رقمية موحدة، تبدأ من استكشاف العقارات وتنتهي بإدارة عقود الإيجار والفواتير والمدفوعات.',
        'تعالج Rukn تحديات إدارة عمليات التأجير التقليدية، وما يصاحبها من تشتت في بيانات العقارات والطلبات والعقود والالتزامات المالية، من خلال توفير تجربة متكاملة تتيح للمستأجرين البحث عن العقارات ومقارنة خياراتها وإرسال طلبات الاستئجار، بينما تمنح المُلّاك أدوات لإدارة ممتلكاتهم ومتابعة الطلبات والعقود والتحصيلات المالية.',
        'ولا تقتصر المنصة على عرض العقارات وإتمام طلبات التأجير، بل تمتد لتغطي دورة الإيجار كاملة؛ من الموافقة على طلب الاستئجار وإنشاء العقد، إلى إصدار الفواتير وتسجيل المدفوعات ومتابعة المستحقات، ضمن نظام إداري يربط جميع مراحل العملية في مكان واحد.',
      ],
      en: [
        'An integrated digital platform for managing and renting residential and commercial properties, built to simplify the rental journey and connect landlords and tenants in one unified system—from property discovery through lease management, invoicing, and payments.',
        'Rukn addresses the fragmentation of traditional property rentals across scattered records, requests, contracts, and financial obligations by giving tenants clear search, comparison, and application tools while equipping landlords to manage listings, requests, leases, and collections.',
        'Rather than stopping at property listings, the platform covers the entire rental lifecycle: turning approved requests into active leases, generating invoices, recording payments, and tracking balances inside one cohesive backend architecture.',
      ],
    },
    features: {
      ar: [
        {
          title: 'استكشاف العقارات والبحث المتقدم',
          text: 'تصفح العقارات السكنية والمحلات التجارية مع فلاتر متقدمة تشمل المدينة والمنطقة ونوع العقار والسعر والمساحة وعدد الغرف والتأثيث والمرافق، إلى جانب تحديد مدة الإيجار المناسبة.',
        },
        {
          title: 'صفحات عقارية تفصيلية',
          text: 'عرض تفاصيل كل عقار من خلال الصور والمرافق والموقع الجغرافي والأسعار، مع خيارات تسعير مرنة وفق مدد إيجار مختلفة: شهر، 3 أشهر، 6 أشهر، أو 12 شهرًا.',
        },
        {
          title: 'طلبات الاستئجار والمفضلة',
          text: 'تمكين المستأجرين من حفظ العقارات المفضلة وإرسال طلبات الاستئجار ومتابعة حالتها، مع توفير مسار واضح لمراجعة الطلبات واتخاذ القرار بشأنها.',
        },
        {
          title: 'إدارة العقارات للمُلّاك',
          text: 'مساحة إدارية مخصصة للمُلّاك لإضافة العقارات وتعديل بياناتها وصورها وأسعارها ومرافقها، وإرسالها للمراجعة الإدارية، إلى جانب استقبال طلبات الاستئجار والموافقة عليها أو رفضها وإدارة العقود.',
        },
        {
          title: 'إدارة عقود الإيجار',
          text: 'تحويل طلبات الاستئجار الموافق عليها إلى عقود إيجار منظمة، مع إمكانية تفعيل العقود وإنهائها ومتابعة مدتها، والتحقق من عدم تداخل عقود الإيجار على العقار نفسه.',
        },
        {
          title: 'الفواتير وإدارة المدفوعات',
          text: 'إنشاء فواتير التأمين والأقساط الإيجارية تلقائيًا وفق شروط العقد، مع إمكانية إصدار فواتير يدوية وتسجيل المدفوعات ومتابعة المبالغ المستحقة والمتأخرة والمدفوعة جزئيًا أو بالكامل.',
        },
        {
          title: 'التحليلات والتقارير المالية',
          text: 'توفير مؤشرات تساعد المُلّاك على متابعة حالة محفظتهم العقارية، والمبالغ المحصلة والمستحقة، والفواتير المتأخرة، والعقود التي تقترب من موعد انتهائها.',
        },
        {
          title: 'لوحة الإدارة المركزية',
          text: 'إدارة المستخدمين والأدوار، ومراجعة العقارات واعتمادها أو رفضها، والتحكم في البيانات المرجعية مثل المدن والمناطق وأنواع العقارات والمرافق ومدد الإيجار، مع رؤية شاملة لعمليات المنصة.',
        },
        {
          title: 'الإشعارات والتنبيهات الذكية',
          text: 'إشعارات داخل التطبيق وإشعارات Push لمتابعة التحديثات المهمة، مثل الطلبات والمدفوعات ومواعيد استحقاق الفواتير واقتراب انتهاء العقود، مع مهام مجدولة لإرسال التذكيرات ومعالجة الحالات المستحقة.',
        },
      ],
      en: [
        {
          title: 'Property Discovery & Advanced Search',
          text: 'Browse residential apartments and commercial shops with rich filters across city, district, property type, price, area, rooms, furnishing, amenities, and preferred lease duration.',
        },
        {
          title: 'Detailed Property Listings',
          text: 'Showcase every property with photo galleries, amenities, geographic location, and flexible pricing tiers across 1, 3, 6, or 12-month rental durations.',
        },
        {
          title: 'Rental Requests & Favorites',
          text: 'Let tenants bookmark favorite properties, submit rental applications, and track request statuses through a transparent review and approval flow.',
        },
        {
          title: 'Landlord Dashboard',
          text: 'A dedicated management workspace for landlords to publish and edit listings, media, pricing, and amenities, submit properties for approval, review incoming requests, and manage contracts.',
        },
        {
          title: 'Lease Lifecycle Management',
          text: 'Convert approved rental requests into structured lease agreements with activation, termination, duration tracking, and overlap validation per property.',
        },
        {
          title: 'Automated Invoicing & Payments',
          text: 'Automatically generate security deposit and installment invoices from lease terms, support manual invoices, record payments, and track partial, settled, and overdue balances.',
        },
        {
          title: 'Financial Analytics & Reporting',
          text: 'Surface clear portfolio metrics covering collected revenue, outstanding balances, overdue invoices, and contracts approaching expiration.',
        },
        {
          title: 'Centralized Admin Dashboard',
          text: 'Manage users and roles, moderate and approve listings, configure lookup data (cities, districts, property types, amenities, lease durations), and oversee platform activity.',
        },
        {
          title: 'Smart Notifications & Scheduled Reminders',
          text: 'In-app and push notifications for request updates, payments, upcoming invoice due dates, and expiring contracts, backed by scheduled jobs for automated reminders.',
        },
      ],
    },
    architecture: {
      ar: [
        {
          title: 'معمارية متعددة الطبقات',
          text: 'فصل المسؤوليات بين Controllers وServices وRepositories، للحفاظ على تنظيم الكود وقابليته للصيانة والتطوير.',
        },
        {
          title: 'صلاحيات الوصول المبنية على الأدوار',
          text: 'إدارة الصلاحيات وفق أدوار المستخدمين، مع استخدام Policies للتحقق من ملكية البيانات ومنع الوصول غير المصرح به.',
        },
        {
          title: 'أتمتة دورة الإيجار',
          text: 'أتمتة دورة الإيجار، بما يشمل إنشاء العقود والفواتير وتحديث حالات المدفوعات.',
        },
        {
          title: 'سلامة البيانات المالية',
          text: 'التعامل مع المبالغ المالية باستخدام Decimal بدلًا من Float، وحفظ نسخة من الأسعار والشروط المالية عند توقيع العقد حتى لا تتأثر العقود القائمة بتعديلات الأسعار اللاحقة.',
        },
        {
          title: 'المهام الخلفية والمجدولة',
          text: 'تنفيذ الإشعارات وإنشاء ملفات الفواتير ومتابعة الفواتير المتأخرة والعقود المنتهية والطلبات غير المستجيبة عبر المهام الخلفية والمجدولة.',
        },
        {
          title: 'تنظيم إصدارات الواجهة البرمجية',
          text: 'تنظيم نقاط الوصول ضمن /api/v1 لتوفير واجهة برمجية منظمة وقابلة للتطوير والتكامل مع واجهات وتطبيقات مختلفة.',
        },
      ],
      en: [
        {
          title: 'Layered Architecture',
          text: 'Clear separation of concerns across Controllers, Services, and Repositories to keep business logic modular, maintainable, and scalable.',
        },
        {
          title: 'Role-Based Access Control',
          text: 'Role-driven permissions paired with Laravel Policies to verify resource ownership and block unauthorized access.',
        },
        {
          title: 'Automated Rental Lifecycle',
          text: 'Event-driven automation connecting contract creation, invoice generation, and payment status transitions.',
        },
        {
          title: 'Financial Data Integrity',
          text: 'Exact Decimal precision instead of floating-point numbers, plus snapshots of pricing and financial terms at signing so later listing edits never alter active contracts.',
        },
        {
          title: 'Background Jobs & Scheduled Tasks',
          text: 'Queued jobs and scheduled commands handling notifications, invoice file generation, overdue invoice checks, expiring leases, and unanswered requests.',
        },
        {
          title: 'API Versioning',
          text: 'Structured endpoints under /api/v1 providing a clean, versioned contract ready for web dashboards and mobile clients.',
        },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Backend', items: ['Laravel', 'PHP 8.3+'] },
        { category: 'قاعدة البيانات · Database', items: ['MySQL 8+'] },
        { category: 'المصادقة · Authentication', items: ['Laravel Passport'] },
        { category: 'API', items: ['RESTful API', 'JSON'] },
        { category: 'الاختبارات · Testing', items: ['Pest', 'PHPUnit'] },
        { category: 'المعمارية · Architecture', items: ['Controller', 'Service', 'Repository'] },
      ],
      en: [
        { category: 'Backend', items: ['Laravel', 'PHP 8.3+'] },
        { category: 'Database', items: ['MySQL 8+'] },
        { category: 'Authentication', items: ['Laravel Passport'] },
        { category: 'API', items: ['RESTful API', 'JSON'] },
        { category: 'Testing', items: ['Pest', 'PHPUnit'] },
        { category: 'Architecture', items: ['Controller', 'Service', 'Repository'] },
      ],
    },
    value: {
      ar: [
        'تتجاوز Rukn فكرة عرض العقارات وربط المُلّاك بالمستأجرين؛ فهي تعيد تنظيم دورة التأجير العقاري بالكامل ضمن منظومة رقمية مترابطة.',
        'فهي تقلل تعقيد الإجراءات اليدوية، وتمنح المستأجر تجربة أكثر وضوحًا في البحث والتقديم ومتابعة الالتزامات، بينما توفر للمُلّاك أدوات عملية لإدارة ممتلكاتهم وعقودهم وتدفقاتهم المالية.',
        'أما على المستوى الهندسي، فيمثل المشروع تجربة في بناء نظام أعمال يتعامل مع عمليات مترابطة وحساسة، خصوصًا في إدارة العقود والمدفوعات والصلاحيات، مع التركيز على سلامة البيانات، وتنظيم منطق الأعمال، وقابليتها للتوسع.',
      ],
      en: [
        'Rukn goes far beyond property listings and basic landlord-tenant matching by restructuring the entire rental workflow inside one connected digital system.',
        'It eliminates manual coordination overhead, giving tenants clarity when searching, applying, and tracking payments while providing landlords practical control over properties, contracts, and cash flow.',
        'On an engineering level, the project showcases building a business management system around sensitive, interdependent operations—leases, financial ledgers, and permissions—with strict data integrity and extensible architecture.',
      ],
    },
  },
  eyas: {
    tagline: 'Corporate Website & Media Management System.',
    overview: {
      ar: [
        'منصة رقمية متكاملة لشركة EYAS Media Group، وهي شركة إعلام وتسويق رقمي مقرها غزة، تهدف إلى تعزيز حضورها الرقمي وعرض خدماتها وأعمالها الإعلامية من خلال تجربة احترافية ثنائية اللغة.',
        'يتجاوز المشروع فكرة الموقع التعريفي التقليدي، إذ يجمع بين واجهة عامة تعرض هوية الشركة وخدماتها وشراكاتها ومشاريعها، ولوحة تحكم إدارية تتيح إدارة محتوى الموقع وتنظيم بياناته، بالإضافة إلى تجربة بث إعلامي مباشر تشمل البث التلفزيوني والإذاعي عبر الإنترنت.',
      ],
      en: [
        'An integrated digital platform for EYAS Media Group, a media and digital marketing agency based in Gaza, designed to strengthen its digital presence and showcase its services and media productions through a bilingual experience.',
        'Going beyond a traditional corporate site, the platform pairs a public showcase of the company’s identity, services, partnerships, and portfolio with an admin panel for managing content and live online TV and radio broadcasting.',
      ],
    },
    features: {
      ar: [
        {
          title: 'موقع تعريفي احترافي',
          text: 'عرض هوية الشركة وخدماتها وأعمالها وشراكاتها في تجربة منظمة وواضحة.',
        },
        {
          title: 'لوحة تحكم إدارية',
          text: 'إدارة محتوى الموقع وتنظيم بياناته وخدماته باستخدام Filament.',
        },
        {
          title: 'دعم لغتين',
          text: 'تجربة محتوى متكاملة باللغتين العربية والإنجليزية.',
        },
        {
          title: 'البث المباشر',
          text: 'إتاحة متابعة البث التلفزيوني والاستماع إلى البث الإذاعي عبر الإنترنت.',
        },
        {
          title: 'عرض الأعمال والخدمات',
          text: 'تنظيم المحتوى الإعلامي والتسويقي بطريقة تسهّل استكشاف خدمات الشركة.',
        },
        {
          title: 'اختبارات برمجية',
          text: 'استخدام Pest لدعم جودة التطبيق والتحقق من سلوكه.',
        },
      ],
      en: [
        {
          title: 'Corporate Showcase',
          text: 'Present the company’s brand identity, services, productions, and partnerships in a structured public interface.',
        },
        {
          title: 'Admin Panel',
          text: 'Manage site content, structured records, and service offerings through a Filament administration panel.',
        },
        {
          title: 'Bilingual Support',
          text: 'Seamless Arabic and English experience across the public website and managed content.',
        },
        {
          title: 'Live Broadcasting',
          text: 'Integrated online live TV streaming and live radio listening directly within the platform.',
        },
        {
          title: 'Services & Portfolio Showcase',
          text: 'Structured presentation of media and digital marketing services making agency capabilities easy to explore.',
        },
        {
          title: 'Automated Testing',
          text: 'Backed by Pest test coverage to safeguard application behavior and reliability.',
        },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Backend & Admin', items: ['Laravel', 'PHP', 'Filament'] },
        { category: 'قاعدة البيانات · Database', items: ['MySQL'] },
        { category: 'الاختبارات · Testing', items: ['Pest'] },
      ],
      en: [
        { category: 'Backend & Admin', items: ['Laravel', 'PHP', 'Filament'] },
        { category: 'Database', items: ['MySQL'] },
        { category: 'Testing', items: ['Pest'] },
      ],
    },
    shots: [
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-offers-2026-12-18-21_46_07_24a009fd.webp',
        layout: 'tall',
        scroll: true,
        tab: 'eyas/offers',
        title: {
          ar: 'صفحة العروض الحصرية والباقات',
          en: 'Exclusive Offers & Packages',
        },
        caption: {
          ar: 'عرض باقات التسويق والإنتاج الإعلامي وتطوير المواقع مع تفاصيل كل عرض وخطوات الطلب.',
          en: 'Structured showcase of marketing, media production, and web packages with details and a 3-step request flow.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-official-agencies-2026-12-18-21_45_21_46c671b3.webp',
        layout: 'tall',
        scroll: true,
        tab: 'eyas/official-agencies',
        title: {
          ar: 'الوكالات الرسمية والشراكات — VIP EYAS',
          en: 'Official Agencies & Partnerships',
        },
        caption: {
          ar: 'استعراض وكالات المجموعة، شركاء النجاح والاعتمادات الرسمية، أرقام الأثر، ومجالات التعاون.',
          en: 'Overview of specialized group agencies, official strategic partners, impact metrics, and collaboration sectors.',
        },
      },
    ],
    value: {
      ar: [
        'تحتاج الشركات الإعلامية إلى منصة موحدة لا تكتفي بالتعريف بخدماتها، بل تمنحها حضورًا رقميًا مستمرًا وقابلًا للتحديث، وتتيح للجمهور الوصول إلى محتواها الإعلامي ومتابعة البث المباشر بسهولة.',
        'جاء المشروع لتوفير هذه التجربة ضمن منظومة واحدة تجمع بين التعريف بالشركة، وإدارة المحتوى، والوصول إلى خدمات البث، مع تولي تطوير واجهات الموقع والعمل على الجانب الخلفي ولوحة الإدارة وربط مكونات المنصة.',
      ],
      en: [
        'Media companies need a unified digital home that goes beyond static brochures—sustaining an always-current presence while giving audiences effortless access to live media and broadcasts.',
        'EYAS Media Group unifies corporate storytelling, bilingual content administration, and live TV/radio streaming in one platform, spanning front-end presentation, back-end architecture, and the Filament management dashboard.',
      ],
    },
  },
  inkode: {
    tagline: 'Where Ideas Become Stories.',
    overview: {
      ar: [
        'منصة تدوين ونشر إلكترونية متكاملة، صُممت لتمنح الكُتّاب مساحة لإنشاء محتواهم وإدارته ومشاركته، وتوفر للقراء تجربة تفاعلية لا تقتصر على قراءة المقالات فقط.',
        'تعالج Inkode تحدي إدارة المحتوى وتفاعل الجمهور من خلال دمج أدوات الكتابة المدعومة بالذكاء الاصطناعي، وإدارة المقالات، والتواصل الاجتماعي، والتوصيات المخصصة ضمن منصة واحدة.',
        'تجمع المنصة بين الوظائف المتقدمة والتصميم العصري القائم على Glassmorphism، لتقدم تجربة نشر متكاملة تجعل الانتقال من كتابة الفكرة إلى مشاركتها والتفاعل معها أكثر سلاسة.',
      ],
      en: [
        'A complete blogging and publishing platform designed to give writers a dedicated space to create, manage, and share their content, while offering readers an interactive experience that goes well beyond reading articles.',
        'Inkode addresses content management and audience engagement challenges by combining AI-assisted writing tools, article workflows, social interactions, and personalized recommendations in one unified platform.',
        'Combining advanced capabilities with a modern glassmorphic interface, the platform delivers an integrated publishing flow that makes moving from an initial draft to sharing and discussion effortless.',
      ],
    },
    features: {
      ar: [
        {
          title: 'مساعد كتابة بالذكاء الاصطناعي',
          text: 'توليد محتوى المقال مباشرة من العنوان عبر بث فوري من الخادم بتقنية SSE، مع محرر نصوص متكامل، رفع صورة الغلاف، جدولة النشر، الوسوم، ومعاينة تحسين محركات البحث.',
        },
        {
          title: 'إدارة متكاملة للمحتوى',
          text: 'إنشاء المقالات وتعديلها وتصنيفها وإدارتها عبر حالات متعددة: المسودات، والمنشورة، والمؤرشفة، مع دعم الصور والوسوم والتصنيفات.',
        },
        {
          title: 'تجربة اجتماعية ومحتوى مخصص',
          text: 'نظام متابعة الكُتّاب، والإعجاب بالمقالات، وحفظها للقراءة لاحقًا، مع قسم Trending Now الذي يعرض المقالات الأكثر مشاهدة من الكُتّاب الذين يتابعهم المستخدم.',
        },
        {
          title: 'نظام تعليقات متداخل',
          text: 'إتاحة النقاش حول المقالات من خلال التعليقات والردود المتداخلة، بما يعزز التواصل بين الكُتّاب والقراء.',
        },
        {
          title: 'نظام إشعارات',
          text: 'إشعارات داخل التطبيق عند متابعة المستخدمين أو التفاعل مع المقالات، مع إمكانية إدارة حالة الإشعارات وقراءتها.',
        },
        {
          title: 'إدارة الصلاحيات والمستخدمين',
          text: 'لوحة تحكم إدارية لإدارة المستخدمين والأدوار والصلاحيات الدقيقة، بما يوفر تحكمًا منظمًا في وظائف المنصة.',
        },
      ],
      en: [
        {
          title: 'AI Writing Assistant',
          text: 'Stream full article drafts from a title in real time over SSE, paired with a rich editor, cover uploads, publish scheduling, tags, and live SEO preview.',
        },
        {
          title: 'Content Management',
          text: 'Create, edit, categorize, and manage articles across multiple states—drafts, published, and archived—with full support for images, tags, and categories.',
        },
        {
          title: 'Social Engagement & Personalized Feeds',
          text: 'Author following, article likes, and bookmarks for later reading, paired with a Trending Now feed highlighting top articles from followed writers.',
        },
        {
          title: 'Nested Comments',
          text: 'Structured threaded discussions on articles with nested replies, encouraging meaningful dialogue between authors and readers.',
        },
        {
          title: 'Notification System',
          text: 'In-app notifications triggered by new followers and article interactions, with read/unread management.',
        },
        {
          title: 'Role-Based Access Control (RBAC)',
          text: 'An administrative panel for managing users, roles, and granular permissions to maintain structured control across the platform.',
        },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Backend', items: ['Laravel 12', 'PHP 8.4'] },
        { category: 'Frontend', items: ['Tailwind CSS v4', 'Vite'] },
        { category: 'الأمان · Security', items: ['Laravel Fortify', '2FA & Passkeys'] },
        { category: 'الاختبارات · Testing', items: ['Pest 3', 'PHPUnit 11'] },
      ],
      en: [
        { category: 'Backend', items: ['Laravel 12', 'PHP 8.4'] },
        { category: 'Frontend', items: ['Tailwind CSS v4', 'Vite'] },
        { category: 'Security', items: ['Laravel Fortify', '2FA & Passkeys'] },
        { category: 'Testing', items: ['Pest 3', 'PHPUnit 11'] },
      ],
    },
    brand: {
      logo: '/assets/aistudio/Gemini_Generated_Image_8eit5o8eit5o8eit_25ea0d14.webp',
      hideCornerMark: true,
      title: {
        ar: 'قصة الاسم والشعار',
        en: 'Name & Logo Identity',
      },
      formula: [
        {
          token: 'Ink',
          meaning: { ar: 'الحبر والكتابة', en: 'Ink & writing' },
        },
        {
          token: 'ode',
          meaning: { ar: 'إشارة رمزية للذكاء الاصطناعي (Claude)', en: 'Symbolic nod to AI (Claude)' },
        },
        {
          token: 'Inkode',
          meaning: { ar: 'منصة نشر ذكية', en: 'Smart publishing' },
        },
      ],
      text: {
        ar: 'يجمع اسم Inkode بين كلمة Ink (الحبر بالإنجليزية) التي ترمز إلى الكتابة وصناعة المحتوى، ونهاية مستوحاة من اسم Claude كرمزية للذكاء الاصطناعي للإشارة إلى ميزة الكتابة بالذكاء الاصطناعي داخل المنصة. أما الشعار فيدمج بين سنّ قلم الحبر وزاوية الكود البرمجي بأسلوب عصري يعبّر عن التقاء الإبداع الكتابي بالتقنية.',
        en: 'The name Inkode pairs Ink—representing writing and storytelling—with a suffix inspired by Claude as a symbolic nod to AI, highlighting the platform’s AI-powered writing feature. The logo fuses a fountain-pen nib with an angled code chevron to capture the meeting of creative writing and engineering.',
      },
    },
    shots: [
      {
        src: '/assets/aistudio/web/Screenshot_2026-07-16_215645_5af54063.webp',
        title: { ar: 'توليد المقال بالذكاء الاصطناعي عبر SSE', en: 'AI Article Generator (SSE Streaming)' },
        caption: {
          ar: 'بمجرد كتابة العنوان يبثّ الخادم محتوى المقال مباشرة إلى المحرر عبر استجابة SSE، إلى جانب الوسوم، صورة الغلاف، جدولة النشر، ومعاينة ظهور المقال في البحث.',
          en: 'Entering a title streams the generated article straight into the editor via Server-Sent Events (SSE), alongside tags, cover image upload, scheduling, and SEO preview.',
        },
        tab: 'inkode/posts/create',
        layout: 'wide',
        aspect: 'landscape',
        featured: true,
      },
      {
        src: '/assets/aistudio/web/Screenshot_2026-07-21_171911_a84b9c4b.webp',
        title: { ar: 'صفحة قراءة المقال', en: 'Article Reading View' },
        caption: {
          ar: 'تصميم نظيف للقراءة مع شريط تفاعل جانبي (إعجاب، تعليقات، حفظ، مشاركة) وبطاقة الكاتب ووقت القراءة.',
          en: 'Distraction-free article layout with a sticky reaction rail, read time, author follow card, and related stories.',
        },
        tab: 'inkode/posts/ajax-guide',
        layout: 'wide',
      },
      {
        src: '/assets/aistudio/web/Screenshot_2026-07-21_171716_3663722d.webp',
        title: { ar: 'صفحة الاستكشاف بالوضع الفاتح', en: 'Explore Feed (Light Mode)' },
        caption: {
          ar: 'استعراض المقالات والوسوم الشائعة مع قائمة الأكثر قراءة ضمن واجهة نهارية هادئة.',
          en: 'Clean light-mode discovery layout featuring trending articles ranking and popular topic tags.',
        },
        tab: 'inkode/explore',
        layout: 'wide',
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-u-test-2026-07-16-22_02_35_759528a4.webp',
        title: { ar: 'الملف الشخصي للكاتب', en: 'Author Profile & Published Work' },
        caption: {
          ar: 'إحصائيات المتابعين والمشاهدات والمقالات المنشورة مع شبكة استعراض أعمال الكاتب.',
          en: 'Writer showcase combining follower, view, and post stats with a responsive grid of published articles.',
        },
        tab: 'inkode/u/nada',
        layout: 'tall',
        scroll: true,
      },
      {
        src: '/assets/aistudio/Gemini_Generated_Image_ws655mws655mws65_8b4ed378.webp',
        title: { ar: 'مقارنة الوضعين الفاتح والداكن', en: 'Light & Dark Experience' },
        caption: {
          ar: 'نظرة بصرية شاملة تجمع بين تجربة القراءة النهارية والوضع الداكن وأدوات الذكاء الاصطناعي.',
          en: 'Visual overview contrasting Inkode’s light and dark themes alongside its AI-assisted writing identity.',
        },
        layout: 'poster',
      },
    ],
    value: {
      ar: [
        'أهمية Inkode أنها لا تتعامل مع التدوين باعتباره مجرد نشر مقالات، بل تقدم منظومة متكاملة تربط بين الكاتب والقارئ.',
        'فبدل الاعتماد على أدوات منفصلة لإنشاء المحتوى وإدارته وبناء الجمهور والتفاعل معه، تجمع المنصة هذه الوظائف في مكان واحد، وتضيف الذكاء الاصطناعي كوسيلة مساعدة في رحلة صناعة المحتوى.',
        'ومن الناحية التقنية، يعكس المشروع القدرة على بناء تطبيق متكامل يجمع بين إدارة البيانات، وأنظمة التفاعل، والصلاحيات، والأمان، وتكامل خدمات الذكاء الاصطناعي.',
      ],
      en: [
        'Inkode stands out by treating blogging not merely as publishing posts, but as a complete ecosystem connecting writers and readers.',
        'Instead of relying on disconnected tools for writing, content workflows, audience growth, and engagement, the platform unifies everything in one place and embeds AI directly into the creative process.',
        'Technically, the project demonstrates the ability to engineer a full-featured application spanning data modeling, real-time interactions, fine-grained access control, modern security, and AI integration.',
      ],
    },
  },
  abcquest: {
    tagline: 'Learn the letters. Hear them. Play with them.',
    overview: {
      ar: [
        'لعبة ويب تفاعلية بنيتها لعميل لمساعدة المتعلّمين على إتقان حروف اللغة الإنجليزية وكلماتها ونطقها، من خلال اللعب بدل الحفظ الجاف، وبأسلوب شبيه بلعبة ماريو حسب طلب العميل.',
        'يتحكم اللاعب ببطل صغير يتحرك ويقفز ليصطدم بمكعب الحرف الصحيح من الكلمة المعروضة أعلى الشاشة، وكل خطوة مدعومة بالصوت والتحفيز، مع مؤثرات مختلفة للإجابة الصحيحة والخاطئة.',
        'تدعم اللعبة الجوال بأزرار تحكم على الشاشة للحركة والقفز واختيار الحرف الصحيح، فتشتغل بالسهولة نفسها على الكمبيوتر والهاتف.',
      ],
      en: [
        'An interactive web game I built for a client to help learners master English letters, words and pronunciation by playing instead of memorizing, in a Mario-like style at the client’s request.',
        'The player moves and jumps a small hero to hit the block with the right letter of the word shown at the top of the screen. Every step is backed by sound and encouragement, with different effects for right and wrong answers.',
        'The game works on phones, with on-screen buttons for moving, jumping and choosing the right letter, so it plays as easily on a phone as on a computer.',
      ],
    },
    features: {
      ar: [
        { title: 'وضعان للّعب', text: 'وضع التعلّم لاكتشاف الحروف والكلمات، وتحدّي الذاكرة لاختبار ما تعلّمه اللاعب.' },
        { title: 'نطق صوتي', text: 'زر لسماع الحرف، وآخر لسماع الكلمة والجملة، مع النطق بالعربية بجانب كل حرف.' },
        { title: 'دليل الحروف A–Z', text: 'شبكة بكل الحروف تعرض ما أتقنه اللاعب منها (مثلاً 14 من 26)، وبالضغط على أي حرف يفتح مختبره.' },
        { title: 'مختبر الحرف', text: 'كل حرف له كلمة مثال بجملتها وترجمتها، وكلمات إضافية، وملاحظة عن نطقه مثل الحروف الصامتة.' },
        { title: 'تدرّب على الرسم', text: 'لوحة لرسم الحرف فوق خط إرشادي، بالشكل الكبير أو الصغير، مع زر لمسح اللوحة.' },
        { title: 'تحفيز ومؤثرات', text: 'أرواح ونجوم ومضاعِف نقاط وأفضل نتيجة، مع أصوات مختلفة للإجابة الصحيحة والخاطئة.' },
        { title: 'يعمل على الجوال', text: 'أزرار على الشاشة للتحرك والقفز واختيار الحرف الصحيح.' },
      ],
      en: [
        { title: 'Two game modes', text: 'A learning mode to discover letters and words, and a memory challenge to test what the player learned.' },
        { title: 'Spoken pronunciation', text: 'One button plays the letter, another plays the word and the sentence, with the Arabic pronunciation shown beside each letter.' },
        { title: 'A–Z letter guide', text: 'A grid of every letter showing which ones the player has mastered (for example 14 of 26); tapping a letter opens its lab.' },
        { title: 'Letter lab', text: 'Each letter has an example word with its sentence and translation, extra words, and a note on how it sounds, such as silent letters.' },
        { title: 'Drawing practice', text: 'A board to trace the letter over a guide line, in capital or small form, with a button to clear it.' },
        { title: 'Motivation and effects', text: 'Lives, stars, a score multiplier and a best score, with different sounds for right and wrong answers.' },
        { title: 'Works on phones', text: 'On-screen buttons to move, jump and pick the right letter.' },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Languages', items: ['TypeScript', 'JavaScript', 'HTML5 (Canvas)', 'CSS'] },
        { category: 'Frontend', items: ['React', 'Tailwind CSS', 'Framer Motion', 'Vite'] },
        { category: 'Browser APIs', items: ['Web Audio API', 'Web Speech API'] },
      ],
      en: [
        { category: 'Languages', items: ['TypeScript', 'JavaScript', 'HTML5 (Canvas)', 'CSS'] },
        { category: 'Frontend', items: ['React', 'Tailwind CSS', 'Framer Motion', 'Vite'] },
        { category: 'Browser APIs', items: ['Web Audio API', 'Web Speech API'] },
      ],
    },
    shots: [
      {
        src: '/projects/abc-quest-main.webp',
        title: { ar: 'اللعب', en: 'Gameplay' },
        caption: {
          ar: 'الكلمة أعلى الشاشة بمعناها، والبطل يقفز لالتقاط الحرف الصحيح، مع رسالة فورية للإجابة الصحيحة وأزرار التحكم على الشاشة.',
          en: 'The word sits at the top with its meaning, and the hero jumps to catch the right letter, with instant feedback on a right answer and on-screen controls.',
        },
        tab: 'abc-quest/play',
        layout: 'wide',
        aspect: 'landscape',
        featured: true,
      },
      {
        src: '/projects/abc-quest-start.webp',
        title: { ar: 'شاشة البداية', en: 'Start screen' },
        caption: {
          ar: 'اختيار وضع التعلّم أو تحدّي الذاكرة، مع أفضل نتيجة وعدد الحروف المتقنة.',
          en: 'Pick learning mode or the memory challenge, with the best score and the number of mastered letters.',
        },
        tab: 'abc-quest/island',
        layout: 'wide',
        aspect: 'landscape',
      },
      {
        src: '/projects/abc-quest-guide.webp',
        title: { ar: 'دليل الحروف', en: 'Letter guide' },
        caption: {
          ar: 'كل حروف A–Z بكلمة لكل حرف، وعلامة على ما أتقنه اللاعب.',
          en: 'Every A–Z letter with a word for each, and a mark on the ones the player has mastered.',
        },
        tab: 'abc-quest/guide',
        layout: 'wide',
        aspect: 'landscape',
      },
      {
        src: '/projects/abc-quest-letter.webp',
        title: { ar: 'مختبر الحرف', en: 'Letter lab' },
        caption: {
          ar: 'نطق الحرف، كلمة مثال بجملتها وترجمتها، كلمات إضافية، ولوحة للتدرّب على الرسم.',
          en: 'The letter’s pronunciation, an example word with its sentence and translation, extra words, and a drawing board.',
        },
        tab: 'abc-quest/letter',
        layout: 'wide',
        aspect: 'landscape',
      },
    ],
  },
  portfolio: {
    tagline: 'Eyes on your idea, hands on the build.',
    overview: {
      ar: [
        'موقعي الشخصي الذي صمّمته وبنيته بنفسي من الصفر، ليكون واجهتي أمام العملاء وأصحاب العمل: يعرّف بي وبخبراتي وأعمالي، ويفتح باب التواصل بسهولة، بهوية رقمية واضحة تشبهني.',
        'فكرة الموقع كلها تدور حول شعاري «عيني على فكرتك، وبإيدي أحوّلها لواقع». الشخصية في الصفحة الرئيسية هي شخصيتي أنا، وعيناها تتبعان المصباح الذي يرمز للفكرة، أما اللابتوب الذي أمامها فهو يدي التي تنفّذ، ويحمل شعاري.',
        'الموقع بلغتين (عربي وإنجليزي) يتبدّل اتجاهه بين RTL وLTR، وفيه زر إعجاب بعدّاد عام مربوط بـ Firebase، ونموذج تواصل تصل رسائله إلى بريدي مباشرة، وصفحة خاصة لكل مشروع من مشاريعي.',
      ],
      en: [
        'My personal website, designed and built entirely by me from scratch to be my front door for clients and employers: it introduces me, my experience and my work, and makes getting in touch easy, with a clear digital identity that looks like me.',
        'The whole idea of the site circles around my line “Eyes on your idea, hands on the build”. The character on the home page is me, and her eyes follow the bulb that stands for the idea, while the laptop in front of her is the hands that carry it out, and it carries my logo.',
        'The site comes in Arabic and English and flips its direction between RTL and LTR. It has a like button with a public counter on Firebase, a contact form whose messages reach my inbox directly, and a dedicated page for each of my projects.',
      ],
    },
    brand: {
      logo: '/favicon.svg',
      title: { ar: 'الشعار والهوية الرقمية', en: 'Logo & Digital Identity' },
      formula: [
        { token: 'N', meaning: { ar: 'اسمي: ندى', en: 'My name, Nada' } },
        { token: 'Flow', meaning: { ar: 'خطوط تنساب من الفكرة إلى التنفيذ', en: 'Traces flowing from idea to build' } },
        { token: 'Logo', meaning: { ar: 'هوية رقمية تشبهني', en: 'A digital identity that fits me' } },
      ],
      text: {
        ar: 'شعار مصمَّم ليناسب هويتي الرقمية: حرف N لاسمي بخطوط انسيابية تشبه مسارات الدوائر الإلكترونية، تنساب من الفكرة إلى التنفيذ وتنتهي بعُقد صغيرة. ألوانه الأزرق الملكي والكحلي مع لمسة رملية دافئة، وهي نفسها ألوان الموقع كله. يظهر الشعار في الشريط العلوي وشاشة التحميل وعلى لابتوب الشخصية.',
        en: 'A logo designed to fit my digital identity: an N for my name, drawn with flowing lines that echo circuit traces, running from the idea to the build and ending in small nodes. Its royal blue and navy with a warm sand touch are the colors of the whole site. The logo appears in the header, on the loading screen and on the character’s laptop.',
      },
    },
    features: {
      ar: [
        { title: 'الشخصية هي أنا', text: 'شخصية بملامحي ترحّب بالزائر في الصفحة الرئيسية، وتتفاعل مع حركته بدل أن تكون صورة جامدة.' },
        { title: 'العيون تتبع المصباح', text: 'المصباح هو المؤشر ويرمز للفكرة، وعينا الشخصية تلحقانه أينما تحرّك، لتدعم شعار «عيني على فكرتك».' },
        { title: 'اللابتوب هو يدي', text: 'اللابتوب أمامها يحمل شعاري، ويمثّل الجزء الثاني من الشعار: «وبإيدي أحوّلها لواقع».' },
        { title: 'إضاءة المصباح', text: 'المصباح ينير وجه الشخصية وما حولها بإضاءة ناعمة مرسومة على Canvas، وعلى الجوال يتحرك المصباح وحده حولها ويتبع إصبع الزائر.' },
        { title: 'شعار وهوية رقمية', text: 'شعار N بخطوط انسيابية وألوان موحّدة تمتد من الشريط العلوي إلى شاشة التحميل والخلفيات والأزرار.' },
        { title: 'شاشة تحميل بقصة', text: 'لوحة دوائر إلكترونية تتحرك فيها الإشارات من وإلى شعاري، وفي نهايتها يهبط المصباح على العنوان وينيره.' },
        { title: 'ثنائي اللغة', text: 'زر واحد يبدّل بين العربية والإنجليزية في كل نص بالموقع، مع قلب اتجاه الصفحة بين RTL وLTR.' },
        { title: 'زر إعجاب بـ Firebase', text: 'عدّاد عام للإعجابات على Firestore، يتذكّر إعجاب كل زائر ويقبل التراجع عنه، وقواعد الحماية تسمح بزيادة أو إنقاص واحد فقط في كل مرة.' },
        { title: 'نموذج تواصل يوصل للإيميل', text: 'تصل الرسائل إلى بريدي عبر Google Apps Script بدون خادم أو خدمة خارجية، مع حماية من البريد المزعج وحقن الترويسات والطلبات الكبيرة.' },
        { title: 'صفحة أعمالي', text: 'مشاريعي مع فلترة حسب التقنية، وعلى الكمبيوتر يعرضها لابتوب تتحرك لقطاته تلقائياً، وعلى الجوال تنتقل بالسحب، ولكل مشروع صفحته الخاصة.' },
        { title: 'خبراتي وشهاداتي', text: 'خط زمني متحرك لخبراتي ودراستي، وشهادة التخرج، وصفحة «عني» بقصتي ومهاراتي.' },
        { title: 'المهارات والأدوات', text: 'مهاراتي مجمّعة في مجموعات (Backend، الواجهة، البيانات، الأدوات)، بخلفية من أيقونات التقنيات التي أعمل بها.' },
        { title: 'يعمل على كل الشاشات', text: 'تصميم متجاوب للكمبيوتر والتابلت والجوال، مع تقليل الحركة لمن يفضّل ذلك، وتسميات واضحة لقارئات الشاشة.' },
        { title: 'سريع وجاهز للبحث', text: 'صور مضغوطة، وFirebase يُحمَّل عند الحاجة فقط، وخريطة موقع وصورة معاينة عند مشاركة الرابط.' },
      ],
      en: [
        { title: 'The character is me', text: 'A character with my features welcomes visitors on the home page and reacts to their movement instead of being a still picture.' },
        { title: 'Eyes follow the bulb', text: 'The bulb is the cursor and stands for the idea. The character’s eyes follow it wherever it goes, backing the line “Eyes on your idea”.' },
        { title: 'The laptop is my hands', text: 'The laptop in front of her carries my logo and stands for the second half of the line: “hands on the build”.' },
        { title: 'Bulb lighting', text: 'The bulb lights the character’s face and surroundings with a soft glow drawn on a Canvas. On phones it drifts around her by itself and follows a finger.' },
        { title: 'Logo and digital identity', text: 'An N logo with flowing lines and one set of colors that runs from the header to the loader, backgrounds and buttons.' },
        { title: 'A loader with a story', text: 'A circuit board where signals travel to and from my logo, and at the end the bulb lands on the headline and lights it.' },
        { title: 'Bilingual', text: 'One button switches every text on the site between Arabic and English, flipping the page direction between RTL and LTR.' },
        { title: 'Like button on Firebase', text: 'A public like counter on Firestore that remembers each visitor’s like and lets them take it back, with security rules that allow only one up or down at a time.' },
        { title: 'Contact form to email', text: 'Messages reach my inbox through Google Apps Script, with no server or third-party service, and protection against spam, header injection and oversized requests.' },
        { title: 'Projects page', text: 'My projects with filters by technology: a laptop with auto-scrolling screenshots on desktop, swipe on phones, and a page for every project.' },
        { title: 'Experience and certificates', text: 'An animated timeline of my experience and studies, the graduation certificate, and an About page with my story and skills.' },
        { title: 'Skills and tools', text: 'My skills grouped by area (Backend, frontend, data, tools) over a backdrop of the technology icons I work with.' },
        { title: 'Works on every screen', text: 'A responsive layout for desktop, tablet and phone, reduced motion for those who prefer it, and clear labels for screen readers.' },
        { title: 'Fast and search-ready', text: 'Compressed images, Firebase loaded only when needed, and a sitemap and share preview image for the link.' },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'الواجهة', items: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Motion', 'Canvas'] },
        { category: 'البيانات والخدمات', items: ['Firebase Firestore', 'Google Apps Script'] },
        { category: 'البناء والنشر', items: ['Vite', 'موقع ثابت متعدد الصفحات', 'Sitemap وصورة معاينة'] },
      ],
      en: [
        { category: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Motion', 'Canvas'] },
        { category: 'Data and services', items: ['Firebase Firestore', 'Google Apps Script'] },
        { category: 'Build and hosting', items: ['Vite', 'Multi-page static site', 'Sitemap and share image'] },
      ],
    },
    shots: [
      {
        src: '/projects/portfolio-home.webp',
        title: { ar: 'الصفحة الرئيسية', en: 'Home page' },
        caption: {
          ar: 'الشخصية هي أنا، وعيناها تتبعان المصباح، واللابتوب يحمل شعاري، تحت عنوان «عيني على فكرتك، وبإيدي أحوّلها لواقع».',
          en: 'The character is me, her eyes follow the bulb, and the laptop carries my logo, under the line “Eyes on your idea, hands on the build”.',
        },
        tab: 'nada/home',
        layout: 'wide',
        aspect: 'landscape',
        featured: true,
      },
      {
        src: '/projects/portfolio-loader.webp',
        title: { ar: 'شاشة التحميل', en: 'Loading screen' },
        caption: {
          ar: 'لوحة دوائر تتحرك فيها الإشارات من وإلى شعاري، ثم يهبط المصباح وينير العنوان.',
          en: 'A circuit board with signals moving to and from my logo, then the bulb lands and lights the headline.',
        },
        tab: 'nada/loader',
        layout: 'wide',
        aspect: 'landscape',
      },
      {
        src: '/projects/portfolio-projects.webp',
        title: { ar: 'صفحة أعمالي', en: 'Projects page' },
        caption: {
          ar: 'كل مشاريعي في مكان واحد مع فلترة حسب التقنية.',
          en: 'All my projects in one place, filterable by technology.',
        },
        tab: 'nada/projects',
        layout: 'wide',
        aspect: 'landscape',
      },
      {
        src: '/projects/portfolio-about.webp',
        title: { ar: 'صفحة عني', en: 'About page' },
        caption: {
          ar: 'نبذة عني وصورتي، وزر لتواصل معي وحسابي على GitHub.',
          en: 'A short intro and my photo, with buttons to contact me and to my GitHub.',
        },
        tab: 'nada/about',
        layout: 'wide',
        aspect: 'landscape',
      },
      {
        src: '/projects/portfolio-contact.webp',
        title: { ar: 'صفحة التواصل', en: 'Contact page' },
        caption: {
          ar: 'نموذج تصل رسائله إلى بريدي، مع طرق التواصل الأخرى وخطوات ما بعد الرسالة.',
          en: 'A form whose messages reach my inbox, with the other ways to reach me and what happens next.',
        },
        tab: 'nada/contact',
        layout: 'wide',
        aspect: 'landscape',
      },
    ],
    architecture: {
      ar: [
        { title: 'Firebase عند الحاجة فقط', text: 'مكتبة Firestore الخفيفة تُحمَّل في ملف منفصل بعد ظهور الصفحة، فلا تُبطئ التحميل الأول، ويختفي الزر تلقائياً إن لم تُضبط المفاتيح.' },
        { title: 'قواعد حماية للإعجابات', text: 'قواعد Firestore تسمح بالقراءة للجميع، وبتعديل العدّاد بزيادة أو إنقاص واحد فقط ودون أن ينزل عن الصفر، وتمنع الحذف.' },
        { title: 'إيميل بلا خادم', text: 'نص Google Apps Script يستقبل النموذج ويرسله بالإيميل، والمستلم ثابت داخل النص ولا يمكن تغييره من الطلب.' },
        { title: 'موقع ثابت متعدد الصفحات', text: 'صفحات الرئيسية والأعمال والخبرات والتواصل وكل مشروع تُبنى ملفات جاهزة، مع خريطة موقع وصورة معاينة للمشاركة.' },
      ],
      en: [
        { title: 'Firebase only when needed', text: 'The light Firestore library loads in a separate file after the page shows, so it does not slow the first load, and the button hides itself when the keys are not set.' },
        { title: 'Security rules for likes', text: 'Firestore rules let anyone read, allow the counter to change by only one up or down and never below zero, and block deletion.' },
        { title: 'Email without a server', text: 'A Google Apps Script receives the form and emails it. The recipient is fixed inside the script and a request cannot change it.' },
        { title: 'A multi-page static site', text: 'The home, projects, experience, contact and every project page build to ready files, with a sitemap and a share preview image.' },
      ],
    },
  },
  bite: {
    tagline: 'A Better Taste of Digital Dining.',
    overview: {
      ar: [
        'منصة رقمية متكاملة لإدارة عمليات المطاعم وتطوير تجربة الطلب، تجمع بين واجهات مخصصة للعملاء والموظفين ضمن نظام موحّد يربط تجربة الطلب داخل المطعم وخارجه.',
        'تعالج Bite تحديات استقبال الطلبات وإدارتها عبر قنوات مختلفة، من خلال توفير تجربة رقمية سلسة تتيح للعملاء استكشاف قائمة الطعام وتخصيص وجباتهم وطلبها للتوصيل، بالتوازي مع واجهة مخصصة للجرسون تُمكّنه من تسجيل طلبات الزبائن داخل المطعم بسرعة وسهولة.',
        'ولا تتوقف المنصة عند تنظيم الطلبات، بل تمتد لتمنح أصحاب المطاعم رؤية أوضح لأداء أعمالهم من خلال لوحة تحكم إدارية توفر إحصائيات المبيعات والطلبات والإيرادات، وتكشف عن الوجبات الأكثر طلبًا، لتتحول Bite من مجرد نظام لاستقبال الطلبات إلى أداة رقمية تدعم الإدارة واتخاذ القرارات.',
      ],
      en: [
        'An integrated digital platform for managing restaurant operations and elevating the ordering experience, uniting customer and staff interfaces inside a single system that connects dine-in and delivery workflows.',
        'Bite addresses the challenge of handling orders across separate channels by offering a seamless digital flow where customers browse the menu, customize meals, and place delivery orders—alongside a dedicated waiter interface to capture dine-in orders quickly and effortlessly.',
        'Beyond order coordination, Bite gives restaurant owners clearer visibility into business performance through an analytics dashboard tracking sales, orders, revenue, and top-selling dishes—turning the platform into a practical decision-making tool.',
      ],
    },
    features: {
      ar: [
        {
          title: 'قائمة طعام رقمية تفاعلية',
          text: 'استعراض الأطباق ضمن تصنيفات منظمة مع الصور والتفاصيل والأسعار، لتوفير تجربة اكتشاف سهلة وجذابة.',
        },
        {
          title: 'تخصيص الوجبات وحساب الأسعار',
          text: 'اختيار الكميات والإضافات المتاحة لكل وجبة، مع احتساب السعر الإجمالي تلقائيًا وفق اختيارات العميل، مما يمنحه تحكمًا كاملًا في تفاصيل طلبه.',
        },
        {
          title: 'واجهة مخصصة للجرسون',
          text: 'واجهة عملية مصممة لموظفي المطعم تتيح للجرسون استعراض القائمة وتسجيل طلبات الزبائن داخل المطعم بسهولة وسرعة، دون الحاجة إلى المرور بإجراءات الطلب المخصصة للعملاء الخارجيين.',
        },
        {
          title: 'واجهة الطلب الخارجي والتوصيل',
          text: 'تجربة مستقلة للعملاء خارج المطعم، تتيح استعراض الأطباق وتخصيص الوجبات وإرسال طلبات التوصيل من خلال خطوات واضحة وسلسة.',
        },
        {
          title: 'تحليلات وتقارير الأداء',
          text: 'لوحة إحصائية تعرض بيانات المبيعات والطلبات والإيرادات، مع تحديد الوجبات الأكثر طلبًا، لمساعدة أصحاب المطاعم على فهم أداء أعمالهم واتخاذ قرارات مبنية على البيانات.',
        },
        {
          title: 'إدارة المطعم المركزية',
          text: 'إدارة الأطباق والتصنيفات والإضافات والطلبات من خلال بيئة إدارية موحدة، بما يساعد على تنظيم العمليات اليومية والتحكم في محتوى القائمة.',
        },
        {
          title: 'دعم اللغتين العربية والإنجليزية',
          text: 'تجربة متعددة اللغات تتيح للمستخدمين التنقل بين العربية والإنجليزية، مع دعم إدارة المحتوى المترجم.',
        },
      ],
      en: [
        {
          title: 'Interactive Digital Menu',
          text: 'Browse dishes organized into clean categories with photos, descriptions, and pricing for an intuitive discovery experience.',
        },
        {
          title: 'Dynamic Meal Customization',
          text: 'Choose portions and available add-ons per meal with automatic total price calculation tailored to every customer selection.',
        },
        {
          title: 'Waiter Ordering Interface',
          text: 'A streamlined staff interface enabling waiters to browse the menu and log dine-in table orders rapidly without delivery-checkout friction.',
        },
        {
          title: 'Customer Delivery Interface',
          text: 'A dedicated flow for off-premise customers to explore dishes, customize meals, and submit delivery orders in clear, effortless steps.',
        },
        {
          title: 'Sales & Analytics Dashboard',
          text: 'Statistical overview tracking sales, order volume, revenue, and top-selling meals so owners can make data-informed decisions.',
        },
        {
          title: 'Centralized Restaurant Administration',
          text: 'Unified management of dishes, categories, add-ons, and incoming orders to keep daily operations structured and menu updates effortless.',
        },
        {
          title: 'Bilingual Arabic & English Experience',
          text: 'Full multilingual support allowing visitors and admins to switch seamlessly between Arabic and English with translatable content.',
        },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Backend', items: ['Laravel 13', 'PHP 8.3+'] },
        { category: 'لوحة الإدارة · Admin Panel', items: ['Filament 5'] },
        { category: 'Frontend', items: ['Tailwind CSS v4', 'Vite 8', 'Alpine.js'] },
        { category: 'التعريب · Localization', items: ['Spatie Translatable', 'Filament Language Switch'] },
      ],
      en: [
        { category: 'Backend', items: ['Laravel 13', 'PHP 8.3+'] },
        { category: 'Admin Panel', items: ['Filament 5'] },
        { category: 'Frontend', items: ['Tailwind CSS v4', 'Vite 8', 'Alpine.js'] },
        { category: 'Localization', items: ['Spatie Translatable', 'Filament Language Switch'] },
      ],
    },
    shots: [
      {
        src: '/assets/aistudio/web/Screenshot_2026-09-11_163924_c1ca2dc4.webp',
        layout: 'wide',
        tab: 'bite/menu/customize',
        title: {
          ar: 'تخصيص الوجبة والإضافات',
          en: 'Meal Customization & Add-ons',
        },
        caption: {
          ar: 'نافذة اختيار الإضافات المتاحة مع تحديث السعر الإجمالي والكمية ديناميكيًا قبل الإضافة إلى السلة.',
          en: 'Interactive customization modal letting customers pick add-ons and quantities with real-time total calculation.',
        },
      },
      {
        src: '/assets/aistudio/web/Screenshot_2026-09-11_163939_55e9f551.webp',
        layout: 'wide',
        tab: 'bite/cart',
        title: {
          ar: 'سلة الطلب وإتمام الشراء',
          en: 'Cart Drawer & Checkout',
        },
        caption: {
          ar: 'إدارة عناصر السلة والكميات، تطبيق كود الخصم، وعرض المجموع الفرعي والتوصيل والإجمالي النهائي.',
          en: 'Slide-over cart with quantity controls, promo code support, subtotal, delivery fee, and final total.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-admin-orders-2026-09-11-16_40_44_443ee191.webp',
        layout: 'wide',
        aspect: 'landscape',
        tab: 'bite/admin/orders',
        title: {
          ar: 'إدارة الطلبات — لوحة التحكم',
          en: 'Orders Management (Filament)',
        },
        caption: {
          ar: 'متابعة جميع الطلبات (توصيل، سفري، داخل المطعم) مع رقم الطاولة، الإجمالي، وحالة كل طلب.',
          en: 'Unified order table tracking delivery, takeaway, and dine-in orders with table numbers, totals, and statuses.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-admin-menu-items-11-edit-2026-09-11-16_40_04_f3269c3c.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'bite/admin/menu-items/edit',
        title: {
          ar: 'تعديل الوجبات وربط الإضافات',
          en: 'Edit Menu Item & Add-on Groups',
        },
        caption: {
          ar: 'إدارة تفاصيل الوجبة باللغتين العربية والإنجليزية، الصورة التوضيحية، السعر، التصنيف، وأنواع الإضافات المرتبطة.',
          en: 'Bilingual dish editor supporting AR/EN tabs, cover image, availability toggle, pricing, categories, and add-on groups.',
        },
      },
    ],
    value: {
      ar: [
        'تكمن قوة Bite في توحيد تجربة الطلب داخل المطعم وخارجه ضمن منظومة واحدة، بدلًا من التعامل مع كل قناة باعتبارها عملية منفصلة.',
        'فهي تسهّل عمل الموظفين، وتمنح العملاء تجربة طلب أكثر مرونة، وتوفر لأصحاب المطاعم بيانات واضحة حول المبيعات وسلوك الطلب على الوجبات. كما أن إظهار الأصناف الأكثر طلبًا يمنح الإدارة مؤشرات عملية تساعدها على فهم تفضيلات العملاء وتطوير عروضها وقائمتها.',
        'ومن الناحية التقنية، يعكس المشروع القدرة على بناء نظام متعدد الواجهات والمستخدمين، يجمع بين إدارة المنتجات والإضافات، وحساب الأسعار الديناميكي، ومعالجة الطلبات، والتحليلات الإدارية، ضمن تطبيق متكامل قابل للتوسع.',
      ],
      en: [
        'Bite stands out by unifying dine-in and delivery ordering inside one coherent system rather than treating each channel as an isolated workflow.',
        'It speeds up staff operations, gives customers a flexible ordering flow, and surfaces clear insights on sales, customer demand, and top-selling items so management can refine offers and menus.',
        'From an engineering standpoint, the project demonstrates multi-role interface design, product and add-on modeling, dynamic price calculation, order processing, and operational analytics inside a scalable architecture.',
      ],
    },
  },
  upclinic: {
    tagline: 'Smarter Clinical Management, Better Learning.',
    result: {
      // U+2066 / U+2069 isolate the score so the Arabic page doesn't flip it to "100 / 91"
      ar: { label: 'تقييم مشروع التخرج', value: '\u206691 / 100\u2069' },
      en: { label: 'Graduation project grade', value: '91 / 100' },
    },
    overview: {
      ar: [
        'نظام رقمي متكامل لإدارة العيادات الجامعية، صُمم لتنظيم العمليات السريرية والأكاديمية وربط الطلاب والأطباء والمراجعين ضمن بيئة إدارية موحدة.',
        'يعالج المشروع تحديات إدارة الحجوزات ومتابعة الحالات السريرية وتوثيق الأداء الأكاديمي للطلاب، من خلال تحويل الإجراءات المتفرقة إلى منظومة رقمية مترابطة تتيح للطلاب حجز المرضى ومتابعة حالاتهم، وتوفر لكل طالب ملفًا مهنيًا يوثق أعماله السريرية ونتائج تقييماته وعلاماته.',
        'كما يمنح إدارة العيادات والأطباء أدوات لتنظيم شؤون الطلاب والإشراف عليهم وإدارة العمليات اليومية، بما يحقق تكاملًا بين تقديم الخدمات الطبية ومتابعة المسيرة التعليمية والتدريبية للطلاب.',
      ],
      en: [
        'An integrated digital platform for managing university dental clinics, built to streamline clinical and academic workflows while connecting students, supervising doctors, and patients in one unified system.',
        'The platform tackles fragmented booking, case follow-up, and academic grading by uniting them into a connected workflow where students can book assigned patients, track clinical cases, and maintain a digital clinical portfolio recording their completed procedures, evaluations, and grades.',
        'It also equips clinic administrators and doctors with tools to manage students, supervise clinical training, and coordinate daily operations—bridging healthcare delivery with academic progress tracking.',
      ],
    },
    features: {
      ar: [
        {
          title: 'إدارة الحجوزات والمواعيد',
          text: 'تنظيم حجوزات العيادات، وتمكين الطلاب من حجز مرضى محددين لمتابعة حالاتهم ضمن التدريب السريري، بما يساعد على تنظيم المواعيد وتوزيع الحالات.',
        },
        {
          title: 'الملف السريري للطالب',
          text: 'ملف رقمي خاص بكل طالب يوثق مسيرته التدريبية، ويجمع الحالات التي تعامل معها والنتائج والعلامات المسجلة، ليقدم سجلًا منظمًا لمستواه وتقدمه الأكاديمي والسريري.',
        },
        {
          title: 'إدارة الطلاب',
          text: 'تنظيم بيانات الطلاب وإدارة سجلاتهم الأكاديمية والسريرية، وتوفير إمكانية الوصول إلى ملفاتهم ومتابعة نتائجهم ضمن النظام.',
        },
        {
          title: 'إدارة الأطباء',
          text: 'تنظيم بيانات الأطباء وإدارة حساباتهم ضمن النظام، بما يدعم تنظيم الكادر الطبي وتسهيل العمليات الإدارية والإشرافية.',
        },
        {
          title: 'الإدارة المركزية للعيادات',
          text: 'توفير بيئة إدارية موحدة لتنظيم شؤون العيادات والطلاب والأطباء والحجوزات، وتقليل الاعتماد على الإجراءات الورقية والبيانات المتفرقة.',
        },
      ],
      en: [
        {
          title: 'Clinical Appointment Management',
          text: 'Organize clinic bookings and enable students to reserve specific patients for ongoing clinical training, improving scheduling clarity and case distribution.',
        },
        {
          title: 'Student Clinical Portfolio',
          text: 'A dedicated digital portfolio for each student documenting their clinical journey, treated cases, assessment results, and recorded grades in one structured record.',
        },
        {
          title: 'Student Management',
          text: 'Manage student profiles alongside their academic and clinical records with quick access to portfolios and evaluation outcomes.',
        },
        {
          title: 'Doctor Management',
          text: 'Organize supervising doctors’ profiles and system accounts to support medical staff coordination and daily clinical oversight.',
        },
        {
          title: 'Centralized Clinic Administration',
          text: 'A unified administrative hub coordinating clinics, students, doctors, and appointments while eliminating paper-based tracking and scattered records.',
        },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Frontend', items: ['React.js'] },
        { category: 'Backend', items: ['Node.js'] },
      ],
      en: [
        { category: 'Frontend', items: ['React.js'] },
        { category: 'Backend', items: ['Node.js'] },
      ],
    },
    shots: [
      {
        src: '/assets/aistudio/web/Screenshot_2025-07-01_184503_60fd1d96.webp',
        layout: 'wide',
        aspect: 'landscape',
        featured: true,
        scroll: true,
        tab: 'upclinic/student/reports',
        title: {
          ar: 'إدارة التقارير — لوحة تحكم الطالب',
          en: 'Reports Management (Student)',
        },
        caption: {
          ar: 'متابعة الحالات السريرية المسندة للطالب مع الدرجة، بيانات المريض، وإرفاق التقرير والصور مباشرة.',
          en: 'Students review assigned patient cases alongside scores, clinical notes, and upload reports with attached images.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2025-07-01_184550_08c85975.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'upclinic/doctor/participants',
        title: {
          ar: 'جميع المشاركين — لوحة الطبيب',
          en: 'All Participants (Doctor)',
        },
        caption: {
          ar: 'جدول يربط الطالب بالمريض والحالة المرضية مع البحث والتنقل بين الصفحات وفتح التقارير مباشرة.',
          en: 'Doctor overview linking students, patients, and case types with search, pagination, and quick report access.',
        },
      },
      {
        src: '/assets/aistudio/web/Screenshot_2025-07-01_184605_63645c2b.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'upclinic/doctor/case-report',
        title: {
          ar: 'تقرير الحالة والتقييم',
          en: 'Case Report & Evaluation',
        },
        caption: {
          ar: 'نافذة استعراض تقرير الطالب وتقييمه وإضافة الملاحظات أو تنزيل التقرير مع بيانات المريض الكاملة.',
          en: 'Review submitted student reports with patient context, add supervisor feedback or scores, and download the report.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2025-07-01_184645_b69455ad.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'upclinic/reception/step-1',
        title: {
          ar: 'إضافة حالة جديدة — البيانات الشخصية',
          en: 'Add Case — Step 1: Personal Info',
        },
        caption: {
          ar: 'الخطوة الأولى من نموذج تسجيل الحالات متعدد الخطوات لإدخال رقم الحالة وبيانات المريض والتواصل.',
          en: 'First step of the multi-step reception intake wizard capturing case number, demographics, and contact details.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2025-07-01_184657_-_Copy_4908f188.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'upclinic/reception/step-2',
        title: {
          ar: 'إضافة حالة جديدة — الحالة التشخيصية',
          en: 'Add Case — Step 2: Diagnosis & Photo',
        },
        caption: {
          ar: 'اختيار نوع العلاج أو الحالة التشخيصية وإرفاق صورة الحالة قبل اعتماد إضافتها للنظام.',
          en: 'Selecting clinical diagnosis categories and uploading case images before submitting the patient record.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2025-07-01_184806_7e82f366.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'upclinic/admin/grades',
        title: {
          ar: 'معدل الطالب — لوحة الإدارة',
          en: 'Student Grades (Admin)',
        },
        caption: {
          ar: 'نافذة استعراض معدلات الطالب ونتائجه عبر المساقات السريرية المسجلة.',
          en: 'Modal displaying a student’s grades and performance across enrolled clinical courses.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2025-07-01_184818_-_Copy_5df93f07.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'upclinic/admin/profile',
        title: {
          ar: 'الملف الشخصي — لوحة الإدارة',
          en: 'Admin Profile Page',
        },
        caption: {
          ar: 'عرض وتعديل البيانات الشخصية والعنوان والصورة الشخصية للمسؤول ضمن لوحة تحكم الآدمن.',
          en: 'Administrator profile management screen for updating personal details, avatar, and address information.',
        },
      },
    ],
    value: {
      ar: [
        'تكمن أهمية UP Clinic في أنه يعالج جانبين مترابطين داخل البيئة الجامعية: إدارة الخدمات السريرية، ومتابعة التطور الأكاديمي والعملي للطلاب.',
        'فبدلًا من الاعتماد على سجلات منفصلة لمتابعة الحجوزات والحالات والعلامات، يجمع النظام هذه المعلومات ضمن بيئة رقمية واحدة، ويمنح الطالب سجلًا سريريًا يوثق تجربته العملية ونتائجه خلال رحلته التعليمية.',
        'أما من الناحية الهندسية، فيبرز المشروع أهمية بناء أنظمة إدارية متعددة المستخدمين، تتعامل مع بيانات مترابطة وتوفر لكل طرف الأدوات المناسبة لدوره، مع الحفاظ على تنظيم المعلومات وسهولة الوصول إليها وإدارتها.',
      ],
      en: [
        'UP Clinic stands out by uniting two tightly linked university workflows: managing clinical care and tracking students’ practical and academic development.',
        'Instead of keeping separate records for appointments, patient cases, and grades, the platform brings them together into one digital workspace and provides every student with a documented clinical portfolio throughout their training.',
        'From an engineering perspective, it demonstrates multi-user system architecture handling interconnected data models and tailored role views while keeping information organized and easy to manage.',
      ],
    },
  },
  clinicflow: {
    tagline: 'Dental Clinic Management System.',
    overview: {
      ar: [
        'ClinicFlow هو نظام رقمي لإدارة وتنظيم عمليات العيادات الجامعية لطب الأسنان، صُمّم لتبسيط رحلة العمل داخل العيادة، وربط الجوانب الإدارية والسريرية والتعليمية ضمن منظومة واحدة.',
        'ينطلق المشروع من حاجة حقيقية إلى تنظيم العمل السريري والتدريب العملي لطلبة طب الأسنان، من خلال إدارة المرضى والمواعيد والإجراءات العلاجية والتقييمات، مع توفير صلاحيات واضحة لكل فئة من المستخدمين.',
        'الهدف ليس مجرد رقمنة السجلات، بل بناء بيئة عمل أكثر تنظيمًا ووضوحًا، تساعد على متابعة الحالات السريرية وتسهّل التنسيق بين مختلف الأطراف، مع توفير واجهة برمجة تطبيقات (REST API) تدعم التكامل إلى جانب واجهة الويب.',
      ],
      en: [
        'ClinicFlow is a comprehensive digital system designed to manage and streamline university dental clinic operations, connecting administrative, clinical, and academic workflows inside one unified platform.',
        'Built around the real operational needs of clinical training for dental students, it organizes patient records, clinic appointments, treatment procedures, and supervisor evaluations with clear role boundaries for every user group.',
        'Beyond basic record digitization, the system creates a structured workflow for tracking clinical cases and coordinating staff and students—supported by both web interfaces and REST API endpoints.',
      ],
    },
    features: {
      ar: [
        {
          title: 'إدارة الصلاحيات والأدوار',
          text: 'صلاحيات مخصصة للإدارة والاستقبال وإدخال البيانات والمشرفين والأطباء وطلبة طب الأسنان من السنوات الرابعة والخامسة والسادسة.',
        },
        {
          title: 'إدارة المرضى',
          text: 'تنظيم بيانات المرضى وإدارة سجلاتهم الطبية ومتابعة ملفاتهم داخل العيادة.',
        },
        {
          title: 'إدارة المواعيد',
          text: 'تنظيم المواعيد ومتابعة جدول العيادة لتسهيل الحجز والتنسيق اليومي.',
        },
        {
          title: 'الإجراءات والعلاجات السريرية',
          text: 'تسجيل الإجراءات والعلاجات السريرية المرتبطة بالحالات وتوثيق خطوات العلاج.',
        },
        {
          title: 'تقييم الطلبة السريري',
          text: 'متابعة تقييمات الطلبة وأدائهم خلال التدريب السريري تحت إشراف الأطباء والمشرفين.',
        },
        {
          title: 'استيراد وتصدير البيانات',
          text: 'دعم استيراد وتصدير البيانات باستخدام ملفات Excel لتسهيل المعالجة والتقارير الإدارية.',
        },
        {
          title: 'إدارة الصور والمرفقات',
          text: 'إرفاق الصور السريرية وتنظيمها ضمن سجلات المرضى والحالات.',
        },
        {
          title: 'الإشعارات والمعالجة الخلفية',
          text: 'تنظيم الإشعارات والمهام الخلفية لتحسين سير العمليات وتقليل زمن الاستجابة.',
        },
      ],
      en: [
        {
          title: 'Role-Based Access Control',
          text: 'Tailored permissions across administration, reception, data entry, clinical supervisors, doctors, and 4th, 5th, and 6th-year dental students.',
        },
        {
          title: 'Patient Management',
          text: 'Centralized organization of patient profiles, medical records, and clinical case history.',
        },
        {
          title: 'Appointment Management',
          text: 'Structured scheduling and clinic calendar coordination for smooth daily operations.',
        },
        {
          title: 'Clinical Procedures',
          text: 'Log clinical treatments and dental procedures directly against patient cases.',
        },
        {
          title: 'Student Evaluation',
          text: 'Track dental student assessments and performance throughout their practical clinical training.',
        },
        {
          title: 'Data Import & Export',
          text: 'Support Excel spreadsheet import and export for streamlined administrative reporting and bulk handling.',
        },
        {
          title: 'Image Management',
          text: 'Attach and organize clinical images cleanly within patient and case records.',
        },
        {
          title: 'Notifications & Background Processing',
          text: 'Coordinate alerts and asynchronous background workflows to keep daily clinic operations responsive.',
        },
      ],
    },
    architecture: {
      ar: [
        {
          title: 'معمارية منظمة',
          text: 'تنظيم منطق العمل باستخدام Controllers وServices لتقليل التداخل بين المسؤوليات وتسهيل الصيانة.',
        },
        {
          title: 'المصادقة والأمان',
          text: 'إدارة تسجيل الدخول والوصول باستخدام Laravel Fortify.',
        },
        {
          title: 'الصلاحيات المبنية على الأدوار',
          text: 'تنظيم الوصول إلى الوظائف والبيانات وواجهات الـ API وفق أدوار المستخدمين.',
        },
        {
          title: 'المهام الخلفية والطوابير',
          text: 'معالجة المهام التي لا تتطلب تنفيذًا فوريًا خارج دورة الطلب الأساسية عبر Queues.',
        },
        {
          title: 'المهام المجدولة',
          text: 'أتمتة العمليات الدورية لتقليل التدخل اليدوي وضمان انتظام المتابعة.',
        },
      ],
      en: [
        {
          title: 'Structured Architecture',
          text: 'Clean separation of business logic across Controllers and Services to keep responsibilities isolated and maintainable.',
        },
        {
          title: 'Authentication & Security',
          text: 'Managed login and access flows backed by Laravel Fortify.',
        },
        {
          title: 'Role-Based Authorization',
          text: 'Scoped access across system modules, patient data, and API endpoints aligned with user roles.',
        },
        {
          title: 'Background Jobs & Queues',
          text: 'Offload non-blocking tasks outside the primary HTTP request cycle using queued background jobs.',
        },
        {
          title: 'Scheduled Tasks',
          text: 'Automate recurring clinic and reporting workflows to minimize manual intervention.',
        },
      ],
    },
    stackGroups: {
      ar: [
        { category: 'Backend & API', items: ['Laravel', 'PHP', 'REST API'] },
        { category: 'قاعدة البيانات · Database', items: ['MySQL'] },
        { category: 'الأمان · Security', items: ['Laravel Fortify'] },
        { category: 'الواجهة · Frontend', items: ['JavaScript', 'Bootstrap', 'AJAX'] },
      ],
      en: [
        { category: 'Backend & API', items: ['Laravel', 'PHP', 'REST API'] },
        { category: 'Database', items: ['MySQL'] },
        { category: 'Security', items: ['Laravel Fortify'] },
        { category: 'Frontend', items: ['JavaScript', 'Bootstrap', 'AJAX'] },
      ],
    },
    shots: [
      {
        src: '/assets/aistudio/Screenshot_2026-07-16_225107_b052354c.webp',
        layout: 'wide',
        featured: true,
        tab: 'clinicflow/evaluations',
        title: {
          ar: 'التقييمات السريرية للطلبة',
          en: 'Clinical Evaluations Dashboard',
        },
        caption: {
          ar: 'متابعة التقييمات المعلّقة والحالات المكتملة وإجمالي الحالات تحت الإشراف مع التصفية حسب التاريخ وعرض العلامة والمراجعة.',
          en: 'Track pending evaluations, completed cases, and total supervised sessions with filters, grades, and review actions.',
        },
      },
      {
        src: '/assets/aistudio/web/Screenshot_2026-07-16_225028_34cf30f9.webp',
        layout: 'wide',
        tab: 'clinicflow/supervisor/patients',
        title: {
          ar: 'إدارة المرضى — صلاحية المشرف',
          en: 'Patient Management (Supervisor)',
        },
        caption: {
          ar: 'البحث والتصفية حسب الجنس وحالة السكري، تصدير Excel، وخيارات التعديل والحذف للمشرفين.',
          en: 'Search, gender and diabetes filters, Excel export, and full edit/delete controls scoped to supervisors.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2026-07-16_231524_b48025a9.webp',
        layout: 'wide',
        tab: 'clinicflow/student/patients',
        title: {
          ar: 'إدارة المرضى — صلاحية الطالب',
          en: 'Patient Management (Student)',
        },
        caption: {
          ar: 'واجهة مقيدة بصلاحيات الطالب تتيح استعراض الحالات وتصدير البيانات وحجز المريض مباشرة.',
          en: 'Role-scoped view allowing dental students to browse records, filter cases, export Excel, and pick patients.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2026-07-19_224040_917846b1.webp',
        layout: 'wide',
        tab: 'clinicflow/appointments/create',
        title: {
          ar: 'جدولة المواعيد السريرية',
          en: 'Schedule Appointment',
        },
        caption: {
          ar: 'بطاقة بيانات المريض والإجراء المطلوب مع اقتراح موعد ذكي وحساب مدة الجلسة تلقائيًا وتأكيد الحجز.',
          en: 'Patient summary card paired with a booking form featuring appointment suggestions and automatic duration calculation.',
        },
      },
      {
        src: '/assets/aistudio/Screenshot_2026-07-16_231100_abb41064.webp',
        layout: 'wide',
        tab: 'clinicflow/procedures',
        title: {
          ar: 'الإجراءات والعلاجات الطبية',
          en: 'Medical Procedures',
        },
        caption: {
          ar: 'عرض قائمة العلاجات المتاحة مع وصف كل إجراء ومدته الزمنية والتكلفة وبطاقات ملخص سريعة.',
          en: 'Catalog of available dental treatments with descriptions, session durations, pricing, and quick summary metrics.',
        },
      },
    ],
    value: {
      ar: [
        'يجمع ClinicFlow بين الإدارة التشغيلية والاحتياجات السريرية والتعليمية في نظام واحد، ويحوّل العمليات المتفرقة إلى سير عمل رقمي أكثر تنظيمًا، مع قابلية للتوسع وإضافة وظائف جديدة مستقبلًا.',
      ],
      en: [
        'ClinicFlow unites operational management with clinical and academic training needs inside one cohesive system, turning fragmented workflows into an organized digital process ready for future expansion.',
      ],
    },
  },
  tasksai: {
    tagline: 'AI-Powered Project & Task Management Platform.',
    overview: {
      ar: [
        'SmartTask هو تطبيق ذكي لإدارة المشاريع والمهام، صُمم لمساعدة الأفراد والفرق على تنظيم أعمالهم، وتحويل أفكارهم ومتطلباتهم إلى خطط عمل واضحة وقابلة للتنفيذ.',
        'يتيح التطبيق للمستخدم إنشاء مشاريعه الخاصة، وإدارة مهامها ومتابعة تقدمها، مع إمكانية إنشاء مهام مستقلة أو ربطها بمشاريع محددة، وتعيين مواعيد نهائية لكل مهمة، أو جعلها عامة لتكون متاحة خارج نطاق المشاريع الخاصة.',
        'ما يميز SmartTask هو دمج الذكاء الاصطناعي في عملية التخطيط نفسها؛ إذ يمكن للمستخدم وصف فكرة مشروعه ومتطلباته، ليقوم النظام بتوليد مجموعة من المهام المقترحة بناءً على الوصف، ثم يتيح له مراجعتها واختيار ما يناسبه وحفظها ضمن المشروع، بدلًا من البدء في تخطيط كل مهمة يدويًا.',
      ],
      en: [
        'SmartTask is an intelligent project and task management application designed to help individuals and teams organize their work and turn ideas and requirements into clear, actionable plans.',
        'Users can create dedicated projects, manage tasks, and monitor progress—creating standalone tasks or linking them to specific projects, setting deadlines, or marking tasks as public outside private project scopes.',
        'What sets SmartTask apart is embedding AI directly into the planning phase: describe your project idea and requirements, review the generated task suggestions, pick the ones that fit, and save them into your project instead of planning every task manually.',
      ],
    },
    features: {
      ar: [
        {
          title: 'إدارة المشاريع',
          text: 'إنشاء المشاريع وتعديلها وإدارتها، مع عرض أحدث المشاريع للوصول السريع إليها، وتنظيم المهام وربطها بالمشروع المناسب، ومتابعة تقدم كل مشروع من خلال المهام المنجزة والمتبقية.',
        },
        {
          title: 'إدارة المهام',
          text: 'إنشاء المهام وتعديلها وحذفها، سواء كانت مستقلة أو مرتبطة بمشروع معين، مع تحديد موعد نهائي لكل مهمة، وخيار جعلها عامة أو إبقائها ضمن نطاق العمل الخاص، وتحديث حالتها ومتابعة إنجازها.',
        },
        {
          title: 'توليد المهام بالذكاء الاصطناعي',
          text: 'بدلًا من التخطيط اليدوي، يصف المستخدم مشروعه ومتطلباته ليحلل الذكاء الاصطناعي الوصف ويولّد مهام مناسبة لطبيعة المشروع، مع إمكانية مراجعة المهام المقترحة واختيار ما يريد اعتماده وحفظه ضمن المشروع.',
        },
        {
          title: 'التخطيط المرن بالسبرينتات ومسارات العمل',
          text: 'خيارات مرنة لتنظيم المشروع وفق أسلوب العمل المناسب: تخطيط Agile لتقسيم المشروع إلى عدد محدد من السبرينتات وتحديد طبيعة العمل داخل كل مرحلة وتوزيع المهام عليها، أو التخطيط وفق تسلسل مراحل العمل بما يتناسب مع خطوات المشروع ومتطلباته.',
        },
      ],
      en: [
        {
          title: 'Project Management',
          text: 'Create, edit, and manage projects with quick access to recent projects, link tasks to the right project, and track overall progress through completed and remaining tasks.',
        },
        {
          title: 'Task Management',
          text: 'Create, edit, and delete standalone or project-linked tasks with deadlines, public or private visibility options, status updates, and completion tracking.',
        },
        {
          title: 'AI Task Generation',
          text: 'Describe your project and requirements so AI analyzes the scope and generates relevant task suggestions—letting you review, select, and save approved tasks directly into your project.',
        },
        {
          title: 'Agile & Workflow Planning',
          text: 'Flexible planning modes tailored to how you work: Sprint-based Agile planning that divides a project into a chosen number of sprints with categorized work, or Workflow-based planning that generates tasks along sequential project stages.',
        },
      ],
    },
    shots: [
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-dashboard-projects-2026-07-14-18_03_40_c9696eb7.webp',
        layout: 'wide',
        aspect: 'landscape',
        tab: 'smarttask/projects',
        title: {
          ar: 'إدارة جميع المشاريع',
          en: 'All Projects Management',
        },
        caption: {
          ar: 'جدول المشاريع مع الأوصاف، عدد المهام وروابط السبرنتات، وإجراءات الإنشاء والتعديل والحذف.',
          en: 'Projects table displaying descriptions, task counts, sprint links, and quick create, edit, and delete controls.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-tasks-48-2026-07-24-16_00_50_2852ed69.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'smarttask/tasks/48',
        title: {
          ar: 'تفاصيل المهمة وخطوات التنفيذ',
          en: 'Task Details & Execution Steps',
        },
        caption: {
          ar: 'عرض وصف المهمة، المرفقات، خطوات التنفيذ، تاريخ الاستحقاق، الوسوم، المتعاونين، وسجل النشاط والتعليقات.',
          en: 'View task brief, creative assets, execution checklist, due date, tags, collaborators, and activity comments.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-dashboard-ai-2026-07-14-17_55_17_7f3f9e84.webp',
        layout: 'tall',
        scroll: true,
        tab: 'smarttask/ai-studio/agile',
        title: {
          ar: 'مولّد خطة عمل Agile',
          en: 'AI Agile Backlog Generator',
        },
        caption: {
          ar: 'توليد ٣ سبرنتات متكاملة مع قصص المستخدم والأولويات وحفظها مباشرة داخل المشروع.',
          en: 'Generating 3 complete sprints with numbered user stories and priority badges ready to save to the system.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-127-0-0-1-8000-dashboard-projects-6-sprints-2026-07-14-17_56_31_fbc385c1.webp',
        layout: 'tall',
        scroll: true,
        tab: 'smarttask/projects/sprints',
        title: {
          ar: 'استعراض السبرنتات المحفوظة',
          en: 'Saved Project Sprints',
        },
        caption: {
          ar: 'تنظيم سبرنتات المشروع بعد حفظها مع قصص المستخدم، عددها، ومستوى أولوية كل مهمة.',
          en: 'Saved sprint breakdown showing grouped user stories, counts, priority indicators, and quick access to all tasks.',
        },
      },
    ],
    value: {
      ar: [
        'يجمع SmartTask بين التخطيط الذكي والتنفيذ العملي؛ فهو لا يكتفي بتخزين المهام ومتابعة حالتها، بل يساعد المستخدم على تحديد ما يحتاج مشروعه إلى إنجازه منذ البداية، وتنظيم هذه المتطلبات في صورة خطة عمل واضحة، مع الحفاظ على المرونة في اختيار المهام وتعديلها وإدارة أولويات التنفيذ.',
      ],
      en: [
        'SmartTask bridges smart planning and practical execution—going beyond storing tasks and tracking statuses to help users define what their project actually needs from day one, structure requirements into a clear action plan, and keep full flexibility to select, refine, and prioritize tasks.',
      ],
    },
  },
  dawak: {
    tagline: 'My Medicine · Medicine Search & Pharmacy Management Platform.',
    overview: {
      ar: [
        'في ظل صعوبة العثور على الأدوية وتفاوت توفرها بين الصيدليات، يأتي دواك بإيدك ليحوّل رحلة البحث عن الدواء من عملية مرهقة وعشوائية إلى تجربة رقمية أكثر سهولة وموثوقية.',
        'منصة ذكية تربط الباحثين عن الأدوية بالصيدليات، وتتيح لهم معرفة أماكن توفر الدواء وكمياته، والوصول إلى الصيدلية المناسبة عبر خريطة تفاعلية، مع إمكانية حجز الدواء مباشرة. وفي المقابل، توفر للصيادلة نظاماً متكاملاً لإدارة المخزون ومتابعة الكميات وتواريخ انتهاء الصلاحية، بما يساعد على تحسين العمليات اليومية ورفع كفاءة إدارة الصيدلية.',
      ],
      en: [
        'Amid the challenge of locating medicines and varying availability across pharmacies, Dawak Bi-Idak (My Medicine) turns searching for medication from a stressful, uncertain process into a reliable digital experience.',
        'The platform connects patients with registered pharmacies to check stock and availability, find the nearest suitable branch on an interactive map, and reserve medication directly—while giving pharmacists an integrated system to track stock quantities and expiration dates.',
      ],
    },
    features: {
      ar: [
        {
          title: 'البحث عن الأدوية',
          text: 'البحث بالاسم التجاري أو المادة الفعالة، واستعراض الصيدليات التي يتوفر لديها الدواء.',
        },
        {
          title: 'الخريطة التفاعلية للصيدليات',
          text: 'استكشاف مواقع الصيدليات، ومعرفة المسافة إليها للوصول إلى أقرب خيار مناسب.',
        },
        {
          title: 'تأكيد التوفر وحجز الأدوية',
          text: 'تمكين الصيدلي من تأكيد توفر الدواء والكميات المتاحة، وإتاحة حجزه مباشرة عبر المنصة.',
        },
        {
          title: 'إدارة المخزون الدوائي',
          text: 'تنظيم بيانات الأدوية والمنتجات الصيدلانية، وتحديث الكميات ومتابعة مستويات المخزون.',
        },
        {
          title: 'مراقبة الصلاحية والتنبيهات',
          text: 'متابعة تواريخ انتهاء صلاحية الأدوية وإرسال تنبيهات بالمنتجات القريبة من انتهاء صلاحيتها.',
        },
        {
          title: 'الإشراف والبلاغات الإدارية',
          text: 'تمكين المستخدمين من الإبلاغ عن التجاوزات أو إساءات الصيادلة، وإتاحة البلاغات للإدارة لمراجعتها واتخاذ الإجراءات المناسبة.',
        },
      ],
      en: [
        {
          title: 'Medicine Search',
          text: 'Search by brand name or active ingredient and browse pharmacies that carry the medication.',
        },
        {
          title: 'Interactive Pharmacy Map',
          text: 'Explore pharmacy locations and view distance estimates to reach the nearest suitable option.',
        },
        {
          title: 'Availability Confirmation & Booking',
          text: 'Enable pharmacists to confirm actual stock and quantities, letting patients reserve medication directly on the platform.',
        },
        {
          title: 'Pharmaceutical Inventory Management',
          text: 'Organize medicine and product records, update available quantities, and monitor stock levels.',
        },
        {
          title: 'Expiration Monitoring & Alerts',
          text: 'Track medication expiration dates and send alerts for items approaching expiry.',
        },
        {
          title: 'Oversight & Administrative Reports',
          text: 'Allow users to report violations or pharmacist misconduct, routing reports to administrators for review and appropriate action.',
        },
      ],
    },
    shots: [
      {
        src: '/assets/aistudio/web/screencapture-idea-team4-great-site-net-My-medicine-index-admin-html-2026-12-18-22_21_21_5355baf8.webp',
        layout: 'wide',
        featured: true,
        tab: 'my-medicine/admin',
        title: {
          ar: 'مركز التحكم والرقابة — لوحة الإدارة',
          en: 'Control & Oversight Dashboard (Admin)',
        },
        caption: {
          ar: 'مؤشرات الصيدليات المعتمدة والتراخيص المعلّقة، وتوزيع الصيدليات عبر محافظات القطاع، وتدفق الطلبات اللحظي وتصدير التقارير.',
          en: 'Overview of verified pharmacies, pending licenses, governorate distribution, live order streams, and report exports.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-idea-team4-great-site-net-My-medicine-index-pharmacy-html-2026-12-18-22_20_51_e2c609de.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'my-medicine/pharmacy',
        title: {
          ar: 'بوابة الصيدلي وإدارة المخزون',
          en: 'Pharmacist Portal & Inventory',
        },
        caption: {
          ar: 'مراجعة طلبات الحجز الواردة، استيراد المخزون عبر ملفات Excel وCSV، متابعة الأصناف، وسجل الطلبات المؤكدة.',
          en: 'Verify incoming reservations, import stock from Excel/CSV, track inventory levels, and review confirmed orders.',
        },
      },
      {
        src: '/assets/aistudio/web/screencapture-idea-team4-great-site-net-My-medicine-contact-html-2026-12-18-22_18_56_8f8f83d3.webp',
        layout: 'wide',
        aspect: 'landscape',
        scroll: true,
        tab: 'my-medicine/pharmacies-join',
        title: {
          ar: 'انضمام الصيدليات والدعم الفني',
          en: 'Pharmacy Onboarding & Support',
        },
        caption: {
          ar: 'نموذج تسجيل الصيدليات الجديدة مع رقم الترخيص والمحافظة وساعات العمل، إلى جانب بيانات الدعم وأرقام الطوارئ.',
          en: 'New pharmacy onboarding request form capturing license number, governorate, and hours alongside support and emergency contacts.',
        },
      },
    ],
    value: {
      ar: [
        'لا يقتصر دور المنصة على تسهيل الوصول إلى الدواء، بل يعالج فجوة رقمية في منظومة توفير الأدوية من خلال الجمع بين احتياجات المرضى والعمليات التشغيلية للصيدليات في مكان واحد: للمرضى بتقليل الوقت والجهد في البحث، وللصيادلة بتنظيم المخزون والكميات والصلاحية، وللمنظومة الصحية بتعزيز التواصل والحد من هدر الموارد.',
        'يجعل دواك بإيدك الوصول إلى الدواء أكثر تنظيماً ووضوحاً، ويمنح الصيدليات وسيلة رقمية لإدارة مواردها بكفاءة أكبر في تجربة مترابطة تبدأ من البحث ولا تنتهي إلا بالوصول إلى الصيدلية المناسبة.',
      ],
      en: [
        'Rather than simply listing medicines, the platform bridges a digital gap by uniting patient needs with daily pharmacy operations—saving patients time and travel, helping pharmacists manage stock and expiration dates, and reducing resource waste across the healthcare network.',
        'Dawak Bi-Idak makes finding medication clearer and more organized, creating an end-to-end journey that starts with a search and finishes at the right pharmacy.',
      ],
    },
  },
};
