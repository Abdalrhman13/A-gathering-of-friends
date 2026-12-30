export type LogoShape = "drop" | "star" | "leaf" | "sun" | "mountain" | "flower" | "moon" | "bolt" | "wave";

export interface LogoDesign {
  id: string;
  name: string;
  shape: LogoShape;
  color: string;
  accent: string;
}

export const logoDesigns: LogoDesign[] = [
  { id: "naba", name: "نَبَع", shape: "drop", color: "#3286dc", accent: "#b8efff" },
  { id: "madar", name: "مَدار", shape: "star", color: "#7654de", accent: "#ffd85c" },
  { id: "waraq", name: "وَرَق", shape: "leaf", color: "#41956e", accent: "#d8f28b" },
  { id: "shams", name: "شَمْس", shape: "sun", color: "#ec8a36", accent: "#ffe375" },
  { id: "sahab", name: "سَحاب", shape: "mountain", color: "#4776c8", accent: "#9ce0d4" },
  { id: "ward", name: "وَرْد", shape: "flower", color: "#d65b92", accent: "#ffd1e1" },
  { id: "hilal", name: "هِلال", shape: "moon", color: "#536dc2", accent: "#f6df83" },
  { id: "barq", name: "بَرْق", shape: "bolt", color: "#8052c4", accent: "#ffe064" },
  { id: "mawj", name: "مَوْج", shape: "wave", color: "#228b9b", accent: "#a7e9e2" },
  { id: "sanabel", name: "سَنابل", shape: "leaf", color: "#b87936", accent: "#f3d48b" },
  { id: "fanoos", name: "فانوس", shape: "star", color: "#bc4c55", accent: "#ffcb75" },
  { id: "nawa", name: "نَواة", shape: "flower", color: "#4b8c83", accent: "#d8f28b" },
];
