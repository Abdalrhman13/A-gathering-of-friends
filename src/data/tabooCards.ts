export interface TabooCardData {
  word: string;
  forbidden: [string, string, string];
}

export const tabooCards: TabooCardData[] = [
  { word: "قهوة", forbidden: ["بن", "فنجان", "صباح"] },
  { word: "بحر", forbidden: ["ماء", "موج", "شاطئ"] },
  { word: "جوال", forbidden: ["هاتف", "اتصال", "شاشة"] },
  { word: "مدرسة", forbidden: ["طلاب", "معلم", "دراسة"] },
  { word: "بيتزا", forbidden: ["جبن", "عجين", "إيطاليا"] },
  { word: "مطار", forbidden: ["طائرة", "سفر", "جواز"] },
  { word: "كرة القدم", forbidden: ["ملعب", "لاعب", "هدف"] },
  { word: "مكتبة", forbidden: ["كتاب", "قراءة", "رفوف"] },
  { word: "مطر", forbidden: ["غيوم", "ماء", "شتاء"] },
  { word: "ساعة", forbidden: ["وقت", "عقارب", "يد"] },
  { word: "شاورما", forbidden: ["دجاج", "لحم", "خبز"] },
  { word: "سينما", forbidden: ["فيلم", "شاشة", "فشار"] },
  { word: "طبيب", forbidden: ["مستشفى", "مريض", "علاج"] },
  { word: "سيارة", forbidden: ["طريق", "قيادة", "عجلات"] },
  { word: "عسل", forbidden: ["نحل", "حلو", "خلية"] },
  { word: "مصعد", forbidden: ["طوابق", "زر", "سلم"] },
  { word: "قمر", forbidden: ["ليل", "سماء", "نجوم"] },
  { word: "هدية", forbidden: ["عيد", "تغليف", "مفاجأة"] },
  { word: "مظلة", forbidden: ["مطر", "شمس", "حماية"] },
  { word: "ثلاجة", forbidden: ["بارد", "مطبخ", "طعام"] },
  { word: "كرة السلة", forbidden: ["سلة", "رياضة", "تصويب"] },
  { word: "جواز السفر", forbidden: ["سفر", "دولة", "مطار"] },
  { word: "نظارة", forbidden: ["عين", "نظر", "عدسات"] },
  { word: "حديقة", forbidden: ["أشجار", "زهور", "عشب"] },
  { word: "إنترنت", forbidden: ["شبكة", "واي فاي", "اتصال"] },
  { word: "مخدة", forbidden: ["نوم", "سرير", "رأس"] },
  { word: "مفتاح", forbidden: ["باب", "قفل", "فتح"] },
  { word: "تلفاز", forbidden: ["قنوات", "شاشة", "ريموت"] },
  { word: "بطارية", forbidden: ["شحن", "طاقة", "جوال"] },
  { word: "مسبح", forbidden: ["سباحة", "ماء", "صيف"] },
];
