import { NextRequest, NextResponse } from "next/server";

interface ViTranslationPayload {
  vietnameseMeaning: string;
  phonetic?: string;
  posMeanings: Record<string, string[]>;
}

interface TracauResponse {
  tratu?: Array<{ fields?: { fulltext?: string } }>;
  suggestions?: string[];
  sentences?: Array<{ fields?: { en?: string; vi?: string } }>;
}

const MAX_MEANINGS = 3;

const TRACAU_POS_MAP: Array<{ pattern: RegExp; key: string }> = [
  { pattern: /danh\s*từ/i, key: "noun" },
  { pattern: /động\s*từ/i, key: "verb" },
  { pattern: /tính\s*từ/i, key: "adjective" },
  { pattern: /trạng\s*từ|phó\s*từ/i, key: "adverb" },
  { pattern: /giới\s*từ/i, key: "preposition" },
  { pattern: /liên\s*từ/i, key: "conjunction" },
];

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pushUniqueLimited(target: string[], value: string, limit = MAX_MEANINGS) {
  if (value && !target.includes(value) && target.length < limit) {
    target.push(value);
  }
}

async function fetchFromGoogleTranslate(
  query: string
): Promise<ViTranslationPayload | null> {
  try {
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q=${encodeURIComponent(
        query
      )}`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as unknown[];
    const posMeanings: Record<string, string[]> = {};

    if (Array.isArray(data?.[1])) {
      for (const item of data[1] as unknown[]) {
        if (
          Array.isArray(item) &&
          typeof item[0] === "string" &&
          Array.isArray(item[1])
        ) {
          const list = (item[1] as unknown[])
            .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .slice(0, MAX_MEANINGS);
          if (list.length > 0) {
            posMeanings[item[0].toLowerCase()] = list;
          }
        }
      }
    }

    const mainText = Array.isArray(data?.[0])
      ? (data[0] as unknown[])
          .map((piece) => (Array.isArray(piece) ? String(piece[0] ?? "") : ""))
          .join("")
          .trim()
      : "";

    const isSameAsQuery =
      mainText.toLowerCase() === query.trim().toLowerCase();
    const resolvedMeaning =
      mainText && !isSameAsQuery
        ? mainText
        : (Object.values(posMeanings)[0]?.join(", ") ?? "");

    if (!resolvedMeaning) return null;

    return { vietnameseMeaning: resolvedMeaning, posMeanings };
  } catch {
    return null;
  }
}

function mapTracauPosKey(rawPosLabel: string): string | null {
  for (const { pattern, key } of TRACAU_POS_MAP) {
    if (pattern.test(rawPosLabel)) return key;
  }
  return null;
}

function extractMeaningsFromTracauHtml(fulltext: string): {
  general: string[];
  posMeanings: Record<string, string[]>;
  phonetic: string;
} {
  const general: string[] = [];
  const posMeanings: Record<string, string[]> = {};
  let currentPosKey: string | null = null;
  let phonetic = "";

  const paMatch = fulltext.match(/<tr\s+id="pa"[^>]*>([\s\S]*?)<\/tr>/i);
  if (paMatch?.[1]) {
    const rawPa = stripHtmlTags(paMatch[1])
      .replace(/^[◘\s]+/, "")
      .trim();
    const ipaInner = rawPa.match(/\[([^\]]+)\]/)?.[1]?.split(/[;,]/)[0]?.trim();
    if (ipaInner) {
      phonetic = `/${ipaInner}/`;
    }
  }

  const rowRegex = /<tr(?:\s+id="(tl|mn)")?[^>]*>([\s\S]*?)<\/tr>/gi;
  let match: RegExpExecArray | null;

  while ((match = rowRegex.exec(fulltext)) !== null) {
    const rowId = match[1]?.toLowerCase();
    const rowHtml = match[2] ?? "";

    if (rowId === "tl") {
      currentPosKey = mapTracauPosKey(stripHtmlTags(rowHtml));
      continue;
    }

    if (rowId === "mn" || rowHtml.includes("■")) {
      const cleaned = stripHtmlTags(rowHtml)
        .replace(/^[■•*\s]+/, "")
        .replace(/^\([^)]+\)\s*/, "")
        .trim();

      if (!cleaned || cleaned.length > 140) continue;

      pushUniqueLimited(general, cleaned);
      if (currentPosKey) {
        posMeanings[currentPosKey] ??= [];
        pushUniqueLimited(posMeanings[currentPosKey], cleaned);
      }
    }
  }

  return { general, posMeanings, phonetic };
}

function extractTracauFallbackTerm(
  data: TracauResponse,
  htmlChunks: string[],
  currentQuery: string
): string | null {
  const normalizedCurrent = currentQuery.trim().toLowerCase();

  for (const html of htmlChunks) {
    const tcGtMatch = html.match(/var\s+tcGT\s*=\s*(\{[\s\S]*?\})\s*<\/script>/i);
    if (tcGtMatch?.[1]) {
      try {
        const parsed = JSON.parse(tcGtMatch[1]) as {
          children?: Array<{ name?: string }>;
        };
        const childName = parsed.children?.[0]?.name?.trim();
        if (childName && childName.toLowerCase() !== normalizedCurrent) {
          return childName;
        }
      } catch {
        // Bỏ qua JSON không hợp lệ
      }
    }

    const synMatch = html.match(/Syn<\/font>:\s*<kref>([^<]+)<\/kref>/i);
    const synTerm = synMatch?.[1]?.trim();
    if (synTerm && synTerm.toLowerCase() !== normalizedCurrent) {
      return synTerm;
    }
  }

  const firstSuggestion = data.suggestions?.[0]?.trim();
  if (firstSuggestion && firstSuggestion.toLowerCase() !== normalizedCurrent) {
    return firstSuggestion;
  }

  return null;
}

async function fetchFromTracau(
  query: string,
  allowVariantFallback = true
): Promise<ViTranslationPayload | null> {
  try {
    const res = await fetch(
      `https://api.tracau.vn/WBBcwnwQpV89/s/${encodeURIComponent(query)}/en`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as TracauResponse;
    const htmlChunks = (data.tratu ?? [])
      .map((item) => item.fields?.fulltext ?? "")
      .filter(Boolean);

    const mergedGeneral: string[] = [];
    const mergedPos: Record<string, string[]> = {};
    let mergedPhonetic = "";

    for (const chunk of htmlChunks) {
      const { general, posMeanings, phonetic } =
        extractMeaningsFromTracauHtml(chunk);
      if (!mergedPhonetic && phonetic) {
        mergedPhonetic = phonetic;
      }
      for (const m of general) {
        pushUniqueLimited(mergedGeneral, m);
      }
      for (const [posKey, list] of Object.entries(posMeanings)) {
        mergedPos[posKey] ??= [];
        for (const item of list) {
          pushUniqueLimited(mergedPos[posKey], item);
        }
      }
    }

    if (mergedGeneral.length > 0) {
      return {
        vietnameseMeaning: mergedGeneral.join("; "),
        phonetic: mergedPhonetic || undefined,
        posMeanings: mergedPos,
      };
    }

    // Thử 1 lần với từ biến thể liên quan do TraCâu gợi ý (vd: handheld -> hand-held)
    if (allowVariantFallback) {
      const fallbackTerm = extractTracauFallbackTerm(data, htmlChunks, query);
      if (fallbackTerm) {
        const variantResult = await fetchFromTracau(fallbackTerm, false);
        if (variantResult) return variantResult;
      }
    }

    const normalizedQuery = query.trim().toLowerCase();
    const exactSentence = (data.sentences ?? []).find((s) => {
      const en = stripHtmlTags(s.fields?.en ?? "")
        .replace(/[.!?]+$/, "")
        .toLowerCase();
      return en === normalizedQuery && Boolean(s.fields?.vi?.trim());
    });
    if (exactSentence?.fields?.vi) {
      return {
        vietnameseMeaning: stripHtmlTags(exactSentence.fields.vi),
        posMeanings: {},
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const query = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 120);

  if (!query) {
    return NextResponse.json<ViTranslationPayload>(
      { vietnameseMeaning: "", posMeanings: {} },
      { status: 400 }
    );
  }

  const result =
    (await fetchFromGoogleTranslate(query)) ?? (await fetchFromTracau(query));

  if (result) {
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, max-age=86400" },
    });
  }

  return NextResponse.json<ViTranslationPayload>({
    vietnameseMeaning: "",
    posMeanings: {},
  });
}
