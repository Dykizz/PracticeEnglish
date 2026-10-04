export function splitEssayIntoSentences(text: string): string[] {
  if (!text || !text.trim()) return [];

  const clean = text.replace(/\r\n/g, "\n").trim();
  const paragraphs = clean.split(/\n+/).map((p) => p.trim()).filter(Boolean);

  const sentences: string[] = [];
  for (const para of paragraphs) {
    const paraSentences = para
      .split(/(?<=[.?!])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    sentences.push(...paraSentences);
  }

  return sentences;
}
