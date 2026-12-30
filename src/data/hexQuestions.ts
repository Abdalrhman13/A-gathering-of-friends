export interface HexQuestion {
  question: string;
  answers: [string, string, string, string];
  correctIndex: number;
  image?: string;
  imageAlt?: string;
  imageFallback?: string;
}

export const hexQuestions: HexQuestion[] = [
  { question: "ما عاصمة المملكة العربية السعودية؟", answers: ["جدة", "الرياض", "مكة", "الدمام"], correctIndex: 1, image: "https://images.unsplash.com/photo-1663900108404-a05e8bf82cda?w=1000", imageAlt: "أفق الرياض وبرج المملكة ليلاً", imageFallback: "🏙️" },
  { question: "ما أكبر كواكب المجموعة الشمسية؟", answers: ["زحل", "الأرض", "المشتري", "نبتون"], correctIndex: 2, image: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1000", imageAlt: "كوكب في الفضاء", imageFallback: "🪐" },
  { question: "ما الكوكب المعروف بالكوكب الأحمر؟", answers: ["المريخ", "الزهرة", "عطارد", "أورانوس"], correctIndex: 0, image: "https://images.unsplash.com/photo-1614728263952-84ea256f9679?w=1000", imageAlt: "سطح كوكب أحمر", imageFallback: "🔴" },
  { question: "كم عدد قارات العالم؟", answers: ["خمس", "ست", "سبع", "ثمان"], correctIndex: 2, image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1000", imageAlt: "صورة للأرض من الفضاء", imageFallback: "🌍" },
  { question: "ما أكبر محيط على الأرض؟", answers: ["الأطلسي", "الهندي", "المتجمد الشمالي", "الهادئ"], correctIndex: 3, image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1000", imageAlt: "أمواج المحيط", imageFallback: "🌊" },
  { question: "ما عاصمة مصر؟", answers: ["الإسكندرية", "القاهرة", "الأقصر", "أسوان"], correctIndex: 1, image: "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?w=1000", imageAlt: "معالم مصرية قرب القاهرة", imageFallback: "🏛️" },
  { question: "ما الغاز الذي تمتصه النباتات من الهواء؟", answers: ["الأكسجين", "النيتروجين", "ثاني أكسيد الكربون", "الهيدروجين"], correctIndex: 2, image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000", imageAlt: "نباتات وأوراق خضراء", imageFallback: "🌿" },
  { question: "ما أول شهر في التقويم الهجري؟", answers: ["محرم", "رمضان", "صفر", "رجب"], correctIndex: 0, image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1000", imageAlt: "تقويم للأشهر والتواريخ", imageFallback: "🗓️" },
  { question: "ما الحيوان الذي يُلقب بسفينة الصحراء؟", answers: ["الحصان", "الجمل", "الغزال", "الفيل"], correctIndex: 1, image: "https://images.unsplash.com/photo-1599475504246-11c1217748c2?w=1000", imageAlt: "جمل في بيئته الصحراوية", imageFallback: "🐪" },
  { question: "ما عاصمة اليابان؟", answers: ["أوساكا", "كيوتو", "طوكيو", "هيروشيما"], correctIndex: 2, image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1000", imageAlt: "مشهد من مدينة يابانية", imageFallback: "🇯🇵" },
  { question: "كم يوماً في السنة الميلادية العادية؟", answers: ["360", "364", "365", "366"], correctIndex: 2, image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1000", imageAlt: "تقويم سنوي", imageFallback: "📅" },
  { question: "ما اسم صغير الضفدع؟", answers: ["شرغوف", "جرو", "فرخ", "حمل"], correctIndex: 0, image: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1000", imageAlt: "بركة طبيعية وموطن للضفادع", imageFallback: "🐸" },
  { question: "أي لغة هي الرسمية في البرازيل؟", answers: ["الإسبانية", "البرتغالية", "الفرنسية", "الإنجليزية"], correctIndex: 1, image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1000", imageAlt: "مدينة ريو دي جانيرو في البرازيل", imageFallback: "🇧🇷" },
  { question: "ما العضو الذي يضخ الدم في جسم الإنسان؟", answers: ["الرئة", "الكبد", "القلب", "المعدة"], correctIndex: 2, image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000", imageAlt: "صورة طبية مرتبطة بصحة القلب", imageFallback: "❤️" },
  { question: "ما البحر الذي يفصل بين السعودية ومصر؟", answers: ["البحر الأسود", "بحر العرب", "البحر الأحمر", "البحر المتوسط"], correctIndex: 2, image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1000", imageAlt: "مياه البحر الأحمر", imageFallback: "🌊" },
  { question: "كم ضلعاً للمثلث؟", answers: ["ثلاثة", "أربعة", "خمسة", "ستة"], correctIndex: 0, image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1000", imageAlt: "أشكال هندسية ومثلثات", imageFallback: "🔺" },
  { question: "ما أسرع حيوان بري؟", answers: ["الأسد", "الفهد", "الحصان", "النمر"], correctIndex: 1, image: "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1000", imageAlt: "فهد في البرية", imageFallback: "🐆" },
  { question: "في أي دولة يقع برج إيفل؟", answers: ["إيطاليا", "فرنسا", "إسبانيا", "ألمانيا"], correctIndex: 1, image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1000", imageAlt: "برج إيفل في باريس", imageFallback: "🗼" },
  { question: "ما العملة الرسمية لليابان؟", answers: ["اليوان", "الوون", "الين", "الروبية"], correctIndex: 2, image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1000", imageAlt: "نقود وأوراق نقدية", imageFallback: "💴" },
  { question: "ما أقرب كوكب إلى الشمس؟", answers: ["عطارد", "الزهرة", "الأرض", "المريخ"], correctIndex: 0, image: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1000", imageAlt: "كوكب قريب من الشمس", imageFallback: "☀️" },
  { question: "ما الطائر الذي لا يستطيع الطيران ويعيش في القطب الجنوبي؟", answers: ["النعامة", "البطريق", "الطاووس", "النسر"], correctIndex: 1, image: "https://images.unsplash.com/photo-1551986782-d0169b3f8fa7?w=1000", imageAlt: "بطريق في موطن بارد", imageFallback: "🐧" },
  { question: "ما اسم أكبر عضو في جسم الإنسان؟", answers: ["القلب", "الكبد", "الجلد", "الرئة"], correctIndex: 2, image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000", imageAlt: "بشرة الإنسان", imageFallback: "🧍" },
  { question: "ما عاصمة الإمارات العربية المتحدة؟", answers: ["دبي", "الشارقة", "أبوظبي", "العين"], correctIndex: 2, image: "https://images.unsplash.com/photo-1624317937315-0ced8736c9e9?w=1000", imageAlt: "أفق أبوظبي على الكورنيش", imageFallback: "🏙️" },
  { question: "كم دقيقة في الساعة الواحدة؟", answers: ["50", "60", "70", "100"], correctIndex: 1, image: "https://images.unsplash.com/photo-1501139083538-0139583c060f?w=1000", imageAlt: "ساعة تقيس الوقت", imageFallback: "🕒" },
];
