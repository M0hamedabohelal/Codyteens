import { Unit, CumulativeExam } from '@/shared/types';

export const mockGrade3Units: Unit[] = [
  {
    id: 'g3-unit-1',
    gradeId: 'grade-3',
    semesterId: 'sem-1',
    unitNumber: 1,
    title: 'الوحدة الأولى: تحليل وتصميم النظم البرمجية وهندسة النظم',
    description: 'دورة حياة تطوير البرمجيات SDLC، مخططات تدفق البيانات DFD، وأسس تصميم النظم البرمجية وقواعد متطلبات المستخدمين.',
    order: 1,
    lessons: [
      {
        id: 'g3-u1-l1',
        unitId: 'g3-unit-1',
        lessonNumber: 1,
        title: 'دورة حياة تطوير البرمجيات (SDLC) ومراحلها',
        description: 'مراحل التخطيط، التحليل، التصميم، التنفيذ، الاختبار، والصيانة في المشاريع البرمجية الكبرى.',
        durationMinutes: 25,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '25:10',
        pdfUrl: '/materials/g3-u1-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - دورة حياة تطوير البرمجيات SDLC.pdf',
        pdfPages: 8,
        pdfSize: '2.4 MB',
        order: 1,
        questions: [
          {
            id: 'g3-q1-1',
            text: 'ما هي المرحلة التي يتم فيها جمع متطلبات المستخدمين وتحليل الجدوى في دورة SDLC؟',
            options: ['مرحلة التخطيط والتحليل (Analysis)', 'مرحلة الصيانة (Maintenance)', 'مرحلة كتابة الكود مباشرة', 'مرحلة التخلص من النظام'],
            correctOptionIndex: 0,
            explanation: 'مرحلة التحليل هي الأساس لجمع وتوثيق متطلبات النظام واحتياجات المستفيدين.'
          }
        ]
      },
      {
        id: 'g3-u1-l2',
        unitId: 'g3-unit-1',
        lessonNumber: 2,
        title: 'مخططات تدفق البيانات (Data Flow Diagrams - DFD)',
        description: 'الرموز القياسية للعمليات، مخازن البيانات، الكيانات الخارجية، وتدفق البيانات في النظام.',
        durationMinutes: 28,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '28:30',
        pdfUrl: '/materials/g3-u1-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - مخططات تدفق البيانات DFD.pdf',
        pdfPages: 9,
        pdfSize: '2.8 MB',
        order: 2,
        questions: [
          {
            id: 'g3-q1-2',
            text: 'ما الذي يمثله المستطيل المفتوح أو المتوازي في مخطط DFD؟',
            options: ['مخزن البيانات (Data Store)', 'العملية الحسابية', 'تدفق البيانات', 'الجهة الخارجية'],
            correctOptionIndex: 0,
            explanation: 'المستطيل المفتوح أو الخطين المتوازيين يمثلان مخزن البيانات الذي تحفظ فيه السجلات.'
          }
        ]
      },
      {
        id: 'g3-u1-l3',
        unitId: 'g3-unit-1',
        lessonNumber: 3,
        title: 'تصميم الواجهات وتجربة المستخدم (UI / UX Design)',
        description: 'مبادئ سهولة الاستخدام، تناسق العناصر، وإمكانية الوصول لذوي الاحتياجات الرقمية.',
        durationMinutes: 24,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '24:15',
        pdfUrl: '/materials/g3-u1-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - تصميم الواجهات وتجربة المستخدم.pdf',
        pdfPages: 7,
        pdfSize: '2.2 MB',
        order: 3,
        questions: [
          {
            id: 'g3-q1-3',
            text: 'ما الفرق بين واجهة المستخدم (UI) وتجربة المستخدم (UX)؟',
            options: [
              'الـ UI تركز على المظهر البصري والأزرار، بينما الـ UX تركز على سهولة وانسيابية التفاعل ورضا المستخدم',
              'لا يوجد أي فرق بينهما وهما نفس المصطلح',
              'الـ UX مخصصة للأجهزة القديمة فقط',
              'الـ UI هي لغة برمجة للشبكات'
            ],
            correctOptionIndex: 0,
            explanation: 'الـ UI تهتم بالمظهر والتصميم المرئي، والـ UX تهتم بشعور وتجربة المستخدم أثناء استخدام النظام.'
          }
        ]
      },
      {
        id: 'g3-u1-l4',
        unitId: 'g3-unit-1',
        lessonNumber: 4,
        title: 'اختبار جودة البرمجيات وتصحيح الأخطاء (Testing & QA)',
        description: 'أنواع الاختبارات (Unit Testing, Integration, System Testing)، واكتشاف الثغرات والأخطاء المنطقية.',
        durationMinutes: 26,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '26:40',
        pdfUrl: '/materials/g3-u1-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - اختبار جودة البرمجيات.pdf',
        pdfPages: 8,
        pdfSize: '2.5 MB',
        order: 4,
        questions: [
          {
            id: 'g3-q1-4',
            text: 'ما الهدف من إجراء اختبار الوحدات (Unit Testing) في البرمجيات؟',
            options: [
              'التحقق من صحة عمل كل جزء أو دالة برمجية مستقلة قبل دمجها',
              'بيع البرنامج للعملاء فوراً',
              'تدمير قاعدة البيانات',
              'تغيير ألوان شاشة التشغيل'
            ],
            correctOptionIndex: 0,
            explanation: 'اختبار الوحدات يركز على فحص المكونات الصغرى للبرنامج بشكل منفصل لضمان خلوها من الأخطاء.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g3-u1-ex-1',
        text: 'في أي مرحلة من مراحل دورة حياة تطوير البرمجيات تستهلك أطول فترة زمنية وتكلفة؟',
        options: ['مرحلة التشغيل والصيانة (Operation & Maintenance)', 'مرحلة اختيار الاسم', 'مرحلة الطباعة', 'مرحلة شراء الحواسيب'],
        correctOptionIndex: 0,
        explanation: 'مرحلة الصيانة والتشغيل تستمر طوال فترة حياة النظام وتستهلك النسبة الأكبر من الموارد.'
      }
    ]
  },
  {
    id: 'g3-unit-2',
    gradeId: 'grade-3',
    semesterId: 'sem-1',
    unitNumber: 2,
    title: 'الوحدة الثانية: هياكل البيانات المتقدمة وإدارة الخوارزميات',
    description: 'المصفوفات، القوائم المتصلة، المكدسات والطوابير، خوارزميات البحث والفرز، وتحليل الكفاءة وتعقيد الوقت.',
    order: 2,
    lessons: [
      {
        id: 'g3-u2-l1',
        unitId: 'g3-unit-2',
        lessonNumber: 1,
        title: 'المصفوفات والقوائم المتصلة (Arrays & Linked Lists)',
        description: 'تخزين العناصر في الذاكرة المتتالية مقابل التخزين الديناميكي بالعقد والمؤشرات.',
        durationMinutes: 27,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '27:20',
        pdfUrl: '/materials/g3-u2-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - المصفوفات والقوائم المتصلة.pdf',
        pdfPages: 8,
        pdfSize: '2.6 MB',
        order: 1,
        questions: [
          {
            id: 'g3-q2-1',
            text: 'ما هي الميزة الرئيسية للقائمة المتصلة (Linked List) مقارنة بالمصفوفة التقليدية؟',
            options: [
              'حجمها ديناميكي وسهولة إدراج وحذف العناصر بدون إعادة ترتيب الذاكرة',
              'أنها تستهلك ذاكرة أقل دائماً من المصفوفة',
              'أنها لا تستخدم مؤشرات في الذاكرة',
              'أنها تعمل بدون نظام تشغيل'
            ],
            correctOptionIndex: 0,
            explanation: 'القوائم المتصلة تنمو وتتقلص ديناميكياً بحسب الحاجة وتسهل عمليات الإضافة والحذف.'
          }
        ]
      },
      {
        id: 'g3-u2-l2',
        unitId: 'g3-unit-2',
        lessonNumber: 2,
        title: 'المكدسات (Stacks) والطوابير (Queues)',
        description: 'مبدأ LIFO للمكدس مقابل FIFO للطابور، وتطبيقاتهما في إدارة العمليات والتراجع (Undo).',
        durationMinutes: 29,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '29:05',
        pdfUrl: '/materials/g3-u2-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - المكدسات والطوابير.pdf',
        pdfPages: 9,
        pdfSize: '2.9 MB',
        order: 2,
        questions: [
          {
            id: 'g3-q2-2',
            text: 'ما هو المبدأ الذي يعمل به المكدس (Stack)؟',
            options: ['الداخل أخيراً يخرج أولاً (LIFO - Last In First Out)', 'الداخل أولاً يخرج أولاً (FIFO)', 'العناصر تخرج عشوائياً', 'لا تخرج العناصر أبداً'],
            correctOptionIndex: 0,
            explanation: 'المكدس يعمل بمبدأ LIFO حيث آخر عنصر أُضيف هو أول عنصر يتم سحبه (Pop).'
          }
        ]
      },
      {
        id: 'g3-u2-l3',
        unitId: 'g3-unit-2',
        lessonNumber: 3,
        title: 'خوارزميات البحث والفرز المتقدمة',
        description: 'البحث الثنائي (Binary Search)، خوارزمية الفرز السريع (Quick Sort) والفرز بالدمج (Merge Sort).',
        durationMinutes: 30,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '30:00',
        pdfUrl: '/materials/g3-u2-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - خوارزميات البحث والفرز.pdf',
        pdfPages: 9,
        pdfSize: '2.7 MB',
        order: 3,
        questions: [
          {
            id: 'g3-q2-3',
            text: 'ما هو الشرط الأساسي لإمكانية تطبيق خوارزمية البحث الثنائي (Binary Search)؟',
            options: [
              'أن تكون عناصر القائمة مرتبة مسبقاً (تصاعدياً أو تنازلياً)',
              'أن تحتوي القائمة على نصوص فقط دون أرقام',
              'أن تكون عناصر القائمة عشوائية تماماً',
              'أن يكون عدد العناصر زوجياً دائماً'
            ],
            correctOptionIndex: 0,
            explanation: 'البحث الثنائي يقسم القائمة المرتبة إلى نصفين في كل خطوة، لذا الترتيب المسبق شرط إلزامي.'
          }
        ]
      },
      {
        id: 'g3-u2-l4',
        unitId: 'g3-unit-2',
        lessonNumber: 4,
        title: 'الأشجار البيانية وجداول التجزئة (Trees & Hash Tables)',
        description: 'أشجار البحث الثنائية (BST)، دوال التجزئة وتطبيقاتها في قواعد البيانات ومحركات البحث.',
        durationMinutes: 28,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '28:15',
        pdfUrl: '/materials/g3-u2-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - الأشجار وجداول التجزئة.pdf',
        pdfPages: 8,
        pdfSize: '2.5 MB',
        order: 4,
        questions: [
          {
            id: 'g3-q2-4',
            text: 'ما الفائدة من جداول التجزئة (Hash Tables) في علوم الحاسب؟',
            options: [
              'الوصول الفوري للعناصر في زمن ثابت تقريباً O(1) باستخدام المفتاح',
              'إبطاء سرعة المعالجة',
              'إلغاء تخزين البيانات',
              'طباعة المستندات الورقية'
            ],
            correctOptionIndex: 0,
            explanation: 'جداول التجزئة تحول المفتاح إلى فهرس مباشر مما يتيح استرجاع البيانات بسرعة فائقة O(1).'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g3-u2-ex-1',
        text: 'أي بنية بيانات تستخدم في نظام إدارة طابور الطباعة (Print Queue) في نظام التشغيل؟',
        options: ['الطابور Queue (FIFO)', 'المكدس Stack', 'المصفوفة الثابتة فقط', 'الشجرة الثنائية'],
        correctOptionIndex: 0,
        explanation: 'طابور الطباعة يطبع المستندات بنفس ترتيب وصولها (الداخل أولاً يُطبع أولاً FIFO).'
      }
    ]
  },
  {
    id: 'g3-unit-3',
    gradeId: 'grade-3',
    semesterId: 'sem-1',
    unitNumber: 3,
    title: 'الوحدة الثالثة: أمن المعلومات، التشفير، والحوسبة السحابية',
    description: 'مبادئ التشفير، التوقيع الرقمي، حماية البيانات في السحابة، والبنية التحتية للأنظمة الحديثة.',
    order: 3,
    lessons: [
      {
        id: 'g3-u3-l1',
        unitId: 'g3-unit-3',
        lessonNumber: 1,
        title: 'مبادئ التشفير المتماثل وغير المتماثل (Cryptography)',
        description: 'المفتاح الخاص والمفتاح العام، خوارزميات AES و RSA، وبروتوكول HTTPS في تأمين الاتصالات.',
        durationMinutes: 26,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '26:30',
        pdfUrl: '/materials/g3-u3-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - مبادئ التشفير ونظم الحماية.pdf',
        pdfPages: 8,
        pdfSize: '2.4 MB',
        order: 1,
        questions: [
          {
            id: 'g3-q3-1',
            text: 'ما الفرق الرئيسي بين التشفير المتماثل (Symmetric) وغير المتماثل (Asymmetric)؟',
            options: [
              'المتماثل يستخدم نفس المفتاح للتشفير وفك التشفير، بينما غير المتماثل يستخدم زوجاً من المفاتيح (عام وخاص)',
              'المتماثل لا يستخدم أي مفاتيح',
              'غير المتماثل يستخدم كلمة مرور واحدة فقط',
              'لا يوجد فرق في آليات التشفير'
            ],
            correctOptionIndex: 0,
            explanation: 'التشفير غير المتماثل يعتمد على مفتاح عام للتشفير ومفتاح خاص سري لفك التشفير.'
          }
        ]
      },
      {
        id: 'g3-u3-l2',
        unitId: 'g3-unit-3',
        lessonNumber: 2,
        title: 'الشهادات الرقمية والتوقيع الإلكتروني',
        description: 'شهادات SSL/TLS، سلطات التصديق (CA)، وتأكيد صحة وهوية المواقع والوثائق الرقمية.',
        durationMinutes: 23,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '23:40',
        pdfUrl: '/materials/g3-u3-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - الشهادات الرقمية والتوقيع الإلكتروني.pdf',
        pdfPages: 7,
        pdfSize: '2.1 MB',
        order: 2,
        questions: [
          {
            id: 'g3-q3-2',
            text: 'ما وظيفة التوقيع الرقمي (Digital Signature)؟',
            options: [
              'إثبات هوية المرسل وضمان عدم تلاعب أي طرف بمحتوى الرسالة بعد إرسالها',
              'زيادة سرعة سرقة البيانات',
              'تغيير صيغة الملف إلى صورة',
              'حذف الحساب بعد دقيقة'
            ],
            correctOptionIndex: 0,
            explanation: 'التوقيع الرقمي يضمن سلامة البيانات (Integrity) وعدم الإنكار (Non-repudiation).'
          }
        ]
      },
      {
        id: 'g3-u3-l3',
        unitId: 'g3-unit-3',
        lessonNumber: 3,
        title: 'هندسة الحوسبة السحابية وخدمات الـ Microservices',
        description: 'نماذج IaaS و PaaS و SaaS، الحاويات (Containers)، وواجهات برمجة التطبيقات APIs.',
        durationMinutes: 28,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '28:10',
        pdfUrl: '/materials/g3-u3-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - الحوسبة السحابية والـ Microservices.pdf',
        pdfPages: 9,
        pdfSize: '2.8 MB',
        order: 3,
        questions: [
          {
            id: 'g3-q3-3',
            text: 'ما الذي تقدمه منصة كخدمة (PaaS - Platform as a Service) للمطورين؟',
            options: [
              'بيئة سحابية متكاملة لتطوير واختبار ونشر التطبيقات دون عناء إدارة البنية التحتية',
              'أجهزة حاسوب مكتبية فقط',
              'كابلات توصيل الشاشات',
              'طابعات مدرسية ملونة'
            ],
            correctOptionIndex: 0,
            explanation: 'نموذج PaaS يوفر للمطورين بيئة تشغيل وخوادم وقواعد بيانات جاهزة لتشغيل التطبيقات.'
          }
        ]
      },
      {
        id: 'g3-u3-l4',
        unitId: 'g3-unit-3',
        lessonNumber: 4,
        title: 'حوكمة البيانات وأمن الشبكات المتقدم',
        description: 'حماية البنية التحتية الحرجة، سياسات الاحتفاظ بالبيانات، والتصدي للهجمات السيبرانية DDoS.',
        durationMinutes: 25,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '25:50',
        pdfUrl: '/materials/g3-u3-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - حوكمة البيانات وأمن الشبكات.pdf',
        pdfPages: 8,
        pdfSize: '2.3 MB',
        order: 4,
        questions: [
          {
            id: 'g3-q3-4',
            text: 'ما هو هجوم حجب الخدمة الموزع (DDoS Attack)؟',
            options: [
              'إغراق خادم الويب بسيل هائل من الطلبات الوهمية من أجهزة متعددة لتعطيله عن خدمة المستخدمين',
              'تثبيت برنامج حماية جديد',
              'تسجيل طالب في مدرسة',
              'إصلاح أعطال لوحة المفاتيح'
            ],
            correctOptionIndex: 0,
            explanation: 'هجمات DDoS تهدف إلى إسقاط الخدمات عبر إرباك الخوادم بملايين الطلبات الخبيثة المتزامنة.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g3-u3-ex-1',
        text: 'ما هو البروتوكول الذي يضمن تشفير البيانات بين متصفح الطالب وموقع الامتحانات؟',
        options: ['بروتوكول HTTPS', 'بروتوكول HTTP غير المشفر', 'بروتوكول FTP البسيط', 'بروتوكول Telnet'],
        correctOptionIndex: 0,
        explanation: 'بروتوكول HTTPS يعتمد على طبقة TLS/SSL لتشفير حركة البيانات وحمايتها من التنصت.'
      }
    ]
  },
  {
    id: 'g3-unit-4',
    gradeId: 'grade-3',
    semesterId: 'sem-1',
    unitNumber: 4,
    title: 'الوحدة الرابعة: المراجعة النهائية ونماذج امتحانات التابلت الوزارية',
    description: 'نماذج امتحانات شاملة تحاكي أسئلة التابلت الوزارية، خرائط المفاهيم ونواتج التعلم المستهدفة.',
    order: 4,
    lessons: [
      {
        id: 'g3-u4-l1',
        unitId: 'g3-unit-4',
        lessonNumber: 1,
        title: 'نواتج التعلم وكتيب المفاهيم الشامل للثانوية العامة',
        description: 'مراجعة خرائط المفاهيم الأساسية، المصطلحات البرمجية، ومعايير تقييم أسئلة الفهم والتطبيق.',
        durationMinutes: 30,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '30:15',
        pdfUrl: '/materials/g3-u4-l1-summary.pdf',
        pdfTitle: 'ملخص الدرس الأول - كتيب المفاهيم الشامل للثانوية العامة.pdf',
        pdfPages: 12,
        pdfSize: '3.8 MB',
        order: 1,
        questions: [
          {
            id: 'g3-q4-1',
            text: 'كيف تصنف أسئلة امتحانات التابلت في مرحلة الثانوية العامة؟',
            options: [
              'تقيس مستويات التفكير العليا (الفهم، التطبيق، التحليل، وحل المشكلات) بدلاً من الحفظ المجرد',
              'تعتمد على الحفظ الحرفي للسطور دون فهم',
              'تتغير بناء على لون القلم',
              'لا ترتبط بالمنهج'
            ],
            correctOptionIndex: 0,
            explanation: 'التقويم التربوي الحديث يركز على قياس نواتج التعلم الحقيقية والقدرة على تطبيق المفاهيم برمجياً.'
          }
        ]
      },
      {
        id: 'g3-u4-l2',
        unitId: 'g3-unit-4',
        lessonNumber: 2,
        title: 'استراتيجيات حل أسئلة التفكير الناقد والمشكلات المركبة',
        description: 'تفكيك المسائل البرمجية المعقدة، تحليل مخرجات الأكواد، واستبعاد الخيارات الخاطئة.',
        durationMinutes: 28,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '28:40',
        pdfUrl: '/materials/g3-u4-l2-summary.pdf',
        pdfTitle: 'ملخص الدرس الثاني - استراتيجيات حل مشكلات التابلت.pdf',
        pdfPages: 9,
        pdfSize: '2.9 MB',
        order: 2,
        questions: [
          {
            id: 'g3-q4-2',
            text: 'ما هي أفضل استراتيجية عند مواجهة سؤال تتبع كود برمجي يحتوي على شروط وحلقات متعددة؟',
            options: [
              'استخدام جدول التتبع (Trace Table) لتسجيل قيم المتغيرات خطوة بخطوة',
              'اختيار الإجابة الأولى بالصدفة',
              'تخطي السؤال فوراً دون محاولة',
              'افتراض مخرجات عشوائية'
            ],
            correctOptionIndex: 0,
            explanation: 'جدول التتبع يساعد في محاكاة تنفيذ المعالج خطوة بخطوة وتفادي الأخطاء المنطقية.'
          }
        ]
      },
      {
        id: 'g3-u4-l3',
        unitId: 'g3-unit-4',
        lessonNumber: 3,
        title: 'النموذج الاسترشادي الوزاري الأول - محاكاة شاملة',
        description: 'حل ومناقشة تفصيلية للنموذج الاسترشادي الأول بنظام الاختيار من متعدد مع تعليل الإجابات.',
        durationMinutes: 32,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '32:00',
        pdfUrl: '/materials/g3-u4-l3-summary.pdf',
        pdfTitle: 'ملخص الدرس الثالث - النموذج الاسترشادي الأول وحلوله.pdf',
        pdfPages: 10,
        pdfSize: '3.1 MB',
        order: 3,
        questions: [
          {
            id: 'g3-q4-3',
            text: 'في نظام بنك أسئلة الوزارة، ما أهمية التغذية الراجعة الفورية بعد حل السؤال؟',
            options: [
              'معرفة سبب صحة أو خطأ الإجابة وتصحيح المفاهيم الخاطئة لدى الطالب',
              'إلغاء نتيجة الامتحان',
              'منع الطالب من الاستمرار',
              'إيقاف الاتصال بالسيرفر'
            ],
            correctOptionIndex: 0,
            explanation: 'التغذية الراجعة التوضيحية ترسخ الفهم وتعالج الفجوات التعليمية فوراً.'
          }
        ]
      },
      {
        id: 'g3-u4-l4',
        unitId: 'g3-unit-4',
        lessonNumber: 4,
        title: 'النموذج الاسترشادي الوزاري الثاني - مراجعة ليلة الامتحان',
        description: 'أهم التوقعات، الأسئلة الأكثر تكراراً، والوصايا الذهبية للتعامل مع شاشة امتحان التابلت الإلكتروني.',
        durationMinutes: 35,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        videoDuration: '35:20',
        pdfUrl: '/materials/g3-u4-l4-summary.pdf',
        pdfTitle: 'ملخص الدرس الرابع - مراجعة ليلة الامتحان والتوصيات النهائية.pdf',
        pdfPages: 11,
        pdfSize: '3.5 MB',
        order: 4,
        questions: [
          {
            id: 'g3-q4-4',
            text: 'ما هو الإجراء السليم إذا واجه الطالب بطئاً في تحميل أحد أسئلة التابلت أثناء الامتحان؟',
            options: [
              'التريث وعدم الضغط المتكرر على زر التحديث وإبلاغ أخصائي التطوير التكنولوجي باللجنة',
              'إغلاق التابلت وإلقائه',
              'الخروج من اللجنة دون تسليم',
              'إعادة ضبط المصنع للتابلت'
            ],
            correctOptionIndex: 0,
            explanation: 'الحفاظ على الهدوء والرجوع للدعم التكنولوجي في المدرسة يضمن حفظ إجابات الطالب بأمان.'
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g3-u4-ex-1',
        text: 'ما هي الخطة الأساسية لتحقيق الدرجة النهائية في مادة تكنولوجيا المعلومات والبرمجة؟',
        options: [
          'فهم نواتج التعلم وتطبيق الأكواد في المحرر العملي وحل بنك الأسئلة الشامل',
          'الاعتماد فقط على التوقعات اللحظية',
          'عدم فتح المنصة حتى صباح الامتحان',
          'مذاكرة العناوين الرئيسية فقط'
        ],
        correctOptionIndex: 0,
        explanation: 'الجمع بين الاستيعاب النظري والتطبيق العملي وحل الاختبارات هو السبيل الأمثل للتفوق.'
      }
    ]
  }
];

export const mockGrade3CumulativeExams: CumulativeExam[] = [
  {
    id: 'cum-exam-g3-1',
    gradeId: 'grade-3',
    semesterId: 'sem-1',
    title: 'امتحان نصف الفصل الدراسي التراكمي (الوحدتان 1 و 2)',
    description: 'اختبار نصف الفصل الدراسي في هندسة البرمجيات SDLC وهياكل البيانات والخوارزميات المتقدمة.',
    requiredUnitIds: ['g3-unit-1', 'g3-unit-2'],
    passingScorePercentage: 70,
    timeLimitMinutes: 25,
    afterUnitId: 'g3-unit-2',
    questions: [
      {
        id: 'g3-cum1-q-1',
        text: 'في هياكل البيانات، ما هو الهيكل الأنسب لمعالجة طلبات التراجع (Undo) في برامج معالجة النصوص؟',
        options: ['المكدس (Stack) بمبدأ LIFO', 'الطابور (Queue) بمبدأ FIFO', 'المصفوفة الثابتة', 'جدول التجزئة العشوائي'],
        correctOptionIndex: 0,
        explanation: 'المكدس يتيح التراجع عن آخر إجراء تم تنفيذه فوراً لأنه يعتمد على LIFO.'
      },
      {
        id: 'g3-cum1-q-2',
        text: 'أي من الرموز التالية في مخطط DFD يوضح الجهات التي تتلقى البيانات أو تقدمها دون معالجة داخلية؟',
        options: ['الكيان الخارجي (External Entity)', 'العملية (Process)', 'مخزن البيانات (Data Store)', 'تدفق البيانات (Data Flow)'],
        correctOptionIndex: 0,
        explanation: 'الكيان الخارجي يمثل مصدراً أو مستقراً للبيانات مثل الطالب أو البنك أو الإدارة.'
      }
    ]
  },
  {
    id: 'cum-exam-g3-final',
    gradeId: 'grade-3',
    semesterId: 'sem-1',
    title: 'الامتحان النهائي الشامل والمحاكي لامتحان التابلت (الصف الثالث الثانوي)',
    description: 'امتحان تجريبي كامل يحاكي ورقة امتحان شهادة إتمام الدراسة الثانوية العامة في تكنولوجيا المعلومات والبرمجة.',
    requiredUnitIds: ['g3-unit-1', 'g3-unit-2', 'g3-unit-3', 'g3-unit-4'],
    passingScorePercentage: 75,
    timeLimitMinutes: 35,
    afterUnitId: 'g3-unit-4',
    questions: [
      {
        id: 'g3-cumf-q-1',
        text: 'ما هي الفائدة الأمنية لاستخدام التشفير غير المتماثل (Public-Key Cryptography) في التجارة الإلكترونية؟',
        options: [
          'إمكانية إرسال مفتاح التشفير العام بأمان عبر شبكة الإنترنت دون الخوف من كشف المفتاح الخاص السري',
          'أنها تلغي الحاجة لاتصال الإنترنت',
          'أنها تجعل الأجهزة تعمل بنصف الطاقة',
          'أنها تمسح كلمات المرور القديمة'
        ],
        correctOptionIndex: 0,
        explanation: 'المفتاح العام يُنشر علناً للتشفير، ولا يستطيع فك التشفير سوى صاحب المفتاح الخاص المحمي.'
      },
      {
        id: 'g3-cumf-q-2',
        text: 'إذا كان لدينا قائمة مرتبة تضم 1024 عنصراً، فما هو أقصى عدد من المقارنات يحتاجه البحث الثنائي لإيجاد عنصر؟',
        options: ['10 مقارنات فقط (log2(1024) = 10)', '1024 مقارنة', '512 مقارنة', 'مقارنة واحدة دائماً'],
        correctOptionIndex: 0,
        explanation: 'التعقيد الزمني للبحث الثنائي هو O(log2 N)، وبما أن 2^10 = 1024، فإن أقصى عدد مقارنات هو 10 فقط.'
      }
    ]
  }
];
