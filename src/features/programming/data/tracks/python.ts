import type { ProgrammingLanguage } from "@/shared/types";

export const pythonTrack: ProgrammingLanguage = {
    id: 'python',
    name: 'Python',
    nameAr: 'Python',
    description: 'لغة برمجة عصرية، سهلة التعلم وواسعة الانتشار في علوم البيانات، الذكاء الاصطناعي، وبناء التطبيقات المتقدمة.',
    gradeId: 'grade-2',
    termId: 'all',
    topics: [
      {
        id: 'py-top-1',
        languageId: 'python',
        topicNumber: 1,
        title: 'المتغيرات وأنواع البيانات والعمليات الأساسية',
        titleAr: 'المتغيرات وأنواع البيانات الأساسية',
        description: 'فهم مفهوم المتغير، قواعد التسمية، الأنواع الأساسية (نصوص، أعداد صحيحة، أعداد عشرية، بوليان)، والمدخلات والمخرجات.',
        durationMinutes: 45,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 1,
        codeSnippet: `# تعريف المتغيرات بأنواع بيانات مختلفة
student_name = "أحمد مصطفى"       # نص (String)
student_grade = 2                # عدد صحيح (Integer)
exam_score = 94.5                # عدد عشري (Float)
is_enrolled = True               # قيمة منطقية (Boolean)

# طباعة مخرجات منسقة
print("مرحباً بك يا:", student_name)
print(f"الصف الدراسي: {student_grade} الثانوي | النتيجة: {exam_score}%")

# حساب المجموع مع درجة إضافية
final_score = exam_score + 3.0
print("النتيجة بعد النشاط الإضافي:", final_score)`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-1-1',
            title: '1. ما هو المتغير في لغة Python؟',
            body: 'المتغير هو مساحة محجوزة في ذاكرة الحاسوب (RAM) لتخزين قيمة معينة تحت اسم محدد، ليتمكن البرنامج من قراءتها وتعديلها أثناء التشغيل.',
            tip: 'في Python، لا تحتاج لتحديد نوع المتغير مسبقاً (Dynamic Typing)، فالمفسر يكتشف نوع البيانات تلقائياً.'
          },
          {
            id: 'sec-1-2',
            title: '2. قواعد تسمية المتغيرات في Python',
            body: 'يجب أن يبدأ اسم المتغير بحرف أو شرطة سفلية (_) ولا يجوز أن يبدأ برقم. كما لا يُسمح باستخدام الكلمات المحجوزة مثل if, while, for.',
            codeSnippet: `# أسماء صحيحة:
total_score = 100
_counter = 0
student1 = "علي"

# أسماء غير صحيحة (تسبب SyntaxError):
# 1student = "علي"
# class = "مدرسة"`
          },
          {
            id: 'sec-1-3',
            title: '3. قراءة المدخلات من المستخدم (input)',
            body: 'تُرجع دالة input() قيمة نصية (string) دائماً، لذا يلزم تحويلها إلى int() أو float() عند إجراء عمليات حسابية.',
            codeSnippet: `user_age = int(input("أدخل عمرك: "))
next_year_age = user_age + 1
print("عمرك في العام القادم سيكون:", next_year_age)`
          }
        ],
        questions: [
          {
            id: 'q-py-1-1',
            text: 'ما هو نوع البيانات الناتج من التعبير البرمجي: type(15.5) في Python؟',
            options: [
              '<class "int">',
              '<class "float">',
              '<class "str">',
              '<class "bool">'
            ],
          },
          {
            id: 'q-py-1-2',
            text: 'ما ناتج تنفيذ الكود التالي: print("10" + "20")؟',
            options: [
              '30',
              '1020',
              'خطأ (TypeError)',
              '10 20'
            ],
          },
          {
            id: 'q-py-1-3',
            text: 'أي من الأسماء التالية يُعد اسماً غير صالح لمتغير في Python؟',
            options: [
              'student_age',
              '_total',
              '2nd_exam',
              'maxScore'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-1-1',
            text: 'أسئلة تراكمية (الموضوع 1): إذا كان x = 7 و y = 2، فما ناتج القسمة الصحيحة x // y في Python؟',
            options: [
              '3.5',
              '3',
              '1',
              '14'
            ],
          },
          {
            id: 'cum-py-1-2',
            text: 'ما هو ناتج التعبير: str(50) * 3 في Python؟',
            options: [
              '150',
              '"505050"',
              'خطأ في نوع البيانات',
              '"150"'
            ],
          }
        ]
      },
      {
        id: 'py-top-2',
        languageId: 'python',
        topicNumber: 2,
        title: 'الجمل الشرطية والتحكم في مسار البرنامج (Conditions)',
        titleAr: 'الجمل الشرطية والقرارات البرمجية',
        description: 'اتخاذ القرارات باستخدام if, elif, else، المعاملات المنطقية (and, or, not)، ومعاملات المقارنة والشروط المتداخلة.',
        durationMinutes: 50,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 2,
        codeSnippet: `score = 85

# تقييم التقدير الدراسي للطالب
if score >= 90:
    grade = "ممتاز مرتفع (A+)"
elif score >= 80:
    grade = "جيد جداً (B+)"
elif score >= 65:
    grade = "جيد (C)"
elif score >= 50:
    grade = "مقبول (D)"
else:
    grade = "راسب (F)"

print(f"درجة الطالب: {score} | التقدير: {grade}")`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-2-1',
            title: '1. بنية الجملة الشرطية if في Python',
            body: 'تعتمد لغة Python على المسافات البادئة (Indentation) بدلاً من الأقواس المعقوفة لتحديد كتلة الكود التابعة للشرط.',
            tip: 'المسافة البادئة القياسية في Python هي 4 مسافات، ويؤدي خلط المسافات مع علامات Tab لحدوث IndentationError.'
          },
          {
            id: 'sec-2-2',
            title: '2. المعاملات المنطقية (Logical Operators)',
            body: 'تستخدم and عندما يجب تحقق كافة الشروط، و or عند كفاية تحقق شرط واحد على الأقل، و not لعكس القيمة المنطقية.',
            codeSnippet: `age = 16
has_id = True

if age >= 16 and has_id:
    print("يحق للطالب استخراج استمارة الثانوية العامة")
else:
    print("يرجى استيفاء الشروط أولاً")`
          },
          {
            id: 'sec-2-3',
            title: '3. استخدام التعبير الشرطي المختصر (Ternary Operator)',
            body: 'يمكن كتابة شرط بسيط في سطر واحد لتحديد قيمة متغير.',
            codeSnippet: `status = "ناجح" if score >= 50 else "راسب"`
          }
        ],
        questions: [
          {
            id: 'q-py-2-1',
            text: 'ما هي الكلمة المحجوزة المستخدمة لفحص شروط بديلة متعددة بعد جملة if الأولى؟',
            options: [
              'else if',
              'elif',
              'then',
              'switch'
            ],
          },
          {
            id: 'q-py-2-2',
            text: 'ما ناتج تنفيذ: (5 > 2) and not (3 == 4)؟',
            options: [
              'True',
              'False',
              'None',
              'SyntaxError'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-2-1',
            text: 'أسئلة تراكمية (الموضوعات 1–2): إذا كانت x = "100" و y = 50، فما ناتج الكود: if int(x) > y: print("أكبر")؟',
            options: [
              'أكبر',
              'لا يطبع شيئاً',
              'TypeError',
              'أصغر'
            ],
          },
          {
            id: 'cum-py-2-2',
            text: 'أسئلة تراكمية (الموضوعات 1–2): ما هو الخطأ في السطر: if score = 100:؟',
            options: [
              'استخدام معامل الإسناد = بدلاً من معامل المقارنة ==',
              'عدم كتابة علامة الدولار قبل score',
              'غياب كلمة then',
              'لا يوجد خطأ'
            ],
          }
        ]
      },
      {
        id: 'py-top-3',
        languageId: 'python',
        topicNumber: 3,
        title: 'الحلقات والتكرار المنطقي (Loops and Iteration)',
        titleAr: 'حلقات التكرار (for و while)',
        description: 'التكرار بعداد محدد باستخدام for ودالة range()، والتكرار المشروط باستخدام while، والتحكم بالتدفق عبر break و continue.',
        durationMinutes: 55,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 3,
        codeSnippet: `# حساب مجموع الأعداد الزوجية من 2 إلى 20
total_even = 0
for num in range(2, 21, 2):
    total_even += num
    print(f"إضافة {num} -> المجموع التراكمي: {total_even}")

print(f"المجموع النهائي للأعداد الزوجية = {total_even}")`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-3-1',
            title: '1. حلقة التكرار for ودالة range()',
            body: 'تُستخدم دالة range(start, stop, step) لتوليد متتالية أرقام، حيث لا يدخل الرقم stop ضمن المتتالية.',
            tip: 'إذا استدعيت range(5) فقط، فإنها تولد الأرقام: 0، 1، 2، 3، 4.'
          },
          {
            id: 'sec-3-2',
            title: '2. حلقة التكرار المشروط while',
            body: 'تستمر حلقة while في التنفيذ طالما أن الشرط المعطى صواب (True)، وتتوقف فور أن يصبح خطأ.',
            codeSnippet: `attempts = 3
while attempts > 0:
    print(f"المحاولات المتبقية للاختبار: {attempts}")
    attempts -= 1`
          },
          {
            id: 'sec-3-3',
            title: '3. استخدام break و continue',
            body: 'أمر break ينهي التكرار ويخرج فوراً من الحلقة، بينما continue يتخطى الدورة الحالية وينتقل مباشرة للدورة التالية.',
            codeSnippet: `for i in range(1, 6):
    if i == 3:
        continue  # تخطي الرقم 3
    print("الرقم:", i)`
          }
        ],
        questions: [
          {
            id: 'q-py-3-1',
            text: 'كم مرة ستطبع عبارة "مرحباً" في الكود: for i in range(1, 6): print("مرحباً")؟',
            options: [
              '6 مرات',
              '5 مرات',
              '4 مرات',
              'مرة واحدة'
            ],
          },
          {
            id: 'q-py-3-2',
            text: 'ماذا يحدث إذا نسيت تحديث المتغير الشرطي في حلقة while؟',
            options: [
              'يتوقف البرنامج مع خطأ نحوي فوراً',
              'يدخل البرنامج في حلقة تكرار لا نهائية (Infinite Loop)',
              'يقوم بحذف الملفات تلقائياً',
              'يتحول المتغير إلى نص'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-3-1',
            text: 'أسئلة تراكمية (الموضوعات 1–3): ما قيمة count بعد تنفيذ الكود:\ncount = 0\nfor x in [10, 20, 30]:\n    if x > 15:\n        count += 1',
            options: [
              '1',
              '2',
              '3',
              '0'
            ],
          },
          {
            id: 'cum-py-3-2',
            text: 'أسئلة تراكمية (الموضوعات 1–3): أي من الأوامر التالية يوقف الحلقة فور العثور على اسم الطالب المطلوب؟',
            options: [
              'exit()',
              'break',
              'continue',
              'pass'
            ],
          }
        ]
      },
      {
        id: 'py-top-4',
        languageId: 'python',
        topicNumber: 4,
        title: 'الدوال البرمجية وإعادة استخدام الكود (Functions)',
        titleAr: 'الدوال البرمجية (Functions)',
        description: 'بناء الدوال باستخدام def، المعاملات والوسائط (Parameters & Arguments)، القيم المعادة return، والنطاق المحلي والعام Scope.',
        durationMinutes: 60,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 4,
        codeSnippet: `def calculate_final_grade(exam_score, homework_score, attendance=10):
    """
    دالة لحساب المجموع النهائي مع تقييم الحضور
    """
    total = (exam_score * 0.7) + (homework_score * 0.2) + attendance
    return round(total, 2)

# استدعاء الدالة لطالبين مختلفين
student_1 = calculate_final_grade(85, 90)
student_2 = calculate_final_grade(95, 100, attendance=10)

print("مجموع الطالب الأول:", student_1)
print("مجموع الطالب الثاني:", student_2)`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-4-1',
            title: '1. مقدمة إلى الدوال (Introduction to Functions)',
            body: 'الدالة هي كتلة برمجية مستقلة ومنظمة تؤدي وظيفة واحدة محددة، تتيح إعادة استخدام الكود دون تكرار (DRY - Don’t Repeat Yourself).',
            tip: 'تبدأ كتابة الدالة بكلمة def متبوعة باسم الدالة وقوسين ونقطتين رأسيتين.'
          },
          {
            id: 'sec-4-2',
            title: '2. المعاملات والوسائط والقيم الافتراضية',
            body: 'المعاملات (Parameters) هي المتغيرات المعرفة في رأس الدالة، بينما الوسائط (Arguments) هي القيم الفعلية التي تُمرر عند استدعائها.',
            codeSnippet: `def greet(name, title="طالب"):
    print(f"أهلاً بك يا {title} {name}")

greet("أحمد")             # يستخدم القيمة الافتراضية
greet("سامي", "المهندس")  # يستبدل القيمة الافتراضية`
          },
          {
            id: 'sec-4-3',
            title: '3. العبارة return والنطاق (Scope)',
            body: 'تُرجع دالة return نتيجة المعالجة إلى المكان الذي استُدعيت منه، وتوقف تنفيذ الدالة فوراً.',
            codeSnippet: `def is_passed(grade):
    return grade >= 50

result = is_passed(72)
print("حالة النجاح:", result)  # يطبع True`
          }
        ],
        questions: [
          {
            id: 'q-py-4-1',
            text: 'ما هي الكلمة المحجوزة المستخدمة لتعريف دالة جديدة في لغة Python؟',
            options: [
              'function',
              'def',
              'func',
              'define'
            ],
          },
          {
            id: 'q-py-4-2',
            text: 'ماذا تُرجع دالة في Python إذا لم تحتوي على أي عبارة return؟',
            options: [
              '0',
              'False',
              'None',
              'خطأ نحوي'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-4-1',
            text: 'أسئلة تراكمية (الموضوعات 1–4): ما مخرجات الكود التالي:\ndef check_num(n):\n    if n % 2 == 0:\n        return "زوجي"\n    return "فردي"\nprint(check_num(7))',
            options: [
              'زوجي',
              'فردي',
              '7',
              'True'
            ],
          },
          {
            id: 'cum-py-4-2',
            text: 'أسئلة تراكمية (الموضوعات 1–4): دالة تجمع أرقاماً في حلقة for: أي سطر هو الصحيح داخل الدالة؟',
            options: [
              'total += i',
              'total = total * 0',
              'break loop',
              'return outside def'
            ],
          }
        ]
      },
      {
        id: 'py-top-5',
        languageId: 'python',
        topicNumber: 5,
        title: 'هياكل البيانات: القوائم والمصفوفات والقواميس (Lists & Dictionaries)',
        titleAr: 'هياكل البيانات (Lists & Dicts)',
        description: 'التعامل مع القوائم (Lists)، الإضافة والحذف والفهرسة، والقواميس (Dictionaries) لتمثيل بيانات الطلاب المتكاملة.',
        durationMinutes: 65,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 5,
        codeSnippet: `# إنشاء قائمة بالدرجات وحساب المتوسط
grades = [88, 92, 79, 95, 84]

# إضافة درجة جديدة
grades.append(90)

# حساب المجموع والمتوسط
total = sum(grades)
average = total / len(grades)

print("الدرجات المسجلة:", grades)
print(f"المجموع: {total} | المتوسط الحسابي: {average:.1f}")

# قاموس لمعلومات الطالب
student = {
    "name": "أحمد مصطفى",
    "grade_level": "الصف الثاني الثانوي",
    "average": average,
    "passed": average >= 50
}
print("ملف الطالب الرقمي:", student["name"], "–", student["average"])`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-5-1',
            title: '1. القوائم في Python (Lists)',
            body: 'القائمة هي تسلسل مرتب وقابل للتعديل (Mutable) من العناصر التي توضع بين قوسين مربعين []. تبدأ الفهرسة دائماً من الصفر (Zero-indexed).',
            tip: 'يمكن الوصول للعنصر الأخير في القائمة مباشرة باستخدام الفهرس السالب -1.'
          },
          {
            id: 'sec-5-2',
            title: '2. أشهر دوال القوائم: append, remove, sort',
            body: 'توفر القوائم دوالاً جاهزة لإضافة عناصر في النهاية عبر append()، أو حذف عنصر بقيمته عبر remove()، أو الترتيب عبر sort().',
            codeSnippet: `fruits = ["تفاح", "موز", "برتقال"]
fruits.append("عنب")
fruits.sort()
print(fruits)`
          },
          {
            id: 'sec-5-3',
            title: '3. القواميس (Dictionaries) لتمثيل السجلات',
            body: 'تُخزن البيانات في القواميس على هيئة أزواج من (مفتاح: قيمة Key-Value Pairs)، مما يتيح استرجاع البيانات بسرعة فائقة.',
            codeSnippet: `capitals = {"مصر": "القاهرة", "السعودية": "الرياض"}
print(capitals["مصر"])  # يطبع: القاهرة`
          }
        ],
        questions: [
          {
            id: 'q-py-5-1',
            text: 'إذا كانت القائمة: numbers = [10, 20, 30, 40]، فما هي قيمة numbers[1]؟',
            options: [
              '10',
              '20',
              '30',
              '40'
            ],
          },
          {
            id: 'q-py-5-2',
            text: 'ما هي الطريقة الصحيحة لإضافة عنصر جديد إلى نهاية قائمة في Python؟',
            options: [
              'list.push("عنصر")',
              'list.append("عنصر")',
              'list.add("عنصر")',
              'list.insert_end("عنصر")'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-5-1',
            text: 'أسئلة تراكمية شاملة (الموضوعات 1–5): ما ناتج تنفيذ الكود التالي:\ndef get_top(scores):\n    top = 0\n    for s in scores:\n        if s > top:\n            top = s\n    return top\nprint(get_top([70, 95, 82]))',
            options: [
              '70',
              '82',
              '95',
              '247'
            ],
          },
          {
            id: 'cum-py-5-2',
            text: 'أسئلة تراكمية شاملة (الموضوعات 1–5): كيف نعدل قيمة هاتف الطالب في القاموس: student = {"name": "علي", "phone": "0100"}؟',
            options: [
              'student["phone"] = "0111"',
              'student.phone.change("0111")',
              'edit student where key="phone"',
              'student(phone) = "0111"'
            ],
          }
        ]
      }
    ]
  };
