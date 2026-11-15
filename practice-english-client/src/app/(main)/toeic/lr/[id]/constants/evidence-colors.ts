export interface EvidenceColorStyle {
  name: string;
  highlight: string;
  highlightActive: string;
  dot: string;
  button: string;
  buttonActive: string;
}

export const EVIDENCE_COLOR_PALETTE: EvidenceColorStyle[] = [
  {
    name: "amber",
    highlight: "bg-amber-200/65 dark:bg-amber-500/25 hover:bg-amber-200/90 dark:hover:bg-amber-500/35",
    highlightActive: "bg-amber-300/90 dark:bg-amber-500/45 underline decoration-amber-600/80 decoration-2 underline-offset-4",
    dot: "bg-amber-500",
    button: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/20",
    buttonActive: "bg-amber-500 text-white border-amber-500 shadow-xs",
  },
  {
    name: "sky",
    highlight: "bg-sky-200/65 dark:bg-sky-500/25 hover:bg-sky-200/90 dark:hover:bg-sky-500/35",
    highlightActive: "bg-sky-300/90 dark:bg-sky-500/45 underline decoration-sky-600/80 decoration-2 underline-offset-4",
    dot: "bg-sky-500",
    button: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30 hover:bg-sky-500/20",
    buttonActive: "bg-sky-500 text-white border-sky-500 shadow-xs",
  },
  {
    name: "emerald",
    highlight: "bg-emerald-200/65 dark:bg-emerald-500/25 hover:bg-emerald-200/90 dark:hover:bg-emerald-500/35",
    highlightActive: "bg-emerald-300/90 dark:bg-emerald-500/45 underline decoration-emerald-600/80 decoration-2 underline-offset-4",
    dot: "bg-emerald-500",
    button: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20",
    buttonActive: "bg-emerald-500 text-white border-emerald-500 shadow-xs",
  },
  {
    name: "violet",
    highlight: "bg-violet-200/65 dark:bg-violet-500/25 hover:bg-violet-200/90 dark:hover:bg-violet-500/35",
    highlightActive: "bg-violet-300/90 dark:bg-violet-500/45 underline decoration-violet-600/80 decoration-2 underline-offset-4",
    dot: "bg-violet-500",
    button: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30 hover:bg-violet-500/20",
    buttonActive: "bg-violet-500 text-white border-violet-500 shadow-xs",
  },
  {
    name: "rose",
    highlight: "bg-rose-200/65 dark:bg-rose-500/25 hover:bg-rose-200/90 dark:hover:bg-rose-500/35",
    highlightActive: "bg-rose-300/90 dark:bg-rose-500/45 underline decoration-rose-600/80 decoration-2 underline-offset-4",
    dot: "bg-rose-500",
    button: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30 hover:bg-rose-500/20",
    buttonActive: "bg-rose-500 text-white border-rose-500 shadow-xs",
  },
];

export interface EvidenceRef {
  questionNumber: number;
  colorIndex: number;
}

export function pickEvidenceForSentence(
  items: EvidenceRef[] | undefined,
  focusedQNum?: number | null
): { primary: EvidenceRef; isFocused: boolean; allRefs: EvidenceRef[] } | null {
  if (!items || items.length === 0) return null;
  const focusedItem = focusedQNum
    ? items.find((item) => item.questionNumber === focusedQNum)
    : undefined;
  return {
    primary: focusedItem || items[0],
    isFocused: Boolean(focusedItem),
    allRefs: items,
  };
}

export function getEvidenceColor(questionIndex: number): EvidenceColorStyle {
  return EVIDENCE_COLOR_PALETTE[
    ((questionIndex % EVIDENCE_COLOR_PALETTE.length) + EVIDENCE_COLOR_PALETTE.length) %
      EVIDENCE_COLOR_PALETTE.length
  ];
}

export function buildEvidenceMap(
  questions: { questionNumber: number; evidenceSentenceIds?: string[] }[]
): Record<string, EvidenceRef[]> {
  const map: Record<string, EvidenceRef[]> = {};
  questions.forEach((q, qIdx) => {
    (q.evidenceSentenceIds || []).forEach((sId) => {
      if (!map[sId]) map[sId] = [];
      map[sId].push({
        questionNumber: q.questionNumber,
        colorIndex: qIdx,
      });
    });
  });
  return map;
}
