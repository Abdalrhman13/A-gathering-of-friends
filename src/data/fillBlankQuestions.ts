export interface FillBlankQuestion {
  text: string;
  answers: [string, string, string, string];
  correctIndex: number;
  source: string;
  category: "مثل" | "شعر" | "حكمة";
  image?: string;
}

export const fillBlankQuestions: FillBlankQuestion[] = [
  { text: "العلم في الصغر كالنقش على ____.", answers: ["الماء", "الحجر", "الرمل", "الورق"], correctIndex: 1, source: "مثل عربي", category: "مثل" },
  { text: "الصديق وقت ____.", answers: ["الفرح", "السفر", "الضيق", "العمل"], correctIndex: 2, source: "مثل عربي", category: "مثل" },
  { text: "يد واحدة لا ____.", answers: ["تصفق", "تكتب", "تعمل", "تلوّح"], correctIndex: 0, source: "مثل عربي", category: "مثل" },
  { text: "الجار قبل ____.", answers: ["الطريق", "الدار", "السؤال", "السفر"], correctIndex: 1, source: "مثل عربي", category: "مثل" },
  { text: "من جدّ ____.", answers: ["صبر", "وصل", "وجد", "تعلّم"], correctIndex: 2, source: "مثل عربي", category: "مثل" },
  { text: "في التأني السلامة، وفي العجلة ____.", answers: ["الخسارة", "الندامة", "المشقة", "الحيرة"], correctIndex: 1, source: "مثل عربي", category: "مثل" },
  { text: "الصبر مفتاح ____.", answers: ["النجاح", "الفرج", "الراحة", "العلم"], correctIndex: 1, source: "مثل عربي", category: "مثل" },
  { text: "خير الكلام ما قلّ و____.", answers: ["انتشر", "حُفظ", "دلّ", "كُتب"], correctIndex: 2, source: "حكمة عربية", category: "حكمة" },
  { text: "ما كل ما يتمنى المرء ____.", answers: ["يبلغه", "يدركه", "يعرفه", "يملكه"], correctIndex: 1, source: "المتنبي", category: "شعر" },
  { text: "تجري الرياح بما لا تشتهي ____.", answers: ["القلوب", "النجوم", "السفن", "الجبال"], correctIndex: 2, source: "المتنبي", category: "شعر" },
  { text: "إذا غامرت في شرف مروم فلا تقنع بما دون ____.", answers: ["النجوم", "القمم", "المنى", "العلا"], correctIndex: 0, source: "المتنبي", category: "شعر" },
  { text: "على قدر أهل العزم تأتي ____.", answers: ["الخطوب", "العزائم", "المكارم", "المطالب"], correctIndex: 1, source: "المتنبي", category: "شعر" },
  { text: "وإذا كانت النفوس كباراً تعبت في مرادها ____.", answers: ["الأيام", "الهمم", "الأجسام", "القلوب"], correctIndex: 2, source: "المتنبي", category: "شعر" },
  { text: "إذا أنت أكرمت الكريم ملكته وإن أنت أكرمت اللئيم ____.", answers: ["أطاعك", "تمردا", "أعرضا", "اقتربا"], correctIndex: 1, source: "المتنبي", category: "شعر" },
  { text: "الخيل والليل والبيداء تعرفني والسيف والرمح والقرطاس و____.", answers: ["القلم", "الكتاب", "العلم", "الحبر"], correctIndex: 0, source: "المتنبي", category: "شعر" },
  { text: "ومن يجعل المعروف في غير أهله يكن حمده ____.", answers: ["ذمّاً عليه ويندم", "خيراً له ويدوم", "نوراً له ويكبر", "فخراً به ويعظم"], correctIndex: 0, source: "زهير بن أبي سلمى", category: "شعر" },
  { text: "ومن لا يحب صعود الجبال يعش أبد الدهر بين ____.", answers: ["الظلال", "الحفر", "السهول", "الناس"], correctIndex: 1, source: "أبو القاسم الشابي", category: "شعر" },
  { text: "إذا الشعب يوماً أراد الحياة فلا بد أن يستجيب ____.", answers: ["الزمان", "المكان", "القدر", "الأمل"], correctIndex: 2, source: "أبو القاسم الشابي", category: "شعر" },
  { text: "قم للمعلم وفّه التبجيلا كاد المعلم أن يكون ____.", answers: ["حكيماً", "رسولاً", "دليلاً", "نبيلاً"], correctIndex: 1, source: "أحمد شوقي", category: "شعر" },
  { text: "الأم مدرسة إذا أعددتها أعددت شعباً طيب ____.", answers: ["الأعراق", "الأخلاق", "الأعمال", "الآفاق"], correctIndex: 0, source: "حافظ إبراهيم", category: "شعر" },
  { text: "لا تؤجل عمل اليوم إلى ____.", answers: ["المستقبل", "الغد", "المساء", "الصباح"], correctIndex: 1, source: "مثل عربي", category: "مثل" },
  { text: "من سار على الدرب ____.", answers: ["وصل", "استراح", "تعلّم", "نجح"], correctIndex: 0, source: "مثل عربي", category: "مثل" },
  { text: "رب أخٍ لك لم تلده ____.", answers: ["أمك", "أبوك", "عائلتك", "جدتك"], correctIndex: 0, source: "مثل عربي", category: "مثل" },
  { text: "الكتاب خير ____.", answers: ["صديق", "رفيق", "جليس", "معين"], correctIndex: 2, source: "حكمة عربية", category: "حكمة" },
];
