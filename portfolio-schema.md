# مخطط قاعدة بيانات البورتفوليو

المصدر: المحتوى الحالي في `src/i18n.tsx` (عربي وإنجليزي)، و`src/lib/projectDetails.ts`، و`src/lib/skills.ts`، و`src/lib/contact.ts`.

## قرارات عامة

- **الترجمة:** كل حقل نصي له عمودان: `_ar` و`_en`.
- **الترتيب:** كل جدول فيه `sort_order`.
- **النشر:** الجداول اللي تظهر للزوار فيها `is_published`.
- **الـ slug:** جدول المشاريع فيه `slug` فريد (مثل `rukn`)، وهو المفتاح اللي يربط المشروع بالكود.
- **الـ mockups:** الرسومات المرسومة في React (`ARTS`, `TABS` في `Projects.tsx`) تبقى في الكود. لو المشروع له صورة حقيقية، الصورة تحل محلها (زي Bite وDawak).
- **اللي يبقى في الكود:** نصوص الواجهة الثابتة (الأزرار وعناوين الأقسام)، والـ animations.

## المحتوى العام

### profile (صف واحد)
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| greeting_ar / greeting_en | string | "مرحباً، أنا" / "Hi, I'm" |
| first_name_ar / first_name_en | string | |
| intro_ar / intro_en | text | "ما الذي أفعله" |
| tagline_soft_ar / tagline_soft_en | string | |
| tagline_strong_ar / tagline_strong_en | string | |
| sub_ar / sub_en | text | |
| job_title_ar / job_title_en | string | |
| summary_ar / summary_en | text | |
| email | string | |
| github_url | string nullable | |
| linkedin_url | string nullable | |
| timestamps | | |

### about_paragraphs
| العمود | النوع |
|---|---|
| id | bigint PK |
| text_ar / text_en | text |
| sort_order | unsigned int |

### about_facts
| العمود | النوع |
|---|---|
| id | bigint PK |
| label_ar / label_en | string |
| value_ar / value_en | string |
| sort_order | unsigned int |

### current_work
بند "What I am working on" في الـ hero.
| العمود | النوع |
|---|---|
| id | bigint PK |
| title_ar / title_en | string |
| meta_ar / meta_en | string |
| sort_order | unsigned int |
| is_published | boolean |

### process_steps
| العمود | النوع |
|---|---|
| id | bigint PK |
| title_ar / title_en | string |
| text_ar / text_en | text |
| tag_ar / tag_en | string |
| sort_order | unsigned int |
| is_published | boolean |

## المشاريع

### projects
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| slug | string UNIQUE | `rukn`, `eyas`, `clinicflow`... |
| title_ar / title_en | string | |
| kind_ar / kind_en | string | النوع المختصر فوق العنوان |
| description_ar / description_en | text | |
| role_ar / role_en | string | الدور في المشروع |
| year | string nullable | نص لأنه ممكن يكون فاضي |
| live_url | string nullable | |
| code_url | string nullable | |
| image | string nullable | صورة حقيقية تحل محل الـ mockup |
| sort_order | unsigned int | |
| is_published | boolean | |
| timestamps | | |

### project_points
الـ highlights والـ features في جدول واحد.
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| project_id | FK → projects | cascade on delete |
| type | enum: highlight, feature | الـ highlights تظهر كقائمة مختصرة، والـ features في صفحة المشروع |
| text_ar / text_en | string | |
| sort_order | unsigned int | |

### project_images
| العمود | النوع |
|---|---|
| id | bigint PK |
| project_id | FK → projects |
| path | string |
| sort_order | unsigned int |

## الخبرة والتعليم

### experiences
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| period_text | string | "Sep 2026 – Present" كما هو معروض |
| start_date | date nullable | للترتيب والفلترة |
| end_date | date nullable | فاضي لو الدور لسه شغال |
| is_current | boolean | يظهر النقطة الحية |
| type | enum: work, training, volunteer, projects | |
| role_ar / role_en | string | |
| org_ar / org_en | string | |
| description_ar / description_en | text | |
| sort_order | unsigned int | الأحدث أولاً |
| is_published | boolean | |
| timestamps | | |

