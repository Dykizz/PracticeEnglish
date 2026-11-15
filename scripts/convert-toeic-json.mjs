#!/usr/bin/env node
/**
 * Reusable TOEIC Raw JSON -> PracticeEnglish Import JSON Converter
 * Follows rules in: .agents/rules/toeic-json-conversion.md
 *
 * Usage:
 *   node scripts/convert-toeic-json.mjs --input <raw.json> --output <out.json> [--passages <part6_7_data.mjs>] [--year 2024]
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CHOICES = ["A", "B", "C", "D"];

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith("--")) {
      const name = key.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      args[name] = val;
    }
  }
  return args;
}

function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

function cleanWatermarks(text) {
  if (!text) return "";
  return text
    .replace(/\(Được dịch bởi Zenlish[^)]*\)/gi, "")
    .replace(/Zenlish\s*[--]\s*Học TOEIC 1 lần là [Đđ]ạt/gi, "")
    .replace(/^Tóm tắt:\s*[^\n]*\n?/gim, "")
    .replace(/\r/g, "")
    .trim();
}

function normalizeSpeakerCode(code) {
  if (!code) return "Speaker";
  const c = code.trim();
  if (/^W-/i.test(c)) return "Woman";
  if (/^M-/i.test(c)) return "Man";
  return c;
}

function normalizeSpeakerPrefixInText(text) {
  return text
    .replace(/\bM-\s*u\b/g, "M-Au")
    .replace(/\bW-Arn\b/g, "W-Am")
    .replace(/\bW-Anh\b/g, "W-Am");
}

function cleanOptionText(text) {
  if (!text) return "";
  return text.replace(/^\([A-D]\)\s*/i, "").trim();
}

function parsePart1Choices(block) {
  const cleaned = cleanWatermarks(block);
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  const result = {};
  for (const line of lines) {
    const m = line.match(/^\(?([A-D])\)\s*(.+)$/i);
    if (m) result[m[1].toUpperCase()] = m[2].trim();
  }
  return result;
}

function parsePart2Lines(block) {
  const cleaned = cleanWatermarks(block);
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  let question = "";
  const choices = {};
  for (const line of lines) {
    const m = line.match(/^\(?([A-C])\)\s*(.+)$/i);
    if (m) {
      choices[m[1].toUpperCase()] = m[2].trim();
    } else if (!question) {
      question = line.replace(/^\d+\.\s*/, "").trim();
    } else {
      question += " " + line;
    }
  }
  return { question, choices };
}

function splitTurns(block) {
  const cleaned = normalizeSpeakerPrefixInText(cleanWatermarks(block));
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  const turns = [];
  for (const line of lines) {
    const m = line.match(/^([MW]-[A-Za-z]+):?\s+(.+)$/);
    if (m) {
      turns.push({ speaker: normalizeSpeakerCode(m[1]), rawSpeaker: m[1], text: m[2].trim() });
    } else if (turns.length > 0) {
      turns[turns.length - 1].text += " " + line;
    } else {
      turns.push({ speaker: "Speaker", rawSpeaker: "", text: line });
    }
  }
  return turns;
}

