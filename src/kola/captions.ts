export type CaptionItem = {
  id: string;
  text: string;
  start: number;
  end: number;
};

// Phrase chunks (2-5 words, sentence case) synced to the scene narration.
// Windows tile each scene's content span (scene i: [SCENE_STARTS[i], +SCENE_DURATIONS[i])).
export const CAPTIONS: CaptionItem[] = [
  { id: "c1", text: "In 1970", start: 8, end: 40 },
  { id: "c2", text: "Scientists started", start: 44, end: 76 },
  { id: "c3", text: "drilling straight down", start: 80, end: 112 },
  { id: "c4", text: "Barely wider than", start: 116, end: 148 },
  { id: "c5", text: "a dinner plate", start: 152, end: 180 },
  { id: "c6", text: "Over nineteen years", start: 201, end: 233 },
  { id: "c7", text: "Pushed past Everest", start: 237, end: 269 },
  { id: "c8", text: "Past the trench", start: 273, end: 305 },
  { id: "c9", text: "To twelve kilometers", start: 309, end: 341 },
  { id: "c10", text: "Twelve kilometers deep", start: 345, end: 395 },
  { id: "c11", text: "They expected", start: 416, end: 448 },
  { id: "c12", text: "A hundred degrees", start: 452, end: 484 },
  { id: "c13", text: "It hit eighty", start: 488, end: 520 },
  { id: "c14", text: "Hot enough to", start: 524, end: 556 },
  { id: "c15", text: "Bend rock like", start: 560, end: 592 },
  { id: "c16", text: "Like plastic", start: 596, end: 624 },
  { id: "c17", text: "Every time the", start: 648, end: 680 },
  { id: "c18", text: "Drill pulled up", start: 684, end: 716 },
  { id: "c19", text: "Earth oozed", start: 720, end: 752 },
  { id: "c20", text: "The hole shut", start: 756, end: 776 },
  { id: "c21", text: "And after all", start: 797, end: 829 },
  { id: "c22", text: "After all that", start: 833, end: 865 },
  { id: "c23", text: "Zero point two", start: 869, end: 901 },
  { id: "c24", text: "Percent to core", start: 905, end: 937 },
  { id: "c25", text: "Barely a scratch", start: 941, end: 993 },
  { id: "c26", text: "In 1995", start: 1016, end: 1048 },
  { id: "c27", text: "They bolted a", start: 1052, end: 1084 },
  { id: "c28", text: "Steel cap over", start: 1088, end: 1120 },
  { id: "c29", text: "The top", start: 1124, end: 1154 },
  { id: "c30", text: "And walked away", start: 1158, end: 1189 },
];