### experience_points
المهام المختصرة لكل دور.
| العمود | النوع |
|---|---|
| id | bigint PK |
| experience_id | FK → experiences |
| text_ar / text_en | string |
| sort_order | unsigned int |

### experience_projects
المشاريع اللي بُنيت داخل كل دور.
| العمود | النوع |
|---|---|
| id | bigint PK |
| experience_id | FK → experiences |
| name | string |
| description_ar / description_en | text |
| sort_order | unsigned int |

### education
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| school_ar / school_en | string | |
| degree_ar / degree_en | string | |
| place_ar / place_en | string | |
| honors_ar / honors_en | string | "With Honors · Excellent" |
| gpa | decimal(5,2) | 90.59 |
| period_text | string | "2020 – 2025" |
| is_published | boolean | |

### education_projects
مشروع التخرج وأي مشاريع جامعية ثانية.
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| education_id | FK → education | |
| project_id | FK → projects nullable | يربط بالمشروع لو موجود في قسم المشاريع |
| name | string | |
| tag_ar / tag_en | string | "Graduation project · 2025" |
| text_ar / text_en | text | |
| sort_order | unsigned int | |

### certificates
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| name | string | |
| issuer | string | |
| year_text | string nullable | نص لأنه ممكن يكون فترة |
| sort_order | unsigned int | |
| is_published | boolean | |

## المهارات والتقنيات

### technologies
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| name | string UNIQUE | تتكتب بنفس الشكل في العربي والإنجليزي |
| category | enum: backend, ai, frontend, data, tools | |
| show_in_skills | boolean | يظهر في قسم المهارات |
| sort_order | unsigned int | |

### project_technology (pivot)
| العمود | النوع |
|---|---|
| project_id | FK → projects |
| technology_id | FK → technologies |
| sort_order | unsigned int |

الترتيب في الـ pivot مهم، لأن أول تقنية هي اللي تظهر بلون مميز.

### experience_technology (pivot)
| العمود | النوع |
|---|---|
| experience_id | FK → experiences |
| technology_id | FK → technologies |
| sort_order | unsigned int |

### languages
| العمود | النوع |
|---|---|
| id | bigint PK |
| name_ar / name_en | string |
| level_ar / level_en | string |
| sort_order | unsigned int |

## Testimonials والتواصل

### testimonials
| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| name | string | |
| role_ar / role_en | string | |
| text_ar / text_en | text | |
| is_sample | boolean | placeholder لحد ما يجي كلام حقيقي |
| is_published | boolean | |
| sort_order | unsigned int | |

البطاقات الفاضية (`empty: true`) في الكود مش لازم تتخزن، لأنها تظهر تلقائياً لما يكون عدد الـ testimonials المنشورة أقل من الحد.

### contact_messages (اختياري)
الفورم الحالي بيفتح الإيميل بس. الجدول ده لازم بس لو حبيت تحفظ الرسائل في الداتا بيز.
| العمود | النوع |
|---|---|
| id | bigint PK |
| name | string |
| email | string |
| message | text |
| read_at | timestamp nullable |
| timestamps | |

## ملخص الجداول

| الجدول | الغرض |
|---|---|
| profile | بيانات الصفحة الرئيسية والتواصل |
| about_paragraphs | قصة "My story" |
| about_facts | الحقائق السريعة |
| current_work | "What I am working on" |
| process_steps | خطوات قسم العملية |
| projects | المشاريع |
| project_points | الـ highlights والـ features |
| project_images | الصور الإضافية |
| experiences | الخبرات |
| experience_points | المهام لكل دور |
| experience_projects | المشاريع داخل كل دور |
| education | الدراسة |
| education_projects | مشاريع الدراسة |
| certificates | الشهادات |
| technologies | التقنيات والمهارات |
| project_technology | ربط المشاريع بالتقنيات |
| experience_technology | ربط الخبرات بالتقنيات |
| languages | اللغات |
| testimonials | الشهادات من الآخرين |
| contact_messages | الرسائل (اختياري) |
