import { ReadingPaperTheme, ReadingFontFamily } from "@/types/article";

export interface ReaderThemeStyle {
  id: ReadingPaperTheme;
  fontStyle: React.CSSProperties;
  canvasClass: string;
  textEnClass: string;
  textViClass: string;
  sectionDividerClass: string;
  paragraphBadgeClass: string;
  sentenceHoverClass: string;
  sentenceActiveClass: string;
  lookupWordHoverClass: string;
  subtitleBorderClass: string;
  audioBtnHover: string;
  audioBtnActive: string;
}

export function getReaderThemeStyles(
  paperTheme: ReadingPaperTheme,
  fontFamily: ReadingFontFamily
): ReaderThemeStyle {
  const fontStyle =
    fontFamily === "serif"
      ? { fontFamily: 'var(--font-serif), var(--font-lora), "Lora", Cambria, "Times New Roman", serif' }
      : { fontFamily: 'var(--font-sans), system-ui, -apple-system, sans-serif' };

  switch (paperTheme) {
    case "sepia":
      return {
        id: "sepia",
        fontStyle,
        canvasClass:
          "bg-[#fbf4e6] dark:bg-[#201a14] border-[#e8dcbf] dark:border-[#382d22] text-[#382a1d] dark:text-[#ede2d2] shadow-sm",
        textEnClass: "text-[#382a1d] dark:text-[#ede2d2]",
        textViClass: "text-[#6b5847] dark:text-[#bda994]",
        sectionDividerClass: "border-[#decdaf] dark:border-[#3d3227]",
        paragraphBadgeClass: "text-[#964714] dark:text-[#e0833e]",
        sentenceHoverClass: "hover:bg-[#ebdcc2] dark:hover:bg-[#32281d]",
        sentenceActiveClass:
          "bg-[#ebdcbf] dark:bg-[#3a2e22] text-[#2b1f13] dark:text-[#f8ede0] ring-1 ring-[#c5b18e] dark:ring-[#5c4a37]",
        lookupWordHoverClass:
          "hover:bg-[#964714]/15 hover:text-[#964714] dark:hover:text-[#f39c59]",
        subtitleBorderClass: "border-l-2 border-[#964714]/60 dark:border-[#e0833e]/60",
        audioBtnHover:
          "hover:bg-[#964714]/15 hover:text-[#964714] dark:hover:text-[#f39c59] text-[#6b5847] dark:text-[#bda994]",
        audioBtnActive: "bg-[#964714] text-white dark:bg-[#e0833e] dark:text-black",
      };
    case "charcoal":
      return {
        id: "charcoal",
        fontStyle,
        canvasClass: "bg-[#17181c] border-[#2b2d36] text-[#e4e6ec] shadow-sm",
        textEnClass: "text-[#e4e6ec]",
        textViClass: "text-[#9397a6]",
        sectionDividerClass: "border-[#2b2d36]",
        paragraphBadgeClass: "text-sky-400",
        sentenceHoverClass: "hover:bg-[#282a33]",
        sentenceActiveClass: "bg-[#2d303a] text-white ring-1 ring-[#484c5e]",
        lookupWordHoverClass: "hover:bg-sky-500/20 hover:text-sky-300",
        subtitleBorderClass: "border-l-2 border-sky-400/60",
        audioBtnHover: "hover:bg-sky-500/15 hover:text-sky-300 text-[#9397a6]",
        audioBtnActive: "bg-sky-500 text-black",
      };
    case "modern":
    default:
      return {
        id: "modern",
        fontStyle,
        canvasClass: "bg-card border-border/80 text-foreground shadow-sm",
        textEnClass: "text-foreground",
        textViClass: "text-muted-foreground",
        sectionDividerClass: "border-border/60",
        paragraphBadgeClass: "text-primary",
        sentenceHoverClass: "hover:bg-muted/60",
        sentenceActiveClass: "bg-primary/10 text-foreground ring-1 ring-primary/40",
        lookupWordHoverClass: "hover:text-primary hover:bg-primary/10",
        subtitleBorderClass: "border-l-2 border-primary/40",
        audioBtnHover: "hover:bg-primary/15 hover:text-primary text-muted-foreground",
        audioBtnActive: "bg-primary text-primary-foreground",
      };
  }
}

