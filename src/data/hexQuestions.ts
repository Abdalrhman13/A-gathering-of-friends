export interface HexQuestion {
  question: string;
  answers: [string, string, string, string];
  correctIndex: number;
  image?: string;
}

export const hexQuestions: HexQuestion[] = [
  { question: "ما عاصمة المملكة العربية السعودية؟", answers: ["جدة", "الرياض", "مكة", "الدمام"], correctIndex: 1 },
  { question: "ما أكبر كواكب المجموعة الشمسية؟", answers: ["زحل", "الأرض", "المشتري", "نبتون"], correctIndex: 2 },
  { question: "ما الكوكب المعروف بالكوكب الأحمر؟", answers: ["المريخ", "الزهرة", "عطارد", "أورانوس"], correctIndex: 0 },
  { question: "كم عدد قارات العالم؟", answers: ["خمس", "ست", "سبع", "ثمان"], correctIndex: 2 },
  { question: "ما أكبر محيط على الأرض؟", answers: ["الأطلسي", "الهندي", "المتجمد الشمالي", "الهادئ"], correctIndex: 3 },
  { question: "ما عاصمة مصر؟", answers: ["الإسكندرية", "القاهرة", "الأقصر", "أسوان"], correctIndex: 1 },
  { question: "ما الغاز الذي تمتصه النباتات من الهواء؟", answers: ["الأكسجين", "النيتروجين", "ثاني أكسيد الكربون", "الهيدروجين"], correctIndex: 2 },
  { question: "ما أول شهر في التقويم الهجري؟", answers: ["محرم", "رمضان", "صفر", "رجب"], correctIndex: 0 },
  { question: "ما الحيوان الذي يُلقب بسفينة الصحراء؟", answers: ["الحصان", "الجمل", "الغزال", "الفيل"], correctIndex: 1 },
  { question: "ما عاصمة اليابان؟", answers: ["أوساكا", "كيوتو", "طوكيو", "هيروشيما"], correctIndex: 2 },
  { question: "كم يوماً في السنة الميلادية العادية؟", answers: ["360", "364", "365", "366"], correctIndex: 2 },
  { question: "ما اسم صغير الضفدع؟", answers: ["شرغوف", "جرو", "فرخ", "حمل"], correctIndex: 0 },
  { question: "أي لغة هي الرسمية في البرازيل؟", answers: ["الإسبانية", "البرتغالية", "الفرنسية", "الإنجليزية"], correctIndex: 1 },
  { question: "ما العضو الذي يضخ الدم في جسم الإنسان؟", answers: ["الرئة", "الكبد", "القلب", "المعدة"], correctIndex: 2 },
  { question: "ما البحر الذي يفصل بين السعودية ومصر؟", answers: ["البحر الأسود", "بحر العرب", "البحر الأحمر", "البحر المتوسط"], correctIndex: 2 },
  { question: "كم ضلعاً للمثلث؟", answers: ["ثلاثة", "أربعة", "خمسة", "ستة"], correctIndex: 0 },
  { question: "ما أسرع حيوان بري؟", answers: ["الأسد", "الفهد", "الحصان", "النمر"], correctIndex: 1 },
  { question: "في أي دولة يقع برج إيفل؟", answers: ["إيطاليا", "فرنسا", "إسبانيا", "ألمانيا"], correctIndex: 1 },
  { question: "ما العملة الرسمية لليابان؟", answers: ["اليوان", "الوون", "الين", "الروبية"], correctIndex: 2 },
  { question: "ما أقرب كوكب إلى الشمس؟", answers: ["عطارد", "الزهرة", "الأرض", "المريخ"], correctIndex: 0 },
  { question: "ما الطائر الذي لا يستطيع الطيران ويعيش في القطب الجنوبي؟", answers: ["النعامة", "البطريق", "الطاووس", "النسر"], correctIndex: 1 },
  { question: "ما اسم أكبر عضو في جسم الإنسان؟", answers: ["القلب", "الكبد", "الجلد", "الرئة"], correctIndex: 2 },
  { question: "ما عاصمة الإمارات العربية المتحدة؟", answers: ["دبي", "الشارقة", "أبوظبي", "العين"], correctIndex: 2 },
  { question: "كم دقيقة في الساعة الواحدة؟", answers: ["50", "60", "70", "100"], correctIndex: 1 },
];
