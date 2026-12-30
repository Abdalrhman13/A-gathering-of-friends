export const spyWords = {
  places: ["المطار", "المكتبة", "المستشفى", "المدرسة", "المتحف", "محطة القطار", "المخبز", "الملعب", "الشاطئ", "المسرح"],
  food: ["الكبسة", "البيتزا", "الفلافل", "السوشي", "المندي", "الشاورما", "الآيس كريم", "المعكرونة", "الفتة", "الفشار"],
  countries: ["السعودية", "مصر", "المغرب", "اليابان", "إيطاليا", "البرازيل", "تركيا", "الأردن", "إسبانيا", "الهند"],
} as const;

export type SpyCategory = keyof typeof spyWords | "random";

export const spyCategoryLabels: Record<SpyCategory, string> = {
  places: "أماكن",
  food: "أكلات",
  countries: "دول",
  random: "عشوائي",
};

export function getSpyWord(category: SpyCategory): string {
  const categories = category === "random" ? [spyWords.places, spyWords.food, spyWords.countries] : [spyWords[category]];
  const words = categories.flat();
  return words[Math.floor(Math.random() * words.length)];
}
