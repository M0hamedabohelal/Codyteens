import { Unit, CumulativeExam } from '@/shared/types';

export const mockGrade1Units: Unit[] = [
  {
    id: 'g1-unit-1',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    unitNumber: 1,
    title: 'الوحدة الأولى: مدخل إلى تكنولوجيا المعلومات ونظم التشغيل والبرمجيات الحرة',
    description: 'التعرف على المفاهيم الأساسية لنظم التشغيل، البرمجيات مفتوحة المصدر، إدارة الملفات، ووسائط الحوسبة الرقمية.',
    order: 1,
    lessons: [
      {
        id: 'g1-u1-l1',
        unitId: 'g1-unit-1',
        lessonNumber: 1,
        title: 'مدخل إلى نظم التشغيل والبرمجيات مفتوحة المصدر',
        description: 'دور نظام التشغيل كحلقة وصل بين العتاد والمستخدم، والفرق بين البرمجيات مغلقة ومفتوحة المصدر (FOSS).',
        durationMinutes: 20,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '20:15',
        pdfUrl: '/materials/g1-u1-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - نظم التشغيل والبرمجيات مفتوحة المصدر.pdf',
        pdfPages: 6,
        pdfSize: '1.8 MB',
        order: 1,
        questions: [
          {
            id: 'g1-q1-1',
            text: 'ما هي الوظيفة الأساسية لنظام التشغيل (Operating System) في الحاسوب؟',
            options: [
              'إدارة المكونات المادية وتوفير واجهة تفاعل لتشغيل البرمجيات التطبيقية',
              'تصميم وتعديل الصور ومقاطع الفيديو فقط',
              'تصفح مواقع الإنترنت دون الحاجة لأجهزة مادية',
              'تزويد الحاسوب بالتيار الكهربائي المناسب'
            ],
            correctOptionIndex: 0,
            explanation: 'نظام التشغيل هو الوسيط الذي يتحكم بالعتاد ويوفر بيئة لتشغيل سائر البرامج والتطبيقات.'
          },
          {
            id: 'g1-q1-2',
            text: 'أي من البرمجيات التالية يُعد مثالاً على نظام تشغيل مفتوح المصدر (Open Source)؟',
            options: [
              'لينكس (Linux / Ubuntu)',
              'ويندوز (Microsoft Windows)',
              'ماك أو إس (macOS)',
              'أوفيس 365 (Microsoft Office)'
            ],
            correctOptionIndex: 0,
            explanation: 'توزيعات لينكس توفر شفرة المصدر مجاناً للمطورين والمستخدمين للتعديل وإعادة التوزيع.'
          },
          {
            id: 'g1-q1-3',
            text: 'ما هي الميزة الرئيسية للبرمجيات الحرة ومفتوحة المصدر؟',
            options: [
              'إتاحة كود المصدر البرمجي لإمكانية فحصه وتطويره ونشره بحرية',
              'أنها لا تحتوي على أي كود برمجي',
              'أنها تعمل بدون تثبيت نظام تشغيل',
              'أنها مخصصة فقط لعلماء الفضاء'
            ],
            correctOptionIndex: 0,
            explanation: 'البرمجيات الحرة ومفتوحة المصدر تمنح المستخدمين حرية فحص وتعديل وتطوير الكود البرمجي الأصلي.'
          }
        ]
      },
      {
        id: 'g1-u1-l2',
        unitId: 'g1-unit-1',
        lessonNumber: 2,
        title: 'إدارة وتأمين الملفات والمجلدات والحوسبة السحابية',
        description: 'الهيكل الشجري للملفات، الامتدادات، صلاحيات المستخدمين، والنسخ الاحتياطي عبر التخزين السحابي.',
        durationMinutes: 22,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '22:30',
        pdfUrl: '/materials/g1-u1-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - إدارة الملفات والحوسبة السحابية.pdf',
        pdfPages: 7,
        pdfSize: '2.1 MB',
        order: 2,
        questions: [
          {
            id: 'g1-q1-4',
            text: 'ما الذي يحدده امتداد الملف (File Extension) مثل .pdf أو .py أو .html؟',
            options: [
              'نوع الملف والبرنامج المناسب لفتحه وتشغيله',
              'سعر جهاز الكمبيوتر المستخدم',
              'سرعة الاتصال بالإنترنت',
              'عدد مستخدمي الملف في الشبكة'
            ],
            correctOptionIndex: 0,
            explanation: 'امتداد الملف هو ما يحدد صيغته ونوعه والبرنامج الافتراضي للتعامل معه.'
          },
          {
            id: 'g1-u1-l3',
            text: 'ما الهدف من استخدام خدمات التخزين السحابي (Cloud Storage) في التعليم؟',
            options: [
              'الوصول للملفات من أي جهاز ومشاركتها والاحتفاظ بنسخة احتياطية آمنة',
              'إلغاء الحاجة تماماً لذاكرة الحاسوب العشوائية RAM',
              'منع أي طالب من قراءة الملخصات',
              'إيقاف تحديثات نظام التشغيل'
            ],
            correctOptionIndex: 0,
            explanation: 'التخزين السحابي يوفر الأمان وإمكانية الوصول من أجهزة متعددة وتسهيل التعاون الدراسي.'
          }
        ]
      },
      {
        id: 'g1-u1-l3',
        unitId: 'g1-unit-1',
        lessonNumber: 3,
        title: 'أدوات معالجة الوسائط المتعددة (الصوت والصورة)',
        description: 'مبادئ الصور النقطية والمتجهة، دقة الألوان (Resolution)، وأدوات تحرير الوسائط المجانية.',
        durationMinutes: 25,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '25:00',
        pdfUrl: '/materials/g1-u1-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - أدوات معالجة الوسائط الرقمية.pdf',
        pdfPages: 8,
        pdfSize: '2.5 MB',
        order: 3,
        questions: [
          {
            id: 'g1-q1-5',
            text: 'ما هو برنامج تعديل الصور المجاني ومفتوح المصدر المعتمد في المنهج؟',
            options: [
              'برنامج GIMP',
              'برنامج الرسام فقط Paint',
              'محرر النصوص Notepad',
              'مشغل الفيديوهات VLC'
            ],
            correctOptionIndex: 0,
            explanation: 'برنامج GIMP هو البديل المفتوح المصدر والمجاني الرائد لتحرير وتصميم الصور ومعالجتها.'
          }
        ]
      },
      {
        id: 'g1-u1-l4',
        unitId: 'g1-unit-1',
        lessonNumber: 4,
        title: 'مبادئ شبكات الكمبيوتر ومشاركة الموارد',
        description: 'مفهوم الشبكة المحلية LAN والموسعة WAN، ومشاركة الملفات والطابعات عبر بيئة العمل المدرسية.',
        durationMinutes: 21,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '21:10',
        pdfUrl: '/materials/g1-u1-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - شبكات الكمبيوتر ومشاركة الموارد.pdf',
        pdfPages: 6,
        pdfSize: '1.9 MB',
        order: 4,
        questions: [
          {
            id: 'g1-q1-6',
            text: 'ما هي الشبكة المحلية LAN (Local Area Network)؟',
            options: [
              'شبكة تربط أجهزة في نطاق جغرافي محدود مثل معمل المدرسة أو المنزل',
              'شبكة تربط قارات ودول العالم بالكامل',
              'شبكة تعمل بدون أي أجهزة كمبيوتر',
              'شبكة مخصصة فقط للأقمار الصناعية'
            ],
            correctOptionIndex: 0,
            explanation: 'الشبكة المحلية LAN تغطي مساحة جغرافية محدودة كغرفة أو مبنى مدرسة.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g1-u1-ex-1',
        text: 'أي البرمجيات التالية تتيح للمستخدمين الاطلاع على الكود المصدري وتعديله؟',
        options: ['البرمجيات مفتوحة المصدر', 'البرمجيات مغلقة المصدر', 'البرمجيات الاحتكارية التجارية', 'نظم التشغيل المقفلة'],
        correctOptionIndex: 0,
        explanation: 'البرمجيات مفتوحة المصدر تنشر الكود المصدري مجاناً للجميع.'
      },
      {
        id: 'g1-u1-ex-2',
        text: 'ما الفائدة من مشاركة المجلدات عبر شبكة LAN في معمل المدرسة؟',
        options: ['تبادل الملفات التعليمية بين المعلم والطلاب دون وسائط خارجية', 'إغلاق معمل الكمبيوتر', 'حذف نظام التشغيل', 'زيادة حرارة المعالج'],
        correctOptionIndex: 0,
        explanation: 'المشاركة عبر الشبكة المحلية تسهل تبادل المواد التعليمية والتعاون بين الطلاب والمعلم.'
      }
    ]
  },
  {
    id: 'g1-unit-2',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    unitNumber: 2,
    title: 'الوحدة الثانية: التفكير الخوارزمي وأساسيات حل المشكلات البرمجية',
    description: 'مراحل حل المشكلات، رسم وتتبع خرائط التدفق البسيطة والمتفرعة والتكرارية، ومبادئ لغات البرمجة.',
    order: 2,
    lessons: [
      {
        id: 'g1-u2-l1',
        unitId: 'g1-unit-2',
        lessonNumber: 1,
        title: 'مفهوم المشكلة ومراحل التفكير الخوارزمي وحل المشكلات',
        description: 'التعريف الدقيق للمشكلة (Problem)، والخطوات الخمس المنهجية لحلها برمجياً.',
        durationMinutes: 24,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '24:20',
        pdfUrl: '/materials/g1-u2-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - مراحل حل المشكلات والتفكير الخوارزمي.pdf',
        pdfPages: 7,
        pdfSize: '2.0 MB',
        order: 1,
        questions: [
          {
            id: 'g1-q2-1',
            text: 'ما هي أولى خطوات حل أي مشكلة برمجياً بشكل علمي؟',
            options: [
              'تحديد المشكلة ومخرجاتها ومدخلاتها المطلوبة',
              'كتابة البرنامج فوراً بدون تفكير',
              'شراء جهاز حاسوب جديد',
              'إجراء اختبار نهائي للبرنامج'
            ],
            correctOptionIndex: 0,
            explanation: 'الخطوة الأولى الحتمية هي تحديد المدخلات والمخرجات وعمليات المعالجة المطلوبة بدقة.'
          }
        ]
      },
      {
        id: 'g1-u2-l2',
        unitId: 'g1-unit-2',
        lessonNumber: 2,
        title: 'خرائط التدفق البسيطة والمتسلسلة (Simple Flowcharts)',
        description: 'الرموز القياسية لخرائط التدفق (البداية/النهاية، الإدخال/الإخراج، المستطيل للمعالجة).',
        durationMinutes: 26,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '26:15',
        pdfUrl: '/materials/g1-u2-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - خرائط التدفق البسيطة.pdf',
        pdfPages: 8,
        pdfSize: '2.4 MB',
        order: 2,
        questions: [
          {
            id: 'g1-q2-2',
            text: 'ما هو الشكل الهندسي المستخدم لتمثيل عمليات الإدخال والإخراج في خريطة التدفق؟',
            options: ['متوازي الأضلاع (Parallelogram)', 'المستطيل', 'المعين', 'الشكل البيضاوي'],
            correctOptionIndex: 0,
            explanation: 'متوازي الأضلاع يُستخدم لعمليات الإدخال (Input / Read) والإخراج (Output / Print).'
          }
        ]
      },
      {
        id: 'g1-u2-l3',
        unitId: 'g1-unit-2',
        lessonNumber: 3,
        title: 'خرائط التدفق ذات التفرع واتخاذ القرار (Branching Flowcharts)',
        description: 'استخدام رمز المعين لاتخاذ القرارات والشروط المنطقية (If ... Then ... Else).',
        durationMinutes: 28,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '28:40',
        pdfUrl: '/materials/g1-u2-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - خرائط التدفق المتفرعة.pdf',
        pdfPages: 9,
        pdfSize: '2.7 MB',
        order: 3,
        questions: [
          {
            id: 'g1-q2-3',
            text: 'ما هو الرمز الهندسي المستخدم لاتخاذ القرار أو التفرع الشرطي؟',
            options: ['المعين (Diamond)', 'المستطيل', 'الدائرة', 'متوازي الأضلاع'],
            correctOptionIndex: 0,
            explanation: 'شكل المعين يحتوي على سؤال شرطي يخرج منه مساران (نعم Yes / لا No).'
          }
        ]
      },
      {
        id: 'g1-u2-l4',
        unitId: 'g1-unit-2',
        lessonNumber: 4,
        title: 'خرائط التدفق ذات التكرار والحلقات (Looping Flowcharts)',
        description: 'بناء العدادات (Counters)، وتكرار العمليات لطباعة سلاسل الأرقام وتجميع القيم.',
        durationMinutes: 25,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '25:30',
        pdfUrl: '/materials/g1-u2-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - خرائط التدفق التكرارية.pdf',
        pdfPages: 8,
        pdfSize: '2.3 MB',
        order: 4,
        questions: [
          {
            id: 'g1-q2-4',
            text: 'ما هو الغرض من المتغير المستخدم كـ "عداد" (Counter) في حلقة التكرار؟',
            options: [
              'تتبع عدد مرات تنفيذ الحلقة والتحكم في شرط التوقف',
              'تغيير لون خريطة التدفق',
              'تسجيل اسم المستخدم',
              'حساب حجم الشاشة'
            ],
            correctOptionIndex: 0,
            explanation: 'العداد يزيد أو ينقص بقيمة محددة في كل دورة ليضمن إنهاء الحلقة عند تحقق شرط التوقف.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g1-u2-ex-1',
        text: 'في خريطة تدفق لطباعة الأعداد من 1 إلى 3، كم مرة يتم فحص شرط التكرار؟',
        options: ['4 مرات (1، 2، 3 ثم القيمة 4 للخروج)', 'مرة واحدة فقط', '100 مرة', 'لا يتم فحصه مطلقاً'],
        correctOptionIndex: 0,
        explanation: 'يتم فحص الشرط للأعداد 1 و 2 و 3 وتنفذ الحلقة، ثم يُفحص عند القيمة 4 فيفشل ويخرج البرنامج.'
      }
    ]
  },
  {
    id: 'g1-unit-3',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    unitNumber: 3,
    title: 'الوحدة الثالثة: تصميم وتطوير صفحات الويب التفاعلية بلغة HTML',
    description: 'إنشاء صفحات الويب، البنية الهيكلية لكود HTML، تنسيق النصوص، إدراج الصور والوسائط، ونماذج البيانات.',
    order: 3,
    lessons: [
      {
        id: 'g1-u3-l1',
        unitId: 'g1-unit-3',
        lessonNumber: 1,
        title: 'المفاهيم الأساسية لشبكة الويب ومكونات صفحة الويب',
        description: 'الفرق بين صفحة الويب الساكنة والتفاعلية، دور المتصفح وخادم الويب ومفهوم الوسوم (Tags).',
        durationMinutes: 20,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '20:10',
        pdfUrl: '/materials/g1-u3-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - مدخل إلى تصميم مواقع الويب HTML.pdf',
        pdfPages: 6,
        pdfSize: '1.9 MB',
        order: 1,
        questions: [
          {
            id: 'g1-q3-1',
            text: 'ما هي اللغة الأساسية المستخدمة في إنشاء وتحديد هيكل صفحات الويب؟',
            options: ['لغة HTML', 'لغة Assembly', 'لغة C++', 'نظام التشغيل BIOS'],
            correctOptionIndex: 0,
            explanation: 'لغة HTML (HyperText Markup Language) هي لغة التوصيف القياسية لهيكلة صفحات الويب.'
          }
        ]
      },
      {
        id: 'g1-u3-l2',
        unitId: 'g1-unit-3',
        lessonNumber: 2,
        title: 'الهيكل البنائي لصفحة HTML وتنسيق النصوص والقوائم',
        description: 'وسوم html و head و body، العناوين h1-h6، والفقرات والقوائم المرتبة وغير المرتبة.',
        durationMinutes: 23,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '23:45',
        pdfUrl: '/materials/g1-u3-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - هيكل الصفحة وتنسيق النصوص.pdf',
        pdfPages: 7,
        pdfSize: '2.2 MB',
        order: 2,
        questions: [
          {
            id: 'g1-q3-2',
            text: 'أين يتم وضع المحتوى المرئي لصفحة الويب (مثل النصوص والصور والجداول) داخل كود HTML؟',
            options: ['داخل وسم <body> ... </body>', 'داخل وسم <head> ... </head>', 'خارج وسم <html>', 'في شريط العنوان فقط'],
            correctOptionIndex: 0,
            explanation: 'وسم body هو الذي يحتوي على كافة العناصر والمحتويات المرئية للمستخدم في المتصفح.'
          }
        ]
      },
      {
        id: 'g1-u3-l3',
        unitId: 'g1-unit-3',
        lessonNumber: 3,
        title: 'إدراج الصور والملفات الصوتية والروابط التشعبية',
        description: 'وسم <img> وسم <a> للروابط، وسم <audio> و <video> لدمج الوسائط في الموقع.',
        durationMinutes: 25,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '25:20',
        pdfUrl: '/materials/g1-u3-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - إدراج الوسائط والروابط التشعبية.pdf',
        pdfPages: 8,
        pdfSize: '2.5 MB',
        order: 3,
        questions: [
          {
            id: 'g1-q3-3',
            text: 'ما هي الخاصية (Attribute) المستخدمة مع وسم <img> لتحديد مسار ملف الصورة؟',
            options: ['خاصية src', 'خاصية href', 'خاصية link', 'خاصية type'],
            correctOptionIndex: 0,
            explanation: 'الخاصية src (source) تحدد مسار ملف الصورة المراد عرضه.'
          }
        ]
      },
      {
        id: 'g1-u3-l4',
        unitId: 'g1-unit-3',
        lessonNumber: 4,
        title: 'تصميم نماذج الإدخال واستمارات تسجيل البيانات (Forms)',
        description: 'وسم <form>، عناصر <input> لنصوص وكلمات المرور وخيارات الاختيار وأزرار الإرسال.',
        durationMinutes: 27,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '27:10',
        pdfUrl: '/materials/g1-u3-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - تصميم النماذج Forms.pdf',
        pdfPages: 8,
        pdfSize: '2.6 MB',
        order: 4,
        questions: [
          {
            id: 'g1-q3-4',
            text: 'أي نوع من أنواع عناصر الإدخال يُستخدم لإخفاء الحروف أثناء إدخال كلمة المرور؟',
            options: ['input type="password"', 'input type="text"', 'input type="radio"', 'input type="checkbox"'],
            correctOptionIndex: 0,
            explanation: 'النوع password يُخفي الحروف المدخلة ويستبدلها بنقاط أو نجوم لحماية الخصوصية.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g1-u3-ex-1',
        text: 'ما هو الوسم المستخدم لإنشاء ارتباط تشعبي (Hyperlink) ينقل المستخدم لصفحة أخرى؟',
        options: ['الوسم <a href="...">', 'الوسم <link src="...">', 'الوسم <p>', 'الوسم <h1>'],
        correctOptionIndex: 0,
        explanation: 'الوسم <a> مع الخاصية href هو الوسم القياسي للروابط التشعبية.'
      }
    ]
  },
  {
    id: 'g1-unit-4',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    unitNumber: 4,
    title: 'الوحدة الرابعة: الأمن الرقمي، الأخلاقيات السيبرانية، ومستقبل التكنولوجيا',
    description: 'حماية البيانات الشخصية، تجنب التهديدات الإلكترونية، حقوق الملكية الفكرية، والاستخدام الآمن للإنترنت.',
    order: 4,
    lessons: [
      {
        id: 'g1-u4-l1',
        unitId: 'g1-unit-4',
        lessonNumber: 1,
        title: 'التهديدات الإلكترونية الشائعة وبرمجيات الحماية',
        description: 'الفيروسات، برامج التجسس، التصيد الاحتيالي (Phishing)، وطرق الحماية بواسطة الجدار الناري.',
        durationMinutes: 21,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '21:30',
        pdfUrl: '/materials/g1-u4-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - التهديدات الإلكترونية والحماية.pdf',
        pdfPages: 6,
        pdfSize: '1.9 MB',
        order: 1,
        questions: [
          {
            id: 'g1-q4-1',
            text: 'ما هو أسلوب التصيد الاحتيالي (Phishing)؟',
            options: [
              'رسائل أو صفحات وهمية خادعة تحاكي جهات رسمية لسرقة بيانات الدخول وأرقام الحسابات',
              'برنامج لتسريع تشغيل الألعاب',
              'كابل لتوصيل الشاشة بالحاسوب',
              'تحديث رسمي لنظام التشغيل'
            ],
            correctOptionIndex: 0,
            explanation: 'التصيد الاحتيالي هو وسيلة خداع شائعة لمحاولة استدراج المستخدم للإفصاح عن بياناته السرية.'
          }
        ]
      },
      {
        id: 'g1-u4-l2',
        unitId: 'g1-unit-4',
        lessonNumber: 2,
        title: 'الاستخدام الآمن والأخلاقي لشبكة الإنترنت',
        description: 'قواعد المواطنة الرقمية، حماية الهوية الرقمية، وتجنب التنمر الإلكتروني (Cyberbullying).',
        durationMinutes: 20,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '20:45',
        pdfUrl: '/materials/g1-u4-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - المواطنة الرقمية والأمان الإلكتروني.pdf',
        pdfPages: 6,
        pdfSize: '1.8 MB',
        order: 2,
        questions: [
          {
            id: 'g1-q4-2',
            text: 'أي من الممارسات التالية يُعد سلوكاً صحيحاً للمواطنة الرقمية الآمنة؟',
            options: [
              'استخدام كلمات مرور قوية ومتنوعة وعدم مشاركتها مع الغرباء',
              'نشر كلمات المرور الشخصية على مواقع التواصل',
              'الضغط على أي رابط مجهول المصدر في الرسائل',
              'إلغاء برامج مكافحة الفيروسات'
            ],
            correctOptionIndex: 0,
            explanation: 'استخدام كلمات مرور قوية وحماية الخصوصية من أهم ركائز الأمان الرقمي.'
          }
        ]
      },
      {
        id: 'g1-u4-l3',
        unitId: 'g1-unit-4',
        lessonNumber: 3,
        title: 'حقوق الملكية الفكرية وتراخيص البرمجيات الرقمية',
        description: 'قوانين حماية حقوق المبدعين، المشاع الإبداعي (Creative Commons)، والقرصنة البرمجية.',
        durationMinutes: 22,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '22:15',
        pdfUrl: '/materials/g1-u4-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - الملكية الفكرية والتراخيص.pdf',
        pdfPages: 7,
        pdfSize: '2.1 MB',
        order: 3,
        questions: [
          {
            id: 'g1-q4-3',
            text: 'ما معنى الملكية الفكرية للبرمجيات والمصنفات الرقمية؟',
            options: [
              'حقوق قانونية حصرية تمنح للمؤلف والمطور لحماية نتاجه الفكري والإبداعي',
              'أنه يحق لأي شخص بيع برامج الآخرين دون إذنهم',
              'إلزام المستخدمين بحذف برامجهم كل أسبوع',
              'لا توجد أي حقوق في الفضاء الرقمي'
            ],
            correctOptionIndex: 0,
            explanation: 'الملكية الفكرية تحمي حقوق المبرمجين والمؤلفين وتمنع التعدي أو الاستخدام غير القانوني.'
          }
        ]
      },
      {
        id: 'g1-u4-l4',
        unitId: 'g1-unit-4',
        lessonNumber: 4,
        title: 'مقدمة في أدوات الذكاء الاصطناعي والمسؤولية الرقمية',
        description: 'مفهوم الذكاء الاصطناعي، تطبيقاته في التعليم والطب، والأخلاقيات المرتبطة به.',
        durationMinutes: 24,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '24:00',
        pdfUrl: '/materials/g1-u4-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - الذكاء الاصطناعي والمسؤولية الرقمية.pdf',
        pdfPages: 7,
        pdfSize: '2.2 MB',
        order: 4,
        questions: [
          {
            id: 'g1-q4-4',
            text: 'كيف يجب على الطالب استخدام أدوات الذكاء الاصطناعي في الدراسة؟',
            options: [
              'كمساعد ذكي لشرح وتوضيح المفاهيم وتعميق الفهم مع التحقق من صحة المعلومات',
              'لنسخ الأبحاث بالكامل دون قراءة أو فهم',
              'لحذف الواجبات المدرسية',
              'لمهاجمة مواقع المدارس'
            ],
            correctOptionIndex: 0,
            explanation: 'الذكاء الاصطناعي أداة تمكينية يجب استخدامها بمسؤولية لدعم التعلم والتفكير النقدي.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g1-u4-ex-1',
        text: 'ما هي الوسيلة الأساسية للحفاظ على بياناتك الهامة من الضياع في حال تلف الحاسوب؟',
        options: [
          'الاحتفاظ بنسخ احتياطية دورية (Backup) على وسائط خارجية أو خدمات سحابية',
          'عدم إغلاق جهاز الكمبيوتر نهائياً',
          'تغيير شاشة الحاسوب يومياً',
          'طباعة جميع الصور على ورق فقط'
        ],
        correctOptionIndex: 0,
        explanation: 'النسخ الاحتياطي المنتظم يضمن استرجاع البيانات بأمان عند حدوث أي عطل طارئ.'
      }
    ]
  }
];

export const mockGrade1CumulativeExams: CumulativeExam[] = [
  {
    id: 'cum-exam-g1-1',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    title: 'امتحان نصف الفصل الدراسي التراكمي (الوحدتان 1 و 2)',
    description: 'اختبار نصف الفصل الدراسي التراكمي الشامل لنظم التشغيل، البرمجيات الحرة، وحل المشكلات وخرائط التدفق.',
    requiredUnitIds: ['g1-unit-1', 'g1-unit-2'],
    passingScorePercentage: 70,
    timeLimitMinutes: 20,
    afterUnitId: 'g1-unit-2',
    questions: [
      {
        id: 'g1-cum1-q-1',
        text: 'في خريطة التدفق، ما هو الشكل المستخدم لعمليات الإدخال مثل قراءة قيمة المتغير X؟',
        options: ['متوازي الأضلاع', 'المستطيل', 'المعين', 'الشكل البيضاوي'],
        correctOptionIndex: 0,
        explanation: 'متوازي الأضلاع هو الرمز المخصص لعمليات الإدخال والإخراج.'
      },
      {
        id: 'g1-cum1-q-2',
        text: 'أي من الأنظمة التالية يُعد نظام تشغيل مجاني ومفتوح المصدر؟',
        options: ['Ubuntu Linux', 'Microsoft Windows', 'macOS', 'iOS'],
        correctOptionIndex: 0,
        explanation: 'توزيعة أوبونتو مبنية على نواة لينكس المفتوحة المصدر بالكامل.'
      },
      {
        id: 'g1-cum1-q-3',
        text: 'عند رسم خريطة تدفق لتحديد هل الطالب ناجح أم راسب، ما هو الرمز المستخدم للمقارنة؟',
        options: ['المعين (رمز اتخاذ القرار)', 'المستطيل (رمز المعالجة)', 'الدائرة (رمز الرابط)', 'متوازي الأضلاع'],
        correctOptionIndex: 0,
        explanation: 'رمز المعين يحتوي على المقارنة الشرطية (مثلاً Degree >= 50).'
      }
    ]
  },
  {
    id: 'cum-exam-g1-final',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    title: 'الامتحان الشامل والنهائي لنواتج التعلم (الصف الأول الثانوي)',
    description: 'امتحان إلكتروني شامل ومحاكي لأسئلة التابلت الوزارية يغطي كافة الوحدات الأربع للفصل الدراسي الأول.',
    requiredUnitIds: ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4'],
    passingScorePercentage: 75,
    timeLimitMinutes: 30,
    afterUnitId: 'g1-unit-4',
    questions: [
      {
        id: 'g1-cumf-q-1',
        text: 'ما هو الوسم الذي ينشئ فقرة نصية داخل صفحة الويب في كود HTML؟',
        options: ['الوسم <p> ... </p>', 'الوسم <h1> ... </h1>', 'الوسم <body>', 'الوسم <title>'],
        correctOptionIndex: 0,
        explanation: 'الوسم <p> يرمز للفقرة (Paragraph) في HTML.'
      },
      {
        id: 'g1-cumf-q-2',
        text: 'ما هي أهم قاعدة لحماية الحساب المدرسي الموحد من الاختراق؟',
        options: [
          'استخدام كلمة مرور قوية وغير متوقعة وتفعيل المصادقة الثنائية وعدم مشاركتها',
          'كتابة كلمة المرور على غلاف التابلت',
          'استخدام اسم الطالب وتاريخ ميلاده ككلمة مرور بسيطة',
          'إلغاء قفل الشاشة تماماً'
        ],
        correctOptionIndex: 0,
        explanation: 'كلمة المرور القوية والمصادقة الثنائية هي خط الدفاع الأول ضد التهديدات الإلكترونية.'
      },
      {
        id: 'g1-cumf-q-3',
        text: 'ما هي النتيجة النهائية لخريطة تدفق تبدأ بـ X = 1 وتزيد X بمقدار 2 حتى تصبح X > 5 ثم تطبع X؟',
        options: ['7', '5', '3', '1'],
        correctOptionIndex: 0,
        explanation: 'القيم تتوالى: X=1 ثم 3 ثم 5 ثم 7 (عندها 7 > 5 فيتوقف التكرار ويطبع 7).'
      }
    ]
  }
];