function splitTurnsIntoSentences(turns) {
  const sentences = [];
  for (const t of turns) {
    const parts = t.text
      .split(/(?<=[.?!])\s+(?=(?:\(\d+\)\s*)?[A-Z"“])/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of parts) {
      sentences.push({ speaker: t.speaker, text: part });
    }
  }
  return sentences;
}

function parseQuestionTranslation(qTrans) {
  const cleaned = cleanWatermarks(qTrans);
  if (!cleaned) return { promptVi: null, optionsVi: {} };
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  const promptLines = [];
  const optionsVi = {};
  for (const line of lines) {
    const m = line.match(/^\(?([A-D])\)?[.)]\s*(.+)$/i);
    if (m) optionsVi[m[1].toUpperCase()] = m[2].trim();
    else promptLines.push(line);
  }
  return {
    promptVi: promptLines.length > 0 ? promptLines.join(" ") : null,
    optionsVi,
  };
}

function parsePart5QuestionTranslation(qTrans) {
  const cleaned = cleanWatermarks(qTrans);
  if (!cleaned) return { promptVi: null, optionsVi: {}, distractorNotes: {} };
  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  const promptLines = [];
  const optionsVi = {};
  const distractorNotes = {};
  for (const line of lines) {
    const m = line.match(/^([A-D])\.\s*(.+)$/i);
    if (m) {
      const choice = m[1].toUpperCase();
      const body = m[2].trim();
      distractorNotes[choice] = body;
      const colonIdx = body.indexOf(":");
      optionsVi[choice] = colonIdx !== -1 ? body.slice(colonIdx + 1).trim() : body;
    } else {
      promptLines.push(line);
    }
  }
  return {
    promptVi: promptLines.length > 0 ? promptLines.join(" ") : null,
    optionsVi,
    distractorNotes,
  };
}

function buildPart2Reasoning(enQuestion, correctChoice, correctVi) {
  const qLower = (enQuestion || "").toLowerCase().trim();
  const ansLabel = `(${correctChoice}) "${correctVi}"`;

  if (/^who\b/.test(qLower)) {
    return {
      generalRationale: `Câu hỏi bắt đầu bằng "Who" nhằm xác định người/bộ phận phụ trách, nên cần chọn phản hồi nêu tên người, chức danh hoặc đơn vị liên quan — phù hợp với ${ansLabel}.`,
      keyTakeaway: `Part 2 (Who): Ưu tiên đáp án chỉ tên riêng, chức vụ hoặc phòng ban; loại bẫy lặp từ.`,
    };
  }
  if (/^where\b/.test(qLower)) {
    return {
      generalRationale: `Câu hỏi bắt đầu bằng "Where" hỏi về vị trí/địa điểm, vì vậy phản hồi hợp lý phải chỉ nơi chốn hoặc hướng dẫn tìm địa điểm — tương ứng với ${ansLabel}.`,
      keyTakeaway: `Part 2 (Where): Nghe giới từ chỉ vị trí (in, on, at, next to...) hoặc câu gợi ý nơi hỏi thông tin.`,
    };
  }
  if (/^(when|how long|how often|how old|how soon|what time)\b/.test(qLower)) {
    return {
      generalRationale: `Câu hỏi về mốc thời gian/tần suất/thời lượng, nên cần chọn phương án cung cấp thời điểm, khoảng thời gian hoặc trạng thái lịch trình — chính là ${ansLabel}.`,
      keyTakeaway: `Part 2 (When/How long): Tập trung vào mốc thời gian, con số hoặc phản hồi gián tiếp về tiến độ.`,
    };
  }
  if (/^why\b/.test(qLower)) {
    return {
      generalRationale: `Câu hỏi "Why" yêu cầu giải thích nguyên nhân hoặc mục đích; ${ansLabel} đưa ra lý do trực tiếp và logic nhất cho tình huống được hỏi.`,
      keyTakeaway: `Part 2 (Why): Đáp án đúng thường nêu nguyên nhân/mục đích bằng "Because...", "To + V" hoặc giải thích gián tiếp.`,
    };
  }
  if (/^how\b/.test(qLower)) {
    return {
      generalRationale: `Câu hỏi "How" hỏi về cách thức, mức độ hoặc đánh giá; ${ansLabel} đáp ứng đúng trọng tâm câu hỏi một cách tự nhiên.`,
      keyTakeaway: `Part 2 (How): Chú ý từ đi sau "How" (how much, how many, how about...) để xác định đúng loại thông tin cần trả lời.`,
    };
  }
  if (/^(what|which)\b/.test(qLower)) {
    return {
      generalRationale: `Câu hỏi "What/Which" yêu cầu xác định sự vật, sự việc hoặc lựa chọn cụ thể; ${ansLabel} cung cấp đúng thông tin trọng tâm mà người hỏi cần.`,
      keyTakeaway: `Part 2 (What/Which): Xác định danh từ trung tâm sau "What/Which" để loại nhanh các phương án lệch chủ đề.`,
    };
  }
  if (/^(do|does|did|is|are|was|were|can|could|will|would|have|has|should)\b/.test(qLower) || /\bor\b/.test(qLower)) {
    return {
      generalRationale: `Đây là câu hỏi Yes/No hoặc câu hỏi lựa chọn/đề nghị; trong TOEIC Part 2, phản hồi đúng thường xác nhận/từ chối khéo hoặc đưa thông tin bổ sung hợp ngữ cảnh như ${ansLabel}.`,
      keyTakeaway: `Part 2 (Yes/No & Đề nghị): Không chỉ chờ "Yes/No" — hãy chú ý các câu trả lời gián tiếp hợp logic.`,
    };
  }
  return {
    generalRationale: `Đây là câu trần thuật/nhận xét; phản hồi đúng cần tiếp nối mạch hội thoại một cách tự nhiên bằng hành động, gợi ý hoặc thông tin liên quan — phù hợp với ${ansLabel}.`,
    keyTakeaway: `Part 2 (Statement): Nắm ý chính của câu nói để chọn phản hồi tiếp nối ngữ cảnh hợp lý nhất.`,
  };
}

function buildPart3Or4Reasoning(promptEn, correctChoice, correctOptVi, hasGraphic) {
  const pLower = (promptEn || "").toLowerCase();
  const ansLabel = `(${correctChoice})${correctOptVi ? ` (${correctOptVi})` : ""}`;

  if (hasGraphic) {
    return {
      generalRationale: `Kết hợp thông tin đối chiếu từ phần dẫn chứng trong bài nghe với dữ liệu trên hình/bảng để loại trừ các mục không khớp, từ đó suy ra đáp án ${ansLabel}.`,
      keyTakeaway: `Câu hỏi kết hợp hình ảnh/bảng: Đọc trước nhãn các cột/mục trên hình rồi nghe từ khóa liên kết để đối chiếu nhanh.`,
    };
  }
  if (/mean when|imply/.test(pLower)) {
    return {
      generalRationale: `Với câu hỏi hàm ý, cần đặt câu nói ở phần dẫn chứng vào ngữ cảnh trước - sau của đoạn hội thoại/bài nói để hiểu mục đích thực sự của người nói, suy ra ${ansLabel}.`,
      keyTakeaway: `Câu hỏi hàm ý: Không dịch nghĩa đen đơn lẻ; hãy suy luận dựa trên tình huống và phản ứng tiếp theo.`,
    };
  }
  if (/^where\b|location|place/.test(pLower)) {
    return {
      generalRationale: `Dựa vào các từ khóa chỉ bối cảnh, công việc hoặc địa điểm được nhắc ở phần dẫn chứng để suy luận nơi diễn ra là ${ansLabel}.`,
      keyTakeaway: `Xác định địa điểm: Chú ý danh từ nghề nghiệp, vật dụng hoặc hành động đặc trưng của bối cảnh.`,
    };
  }
  if (/^who\b|occupation|most likely the speaker/.test(pLower)) {
    return {
      generalRationale: `Dựa trên vai trò, nhiệm vụ hoặc đối tượng người nghe được đề cập trong đoạn dẫn chứng để suy ra danh tính/nghề nghiệp là ${ansLabel}.`,
      keyTakeaway: `Xác định người nói/người nghe: Nghe kỹ lời chào, chức năng công việc và cách xưng hô.`,
    };
  }
  if (/^why\b|purpose|reason/.test(pLower)) {
    return {
      generalRationale: `Từ phần dẫn chứng nêu nguyên nhân/mục đích của hành động được hỏi, diễn đạt lại (paraphrase) sang ngôn ngữ đáp án sẽ khớp với ${ansLabel}.`,
      keyTakeaway: `Câu hỏi mục đích/lý do: Chú ý các cụm chỉ mục đích/nguyên nhân (to, because, since, calling about...).`,
    };
  }
  if (/next|going to do|will .* do/.test(pLower)) {
    return {
      generalRationale: `Nghe kỹ phần cuối hoặc câu chốt hành động ở đoạn dẫn chứng để xác định bước tiếp theo người nói sẽ thực hiện là ${ansLabel}.`,
      keyTakeaway: `Hành động tiếp theo: Thường nằm ở lượt lời cuối, đi kèm "I'll", "Let me", "Why don't we...".`,
    };
  }
  return {
    generalRationale: `Đối chiếu từ khóa trong câu hỏi với ý được diễn đạt tương đương (paraphrase) tại đoạn dẫn chứng để suy ra đáp án đúng là ${ansLabel}.`,
    keyTakeaway: `Part 3/4: Đọc trước câu hỏi để định vị từ khóa, sau đó bắt ý paraphrase thay vì chờ lặp y nguyên từ.`,
  };
}

function buildPart5Reasoning(rawExp, q, parsed) {
  const correctChoice = q.correctAnswer;
  const correctText = cleanOptionText(q[`option${correctChoice}`]);
  const correctVi = parsed.optionsVi[correctChoice] || "";
  const ansLabel = `(${correctChoice}) ${correctText}${correctVi ? ` (${correctVi})` : ""}`;

  const lines = (rawExp || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !/^\*?\s*cấu trúc\s*:?\s*$/i.test(l))
    .filter((l) => !/^\*?\s*tạm dịch\s*:?/i.test(l))
    .filter((l) => !/^như vậy,\s*đáp án\s+[A-D]\s+là/i.test(l))
    .map((l) => l.replace(/^\*?\s*cấu trúc\s*:\s*/i, "").replace(/^[-\-•]\s*/, "").trim())
    .filter(Boolean);

  const ruleText = lines.join("; ");
  const firstRule = lines[0] || "Xác định từ loại, cấu trúc ngữ pháp và ngữ nghĩa phù hợp với vị trí chỗ trống.";

  return {
    generalRationale: ruleText
      ? `Xét cấu trúc và ngữ cảnh câu, chỗ trống áp dụng quy tắc: ${ruleText}. Vì vậy phương án đúng là ${ansLabel}.`
      : `Phân tích cấu trúc ngữ pháp và ngữ nghĩa xung quanh chỗ trống, lựa chọn phù hợp nhất là ${ansLabel}.`,
    keyTakeaway: firstRule.length > 140 ? firstRule.slice(0, 137) + "..." : firstRule,
  };
}

function buildPart6ReasoningFallback(rawExp, q, qNum, parsed, optionViOverrides) {
  let cleaned = cleanWatermarks(rawExp || "")
    .replace(/\n*Dịch:\s*[\s\S]*$/i, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^[-\-•]\s*/.test(l))
    .join(" ")
    .trim();

  const correctText = cleanOptionText(q[`option${q.correctAnswer}`]);
  const correctVi = parsed.optionsVi[q.correctAnswer] || optionViOverrides[qNum]?.[q.correctAnswer] || "";
  const ansLabel = `(${q.correctAnswer}) ${correctText}${correctVi ? ` (${correctVi})` : ""}`;

  return {
    generalRationale: cleaned
      ? `${cleaned}. Vì vậy phương án phù hợp nhất cho chỗ trống (${qNum}) là ${ansLabel}.`
      : `Xét ngữ pháp và mạch liên kết ngữ nghĩa với câu trước - sau chỗ trống (${qNum}), lựa chọn phù hợp nhất là ${ansLabel}.`,
    keyTakeaway: "Part 6: Đọc kỹ câu trước và câu sau chỗ trống để đảm bảo mạch liên kết ngữ nghĩa và ngữ pháp.",
  };
}

function buildPart7Reasoning(promptEn, correctChoice, correctOptVi, passageCount) {
  const pLower = (promptEn || "").toLowerCase();
  const ansLabel = `(${correctChoice})${correctOptVi ? ` (${correctOptVi})` : ""}`;

  if (/\bnot\b|\bexcept\b/.test(pLower)) {
    return {
      generalRationale: `Đây là câu hỏi loại trừ (NOT/TRUE): đối chiếu lần lượt các phương án với thông tin trong bài đọc để loại 3 ý có đề cập, từ đó suy ra phương án không đúng/không được nhắc đến là ${ansLabel}.`,
      keyTakeaway: `Câu hỏi NOT: Dùng phương pháp loại trừ từng đáp án, cẩn thận với các chi tiết bị đảo ngược hoặc thêm bớt.`,
    };
  }
  if (/closest in meaning/.test(pLower)) {
    return {
      generalRationale: `Xét ngữ cảnh của câu chứa từ được hỏi tại vị trí dẫn chứng, thay thế thử các phương án để chọn từ giữ nguyên sắc thái nghĩa phù hợp nhất là ${ansLabel}.`,
      keyTakeaway: `Từ vựng theo ngữ cảnh: Luôn đọc cả câu chứa từ cần tìm thay vì chọn theo nghĩa phổ biến nhất.`,
    };
  }
  if (/where .* sentence|positions marked \[1\]/.test(pLower)) {
    return {
      generalRationale: `Kiểm tra mạch liên kết logic, đại từ thay thế và từ nối giữa câu cần chèn với câu đứng trước và sau tại 4 vị trí [1]-[4] để xác định vị trí khớp nhất là ${ansLabel}.`,
      keyTakeaway: `Chèn câu vào đoạn: Chú ý đại từ (it, they, this, such...) và sự chuyển ý giữa câu trước - câu sau.`,
    };
  }
  if (/infer|imply|suggested|most likely|probably/.test(pLower)) {
    return {
      generalRationale: `Đây là câu hỏi suy luận: tổng hợp chi tiết tại đoạn dẫn chứng cùng bối cảnh văn bản${passageCount > 1 ? " (liên kết giữa các đoạn)" : ""} để rút ra kết luận hợp lý nhất là ${ansLabel}.`,
      keyTakeaway: `Câu hỏi suy luận: Bám sát dữ kiện bài đọc để suy ra hệ quả tất yếu, tránh suy diễn quá xa.`,
    };
  }
  if (/purpose|why/.test(pLower)) {
    return {
      generalRationale: `Dựa vào thông điệp chính và lý do viết/thông báo ở đoạn dẫn chứng để suy ra mục đích hoặc nguyên nhân tương ứng là ${ansLabel}.`,
      keyTakeaway: `Câu hỏi mục đích: Tập trung vào phần mở đầu (subject/đoạn 1) hoặc câu nêu yêu cầu/lý do chính.`,
    };
  }
  if (passageCount > 1) {
    return {
      generalRationale: `Kết nối thông tin từ các đoạn văn liên quan tại vị trí dẫn chứng và đối chiếu cách diễn đạt tương đương (paraphrase) để suy ra đáp án ${ansLabel}.`,
      keyTakeaway: `Đoạn đôi/ba: Xác định điểm giao nhau (tên, mã số, ngày tháng, chủ đề) giữa các văn bản để tổng hợp đáp án.`,
    };
  }
  return {
    generalRationale: `Xác định từ khóa câu hỏi, đối chiếu ý tương đương (paraphrase) tại vùng dẫn chứng trong bài đọc để suy ra đáp án đúng là ${ansLabel}.`,
    keyTakeaway: `Part 7: Tìm từ khóa định vị nhanh đoạn chứa thông tin, sau đó đối chiếu kỹ ý paraphrase của đáp án.`,
  };
}

function hasGraphicMedia(rawGroup) {
  const media = rawGroup.media || [];
  return Array.isArray(media) && media.some((m) => /image|img|graphic/i.test(m.type || m.mediaType || "") || /\.(png|jpe?g|webp)$/i.test(m.url || m.localPath || ""));
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.input || !args.output) {
    console.error("Usage: node scripts/convert-toeic-json.mjs --input <raw.json> --output <out.json> [--passages <part6_7_data.mjs>] [--year 2024]");
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(path.resolve(args.input), "utf8"));
  let passagesModule = {};
  if (args.passages) {
    passagesModule = await import(pathToFileURL(path.resolve(args.passages)).href);
  }

  const PART6_PASSAGES = passagesModule.PART6_PASSAGES || {};
  const PART7_PASSAGES = passagesModule.PART7_PASSAGES || {};
  const OPTION_VI_OVERRIDES = passagesModule.OPTION_VI_OVERRIDES || {};
  const PART6_REASONING = passagesModule.PART6_REASONING || {};

  let nextQNum = 1;
  const allocQNum = () => nextQNum++;

  const groups = [];
  const manualImageGroups = [];

  for (const part of raw.parts || []) {
    const partNum = part.partNumber;
    (part.groups || []).forEach((rawGroup, idx) => {
      const orderIndex = idx + 1;
      const groupCode = `p${partNum}-g${orderIndex}`;

      if (partNum === 1) {
        const q = rawGroup.questions[0];
        const qNum = allocQNum();
        const enChoices = parsePart1Choices(rawGroup.transcript);
        const viChoices = parsePart1Choices(rawGroup.translation);
        const correctIdx = CHOICES.indexOf(q.correctAnswer) + 1;
        const correctVi = viChoices[q.correctAnswer] || "";

        manualImageGroups.push({ groupCode, partNumber: 1, questions: `Q${qNum}` });

        groups.push({
          groupCode,
          partNumber: 1,
          orderIndex,
          title: `Photograph ${orderIndex}`,
          instructions: "Listen to four statements about the photograph and choose the best description.",
          audioUrl: null,
          imageUrl: null,
          imageAlt: `Part 1 Question ${qNum} photograph`,
          passageText: null,
          passages: [],
          transcriptSentences: CHOICES.map((c, i) => ({
            id: `${groupCode}-s${i + 1}`,
            index: i + 1,
            speaker: "Narrator",
            englishText: `(${c}) ${enChoices[c] || ""}`,
            vietnameseText: `(${c}) ${viChoices[c] || ""}`,
          })),
          evidenceRegions: [],
          targetVocabularies: [],
          questions: [
            {
              questionNumber: qNum,
              promptEn: "Look at the photograph and choose the statement that best describes what you see.",
              promptVi: "Quan sát bức tranh và chọn câu mô tả chính xác nhất.",
              correctChoice: q.correctAnswer,
              evidenceSentenceIds: correctIdx > 0 ? [`${groupCode}-s${correctIdx}`] : [],
              options: CHOICES.map((c) => ({
                choice: c,
                textEn: "",
                textVi: null,
                distractorExplanation:
                  c !== q.correctAnswer && viChoices[c]
                    ? `Câu (${c}) "${enChoices[c]}" (${viChoices[c]}) không mô tả đúng hành động hoặc bối cảnh trong tranh.`
                    : null,
              })),
              explanation: {
                generalRationale: `Quan sát bức tranh thấy mô tả khớp nhất là (${q.correctAnswer}) "${correctVi}" — đúng cả chủ thể lẫn hành động/trạng thái trong khung hình; các phương án còn lại sai ở động từ hoặc chứa chi tiết không có trong ảnh.`,
                keyTakeaway: "Part 1: Tập trung nghe chủ ngữ + động từ (be + V-ing / bị động) và loại ngay câu chứa vật thể hoặc hành động không xuất hiện trong tranh.",
              },
              trapAlert: null,
            },
          ],
        });
      } else if (partNum === 2) {
        const q = rawGroup.questions[0];
        const qNum = allocQNum();
        const enParsed = parsePart2Lines(rawGroup.transcript);
        const viParsed = parsePart2Lines(rawGroup.translation);
        const p2Choices = ["A", "B", "C"];
        const correctIdx = p2Choices.indexOf(q.correctAnswer);
        const evidenceSentenceIds = [`${groupCode}-s1`];
        if (correctIdx !== -1) evidenceSentenceIds.push(`${groupCode}-s${correctIdx + 2}`);

        groups.push({
          groupCode,
          partNumber: 2,
          orderIndex,
          title: `Question-Response ${qNum}`,
          instructions: "Listen to the question or statement and choose the best response.",
          audioUrl: null,
          imageUrl: null,
          imageAlt: null,
          passageText: null,
          passages: [],
          transcriptSentences: [
            { id: `${groupCode}-s1`, index: 1, speaker: "Speaker A", englishText: enParsed.question, vietnameseText: viParsed.question },
            ...p2Choices.map((c, i) => ({
              id: `${groupCode}-s${i + 2}`,
              index: i + 2,
              speaker: "Speaker B",
              englishText: `(${c}) ${enParsed.choices[c] || ""}`,
              vietnameseText: `(${c}) ${viParsed.choices[c] || ""}`,
            })),
          ],
          evidenceRegions: [],
          targetVocabularies: [],
          questions: [
            {
              questionNumber: qNum,
              promptEn: "Listen to the question and choose the most appropriate response.",
              promptVi: "Nghe câu hỏi/câu nói và chọn câu phản hồi phù hợp nhất.",
              correctChoice: q.correctAnswer,
              evidenceSentenceIds,
              options: p2Choices.map((c) => ({
                choice: c,
                textEn: "",
                textVi: null,
                distractorExplanation:
                  c !== q.correctAnswer && viParsed.choices[c]
                    ? `Phương án (${c}) "${enParsed.choices[c]}" (${viParsed.choices[c]}) không trả lời đúng trọng tâm câu hỏi.`
                    : null,
              })),
              explanation: buildPart2Reasoning(enParsed.question, q.correctAnswer, viParsed.choices[q.correctAnswer] || ""),
              trapAlert: null,
            },
          ],
        });
      } else if (partNum === 3 || partNum === 4) {
        const qNums = rawGroup.questions.map(() => allocQNum());
        const enSentences = splitTurnsIntoSentences(splitTurns(rawGroup.transcript || ""));
        const viSentences = splitTurnsIntoSentences(splitTurns(rawGroup.translation || ""));
        const maxLen = Math.max(enSentences.length, viSentences.length);
        const transcriptSentences = [];
        for (let i = 0; i < maxLen; i++) {
          transcriptSentences.push({
            id: `${groupCode}-s${i + 1}`,
            index: i + 1,
            speaker: enSentences[i]?.speaker || viSentences[i]?.speaker || (partNum === 4 ? "Speaker" : "Woman"),
            englishText: enSentences[i]?.text || "",
            vietnameseText: viSentences[i]?.text || "",
          });
        }

        const isGraphic = hasGraphicMedia(rawGroup);
        if (isGraphic) {
          manualImageGroups.push({ groupCode, partNumber: partNum, questions: `Q${qNums[0]}-${qNums[qNums.length - 1]}` });
        }

        groups.push({
          groupCode,
          partNumber: partNum,
          orderIndex,
          title: `${partNum === 3 ? "Conversation" : "Talk"} (Q${qNums[0]}-${qNums[qNums.length - 1]})`,
          instructions: `Questions ${qNums[0]}-${qNums[qNums.length - 1]} refer to the following ${partNum === 3 ? "conversation" : "talk"}.`,
          audioUrl: null,
          imageUrl: null,
          imageAlt: isGraphic ? `Part ${partNum} Q${qNums[0]}-${qNums[qNums.length - 1]} graphic` : null,
          passageText: null,
          passages: [],
          transcriptSentences,
          evidenceRegions: [],
          targetVocabularies: [],
          questions: rawGroup.questions.map((q, qIdx) => {
            const qNum = qNums[qIdx];
            const parsed = parseQuestionTranslation(q.questionTranslation);
            const evMarker = `(${qNum})`;
            const matchedIds = transcriptSentences
              .filter((s) => s.englishText.includes(evMarker) || s.vietnameseText.includes(evMarker))
              .map((s) => s.id);
            const evidenceSentenceIds = matchedIds.length > 0 ? matchedIds : [transcriptSentences[0]?.id].filter(Boolean);
            const correctOptVi = parsed.optionsVi[q.correctAnswer] || OPTION_VI_OVERRIDES[qNum]?.[q.correctAnswer] || "";

            return {
              questionNumber: qNum,
              promptEn: q.questionText.trim(),
              promptVi: parsed.promptVi,
              correctChoice: q.correctAnswer,
              evidenceSentenceIds,
              options: CHOICES.map((c) => ({
                choice: c,
                textEn: cleanOptionText(q[`option${c}`]),
                textVi: parsed.optionsVi[c] || OPTION_VI_OVERRIDES[qNum]?.[c] || null,
                distractorExplanation: null,
              })),
              explanation: buildPart3Or4Reasoning(q.questionText, q.correctAnswer, correctOptVi, isGraphic),
              trapAlert: null,
            };
          }),
        });
      } else if (partNum === 5) {
        const q = rawGroup.questions[0];
        const qNum = allocQNum();
        const parsed = parsePart5QuestionTranslation(q.questionTranslation);
        const rawExp = cleanWatermarks(q.explanation || "");

        groups.push({
          groupCode,
          partNumber: 5,
          orderIndex,
          title: `Incomplete Sentence ${qNum}`,
          instructions: "Choose the word or phrase that best completes the sentence.",
          audioUrl: null,
          imageUrl: null,
          imageAlt: null,
          passageText: null,
          passages: [],
          transcriptSentences: [],
          evidenceRegions: [],
          targetVocabularies: [],
          questions: [
            {
              questionNumber: qNum,
              promptEn: q.questionText.trim(),
              promptVi: parsed.promptVi,
              correctChoice: q.correctAnswer,
              evidenceSentenceIds: [],
              options: CHOICES.map((c) => ({
                choice: c,
                textEn: cleanOptionText(q[`option${c}`]),
                textVi: parsed.optionsVi[c] || OPTION_VI_OVERRIDES[qNum]?.[c] || null,
                distractorExplanation:
                  c !== q.correctAnswer && parsed.distractorNotes[c] ? `${c}. ${parsed.distractorNotes[c]}` : null,
              })),
              explanation: buildPart5Reasoning(rawExp, q, parsed),
              trapAlert: null,
            },
          ],
        });
      } else if (partNum === 6) {
        const qNums = rawGroup.questions.map(() => allocQNum());
        const p6Data = PART6_PASSAGES[orderIndex];
        const passages = p6Data
          ? [
              {
                id: `${groupCode}-p1`,
                passageIndex: 1,
                title: p6Data.title,
                content: stripHtml(p6Data.htmlContent),
                htmlContent: p6Data.htmlContent,
                htmlContentVi: p6Data.htmlContentVi,
                imageUrl: null,
                imageAlt: null,
                evidenceRegions: [],
                bilingualSentences: [],
              },
            ]
          : [];

        const htmlAll = passages.map((p) => p.htmlContent || "").join("\n");

        groups.push({
          groupCode,
          partNumber: 6,
          orderIndex,
          title: p6Data?.title || `Text Completion (Q${qNums[0]}-${qNums[qNums.length - 1]})`,
          instructions: `Questions ${qNums[0]}-${qNums[qNums.length - 1]} refer to the following passage.`,
          audioUrl: null,
          imageUrl: null,
          imageAlt: null,
          passageText: null,
          passages,
          transcriptSentences: [],
          evidenceRegions: [],
          targetVocabularies: p6Data?.vocabularies || [],
          questions: rawGroup.questions.map((q, qIdx) => {
            const qNum = qNums[qIdx];
            const evId = `ev-${qNum}`;
            const hasEv = htmlAll.includes(`data-ev="${evId}"`);
            const parsed = parseQuestionTranslation(q.questionTranslation);
            const hasPrompt = q.questionText && q.questionText.trim().length > 0;

            return {
              questionNumber: qNum,
              promptEn: hasPrompt ? q.questionText.trim() : "",
              promptVi: parsed.promptVi || null,
              correctChoice: q.correctAnswer,
              evidenceSentenceIds: hasEv ? [evId] : [],
              options: CHOICES.map((c) => ({
                choice: c,
                textEn: cleanOptionText(q[`option${c}`]),
                textVi: parsed.optionsVi[c] || OPTION_VI_OVERRIDES[qNum]?.[c] || null,
                distractorExplanation: null,
              })),
              explanation: PART6_REASONING[qNum] || buildPart6ReasoningFallback(q.explanation, q, qNum, parsed, OPTION_VI_OVERRIDES),
              trapAlert: null,
            };
          }),
        });
      } else if (partNum === 7) {
        const qNums = rawGroup.questions.map(() => allocQNum());
        const p7Passages = PART7_PASSAGES[orderIndex] || [];
        const passages = p7Passages.map((p, i) => ({
          id: p.id || `${groupCode}-p${i + 1}`,
          passageIndex: p.passageIndex || i + 1,
          title: p.title,
          content: stripHtml(p.htmlContent),
          htmlContent: p.htmlContent,
          htmlContentVi: p.htmlContentVi,
          imageUrl: null,
          imageAlt: null,
          evidenceRegions: [],
          bilingualSentences: [],
        }));

        const combinedHtmlEn = passages.map((p) => p.htmlContent || "").join("\n");

        groups.push({
          groupCode,
          partNumber: 7,
          orderIndex,
          title: passages.map((p) => p.title).join(" / ") || `Reading Passage (Q${qNums[0]}-${qNums[qNums.length - 1]})`,
          instructions: `Questions ${qNums[0]}-${qNums[qNums.length - 1]} refer to the following ${passages.length > 1 ? "passages" : "passage"}.`,
          audioUrl: null,
          imageUrl: null,
          imageAlt: null,
          passageText: null,
          passages,
          transcriptSentences: [],
          evidenceRegions: [],
          targetVocabularies: [],
          questions: rawGroup.questions.map((q, qIdx) => {
            const qNum = qNums[qIdx];
            const evId = `ev-${qNum}`;
            const hasEv = combinedHtmlEn.includes(`data-ev="${evId}"`);
            const parsed = parseQuestionTranslation(q.questionTranslation);
            const correctOptVi = parsed.optionsVi[q.correctAnswer] || OPTION_VI_OVERRIDES[qNum]?.[q.correctAnswer] || "";

            return {
              questionNumber: qNum,
              promptEn: q.questionText.trim(),
              promptVi: parsed.promptVi,
              correctChoice: q.correctAnswer,
              evidenceSentenceIds: hasEv ? [evId] : [],
              options: CHOICES.map((c) => ({
                choice: c,
                textEn: cleanOptionText(q[`option${c}`]),
                textVi: parsed.optionsVi[c] || OPTION_VI_OVERRIDES[qNum]?.[c] || null,
                distractorExplanation: null,
              })),
              explanation: buildPart7Reasoning(q.questionText, q.correctAnswer, correctOptVi, passages.length),
              trapAlert: null,
            };
          }),
        });
      }
    });
  }

  const yearNum = args.year ? Number(args.year) : 2024;
  const rawSource = String(raw.source || "").trim();
  const normalizedSource = ["ETS", "Hacker", "Economy", "Custom"].find((s) =>
    rawSource.toLowerCase().startsWith(s.toLowerCase())
  ) || "Custom";

  const output = {
    title: raw.title || "TOEIC Practice Test",
    slug: raw.slug || "toeic-practice-test",
    source: normalizedSource,
    year: yearNum,
    durationMinutes: 120,
    description: cleanWatermarks(raw.description) || `${raw.title || "TOEIC"} full 200 questions.`,
    isPublished: false,
    groups,
  };

  const outPath = path.resolve(args.output);
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), "utf8");

  // Built-in validation report
  const partCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  const qNums = [];
  const missingVi = [];
  const missingEv = [];

  for (const g of groups) {
    for (const q of g.questions) {
      partCounts[g.partNumber]++;
      qNums.push(q.questionNumber);
      if (g.partNumber >= 3) {
        if (q.options.some((o) => !o.textVi) || (g.partNumber !== 6 && !q.promptVi)) {
          missingVi.push(`P${g.partNumber} Q${q.questionNumber}`);
        }
      }
      if ([3, 4, 6, 7].includes(g.partNumber) && q.evidenceSentenceIds.length === 0) {
        missingEv.push(`P${g.partNumber} Q${q.questionNumber}`);
      }
    }
  }

  console.log(`Wrote: ${outPath} (${groups.length} groups, ${qNums.length} questions)`);
  console.log("Part counts:", partCounts);
  console.log("Sequential 1..200:", qNums.length === 200 && qNums.every((n, i) => n === i + 1));
  console.log("Missing translations (Parts 3-7):", missingVi.length, missingVi.slice(0, 10));
  console.log("Missing evidence IDs (Parts 3,4,6,7):", missingEv.length, missingEv.slice(0, 10));
  console.log("Manual image upload groups:", manualImageGroups.length, manualImageGroups);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
