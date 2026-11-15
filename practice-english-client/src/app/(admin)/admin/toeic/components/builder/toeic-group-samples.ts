import {
  CefrLevel,
  PartOfSpeech,
  ToeicOptionChoice,
  ToeicPartNumber,
} from "@/types/toeic";
import { UpsertToeicGroupDto } from "@/types/toeic-dto";

type GroupSampleTemplate = Omit<
  UpsertToeicGroupDto,
  "groupCode" | "partNumber" | "orderIndex"
>;

const SAMPLE_BY_PART: Record<ToeicPartNumber, GroupSampleTemplate> = {
  1: {
    title: "Part 1 • Office Meeting Room",
    instructions:
      "Look at the picture and listen to the four statements. Choose the statement that best describes the picture.",
    imageAlt: "A woman presenting charts to colleagues in a conference room.",
    transcriptSentences: [
      {
        id: "s-p1-1",
        orderIndex: 1,
        speaker: "Narrator",
        englishText: "(A) The woman is adjusting a projector.",
        vietnameseText: "(A) Người phụ nữ đang điều chỉnh máy chiếu.",
      },
      {
        id: "s-p1-2",
        orderIndex: 2,
        speaker: "Narrator",
        englishText: "(B) Some people are gathered around a conference table.",
        vietnameseText: "(B) Một vài người đang tụ họp quanh bàn họp.",
      },
      {
        id: "s-p1-3",
        orderIndex: 3,
        speaker: "Narrator",
        englishText: "(C) Papers are scattered across the floor.",
        vietnameseText: "(C) Giấy tờ đang vương vãi trên sàn.",
      },
      {
        id: "s-p1-4",
        orderIndex: 4,
        speaker: "Narrator",
        englishText: "(D) A man is leaving the meeting room.",
        vietnameseText: "(D) Một người đàn ông đang rời khỏi phòng họp.",
      },
    ],
    targetVocabularies: [
      {
        id: "v-p1-1",
        word: "gather around",
        phonetic: "/ˈɡæð.ər əˈraʊnd/",
        partOfSpeech: PartOfSpeech.PhrasalVerb,
        cefrLevel: CefrLevel.B1,
        vietnameseMeaning: "tụ họp, quây quần xung quanh",
        exampleEn: "Colleagues gathered around the table for a briefing.",
        exampleVi: "Các đồng nghiệp tụ họp quanh bàn để họp ngắn.",
      },
    ],
    questions: [
      {
        questionNumber: 1,
        promptEn: "",
        promptVi: "",
        correctChoice: ToeicOptionChoice.B,
        evidenceSentenceIds: ["s-p1-2"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "Statement A", textVi: "Phương án A" },
          { choice: ToeicOptionChoice.B, textEn: "Statement B", textVi: "Phương án B" },
          { choice: ToeicOptionChoice.C, textEn: "Statement C", textVi: "Phương án C" },
          { choice: ToeicOptionChoice.D, textEn: "Statement D", textVi: "Phương án D" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (B).** Trong tranh có nhiều người đang ngồi và đứng quanh bàn họp (`gathered around a conference table`).\n- **(A)** Sai hành động: không ai chạm vào máy chiếu.\n- **(C)** Sai vị trí: tài liệu đặt gọn trên bàn, không phải trên sàn.\n- **(D)** Sai hành động: mọi người đều đang hướng về bảng trình bày.",
        },
      },
    ],
  },

  2: {
    title: "Part 2 • Question-Response (Time / Schedule)",
    instructions: "Listen to the question and three responses. Choose the best response.",
    transcriptSentences: [
      {
        id: "s-p2-1",
        orderIndex: 1,
        speaker: "Woman",
        englishText: "When is the quarterly budget report due?",
        vietnameseText: "Khi nào phải nộp báo cáo ngân sách hàng quý?",
      },
      {
        id: "s-p2-2",
        orderIndex: 2,
        speaker: "Man",
        englishText: "(A) Yes, the budget was approved.",
        vietnameseText: "(A) Vâng, ngân sách đã được phê duyệt.",
      },
      {
        id: "s-p2-3",
        orderIndex: 3,
        speaker: "Man",
        englishText: "(B) By five o'clock this Friday.",
        vietnameseText: "(B) Trước 5 giờ chiều thứ Sáu này.",
      },
      {
        id: "s-p2-4",
        orderIndex: 4,
        speaker: "Man",
        englishText: "(C) In the accounting department.",
        vietnameseText: "(C) Ở phòng kế toán.",
      },
    ],
    targetVocabularies: [
      {
        id: "v-p2-1",
        word: "quarterly",
        phonetic: "/ˈkwɔː.təl.i/",
        partOfSpeech: PartOfSpeech.Adjective,
        cefrLevel: CefrLevel.B2,
        vietnameseMeaning: "hàng quý (3 tháng một lần)",
        exampleEn: "We review sales figures on a quarterly basis.",
        exampleVi: "Chúng tôi rà soát số liệu bán hàng theo quý.",
      },
    ],
    questions: [
      {
        questionNumber: 7,
        promptEn: "",
        promptVi: "",
        correctChoice: ToeicOptionChoice.B,
        evidenceSentenceIds: ["s-p2-1", "s-p2-3"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "Response A", textVi: "Phương án A" },
          { choice: ToeicOptionChoice.B, textEn: "Response B", textVi: "Phương án B" },
          { choice: ToeicOptionChoice.C, textEn: "Response C", textVi: "Phương án C" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (B).** Câu hỏi bắt đầu bằng **`When`** (Khi nào) → cần đáp án chỉ mốc thời gian (`By five o'clock this Friday`).\n- **(A)** Bẫy lặp từ `budget` nhưng trả lời `Yes/No` cho câu hỏi `When`.\n- **(C)** Trả lời địa điểm (`Where`), không khớp `When`.",
        },
      },
    ],
  },

  3: {
    title: "Part 3 • Rescheduling a Client Meeting",
    instructions:
      "Listen to the conversation between two colleagues and answer the three questions.",
    transcriptSentences: [
      {
        id: "s-p3-1",
        orderIndex: 1,
        speaker: "Woman",
        englishText:
          "Hi Mark, Ms. Tanaka just called to say her flight from Tokyo was delayed.",
        vietnameseText:
          "Chào Mark, cô Tanaka vừa gọi báo chuyến bay từ Tokyo của cô ấy bị trễ.",
      },
      {
        id: "s-p3-2",
        orderIndex: 2,
        speaker: "Man",
        englishText:
          "Oh no. Does that mean we need to push back our 2:00 P.M. contract review?",
        vietnameseText:
          "Ôi không. Vậy có nghĩa là chúng ta phải dời buổi rà soát hợp đồng lúc 2 giờ chiều sao?",
      },
      {
        id: "s-p3-3",
        orderIndex: 3,
        speaker: "Woman",
        englishText:
          "Yes, she asked if we could meet at 10:00 A.M. tomorrow instead. I'll reserve Conference Room B.",
        vietnameseText:
          "Đúng vậy, cô ấy hỏi chúng ta có thể họp lúc 10 giờ sáng mai thay thế không. Tôi sẽ đặt phòng họp B.",
      },
    ],
    targetVocabularies: [
      {
        id: "v-p3-1",
        word: "push back",
        phonetic: "/pʊʃ bæk/",
        partOfSpeech: PartOfSpeech.PhrasalVerb,
        cefrLevel: CefrLevel.B2,
        vietnameseMeaning: "dời lại, hoãn lại",
        exampleEn: "We had to push back the launch date by two weeks.",
        exampleVi: "Chúng tôi phải dời ngày ra mắt lại hai tuần.",
      },
    ],
    questions: [
      {
        questionNumber: 32,
        promptEn: "Why did Ms. Tanaka call?",
        promptVi: "Tại sao cô Tanaka lại gọi điện?",
        correctChoice: ToeicOptionChoice.A,
        evidenceSentenceIds: ["s-p3-1"],
        options: [
          {
            choice: ToeicOptionChoice.A,
            textEn: "Her flight was delayed.",
            textVi: "Chuyến bay của cô ấy bị trễ.",
          },
          {
            choice: ToeicOptionChoice.B,
            textEn: "She lost her contract.",
            textVi: "Cô ấy làm mất hợp đồng.",
          },
          {
            choice: ToeicOptionChoice.C,
            textEn: "She needed directions to the office.",
            textVi: "Cô ấy cần chỉ đường tới văn phòng.",
          },
          {
            choice: ToeicOptionChoice.D,
            textEn: "She wanted to cancel the order.",
            textVi: "Cô ấy muốn hủy đơn hàng.",
          },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (A).** Người phụ nữ nói rõ: *`her flight from Tokyo was delayed`*.",
        },
      },
      {
        questionNumber: 33,
        promptEn: "What was originally scheduled for 2:00 P.M.?",
        promptVi: "Sự kiện nào ban đầu được lên lịch lúc 2 giờ chiều?",
        correctChoice: ToeicOptionChoice.C,
        evidenceSentenceIds: ["s-p3-2"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "A staff training", textVi: "Buổi đào tạo nhân viên" },
          { choice: ToeicOptionChoice.B, textEn: "An airport pickup", textVi: "Việc đón ở sân bay" },
          { choice: ToeicOptionChoice.C, textEn: "A contract review", textVi: "Buổi rà soát hợp đồng" },
          { choice: ToeicOptionChoice.D, textEn: "A product demo", textVi: "Buổi giới thiệu sản phẩm" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (C).** Người đàn ông hỏi về *`our 2:00 P.M. contract review`*.",
        },
      },
      {
        questionNumber: 34,
        promptEn: "What will the woman probably do next?",
        promptVi: "Người phụ nữ có thể sẽ làm gì tiếp theo?",
        correctChoice: ToeicOptionChoice.D,
        evidenceSentenceIds: ["s-p3-3"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "Print new handouts", textVi: "In tài liệu mới" },
          { choice: ToeicOptionChoice.B, textEn: "Call the airline", textVi: "Gọi cho hãng hàng không" },
          { choice: ToeicOptionChoice.C, textEn: "Update the budget", textVi: "Cập nhật ngân sách" },
          { choice: ToeicOptionChoice.D, textEn: "Book a meeting room", textVi: "Đặt một phòng họp" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (D).** Ở câu cuối, cô ấy nói: *`I'll reserve Conference Room B`* (`reserve` = `book`).",
        },
      },
    ],
  },

  4: {
    title: "Part 4 • Company Shuttle Announcement",
    instructions: "Listen to the announcement and answer the three questions.",
    transcriptSentences: [
      {
        id: "s-p4-1",
        orderIndex: 1,
        speaker: "Narrator",
        englishText:
          "Attention all employees: starting next Monday, the main parking lot will be closed for repaving.",
        vietnameseText:
          "Xin toàn thể nhân viên chú ý: bắt đầu từ thứ Hai tuần tới, bãi đỗ xe chính sẽ đóng cửa để lát lại mặt đường.",
      },
      {
        id: "s-p4-2",
        orderIndex: 2,
        speaker: "Narrator",
        englishText:
          "During the two-week project, please park at the East Avenue garage, where a free shuttle bus will run every ten minutes.",
        vietnameseText:
          "Trong suốt dự án kéo dài hai tuần, vui lòng đỗ xe tại nhà xe East Avenue, nơi có xe buýt trung chuyển miễn phí chạy mỗi 10 phút.",
      },
      {
        id: "s-p4-3",
        orderIndex: 3,
        speaker: "Narrator",
        englishText:
          "Be sure to display your company ID badge when boarding the shuttle.",
        vietnameseText:
          "Hãy nhớ xuất trình thẻ nhân viên công ty khi lên xe trung chuyển.",
      },
    ],
    targetVocabularies: [
      {
        id: "v-p4-1",
        word: "repave",
        phonetic: "/ˌriːˈpeɪv/",
        partOfSpeech: PartOfSpeech.Verb,
        cefrLevel: CefrLevel.B2,
        vietnameseMeaning: "lát lại (mặt đường, bãi xe)",
        exampleEn: "The city plans to repave Main Street this summer.",
        exampleVi: "Thành phố dự kiến lát lại đường Main vào mùa hè này.",
      },
    ],
    questions: [
      {
        questionNumber: 71,
        promptEn: "Why will the main parking lot be closed?",
        promptVi: "Tại sao bãi đỗ xe chính sẽ đóng cửa?",
        correctChoice: ToeicOptionChoice.B,
        evidenceSentenceIds: ["s-p4-1"],
        options: [
          {
            choice: ToeicOptionChoice.A,
            textEn: "To host an outdoor event",
            textVi: "Để tổ chức sự kiện ngoài trời",
          },
          {
            choice: ToeicOptionChoice.B,
            textEn: "To resurface the pavement",
            textVi: "Để lát lại mặt đường",
          },
          {
            choice: ToeicOptionChoice.C,
            textEn: "To install electric chargers",
            textVi: "Để lắp đặt trạm sạc điện",
          },
          {
            choice: ToeicOptionChoice.D,
            textEn: "To expand the security gate",
            textVi: "Để mở rộng cổng bảo vệ",
          },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (B).** `repaving` được paraphrase thành `resurface the pavement`.",
        },
      },
      {
        questionNumber: 72,
        promptEn: "How often will the shuttle bus depart?",
        promptVi: "Xe buýt trung chuyển sẽ khởi hành bao lâu một chuyến?",
        correctChoice: ToeicOptionChoice.A,
        evidenceSentenceIds: ["s-p4-2"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "Every 10 minutes", textVi: "Mỗi 10 phút" },
          { choice: ToeicOptionChoice.B, textEn: "Every 15 minutes", textVi: "Mỗi 15 phút" },
          { choice: ToeicOptionChoice.C, textEn: "Every 20 minutes", textVi: "Mỗi 20 phút" },
          { choice: ToeicOptionChoice.D, textEn: "Every 30 minutes", textVi: "Mỗi 30 phút" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (A).** Thông báo nêu rõ: *`a free shuttle bus will run every ten minutes`*.",
        },
      },
      {
        questionNumber: 73,
        promptEn: "What are passengers asked to show when boarding?",
        promptVi: "Hành khách được yêu cầu xuất trình gì khi lên xe?",
        correctChoice: ToeicOptionChoice.C,
        evidenceSentenceIds: ["s-p4-3"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "A parking ticket", textVi: "Vé đỗ xe" },
          { choice: ToeicOptionChoice.B, textEn: "A driver's license", textVi: "Bằng lái xe" },
          { choice: ToeicOptionChoice.C, textEn: "An employee badge", textVi: "Thẻ nhân viên" },
          { choice: ToeicOptionChoice.D, textEn: "A digital voucher", textVi: "Phiếu điện tử" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (C).** Câu cuối yêu cầu: *`display your company ID badge`*.",
        },
      },
    ],
  },

  5: {
    title: "Part 5 • Word Form (Adverb)",
    instructions: "Choose the word or phrase that best completes the sentence.",
    targetVocabularies: [
      {
        id: "v-p5-1",
        word: "thoroughly",
        phonetic: "/ˈθʌr.ə.li/",
        partOfSpeech: PartOfSpeech.Adverb,
        cefrLevel: CefrLevel.B2,
        vietnameseMeaning: "một cách kỹ lưỡng, triệt để",
        exampleEn: "Please inspect the shipment thoroughly before signing.",
        exampleVi: "Vui lòng kiểm tra kỹ lô hàng trước khi ký nhận.",
      },
    ],
    questions: [
      {
        questionNumber: 101,
        promptEn:
          "All safety guidelines must be ______ reviewed by the engineering team before the factory opens.",
        promptVi:
          "Mọi hướng dẫn an toàn phải được đội ngũ kỹ sư xem xét ______ trước khi nhà máy mở cửa.",
        correctChoice: ToeicOptionChoice.D,
        evidenceSentenceIds: [],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "thorough", textVi: "kỹ lưỡng (tính từ)" },
          { choice: ToeicOptionChoice.B, textEn: "thoroughness", textVi: "sự kỹ lưỡng (danh từ)" },
          { choice: ToeicOptionChoice.C, textEn: "more thorough", textVi: "kỹ lưỡng hơn (so sánh hơn)" },
          { choice: ToeicOptionChoice.D, textEn: "thoroughly", textVi: "một cách kỹ lưỡng (trạng từ)" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (D) `thoroughly`.**\n- Vị trí chỗ trống nằm giữa trợ động từ bị động `must be` và phân từ hai `reviewed`.\n- Để bổ nghĩa cho động từ `reviewed`, ta cần một **trạng từ (Adverb)** → `thoroughly`.",
        },
      },
    ],
  },

  6: {
    title: "Part 6 • Internal Workshop Notice",
    instructions: "Read the text and choose the best option for each blank.",
    passages: [
      {
        id: "p-p6-sample-1",
        passageIndex: 1,
        title: "Notice",
        content: "",
        htmlContent: `<div class="space-y-3 text-sm leading-relaxed">
  <div class="border-b pb-2 text-xs text-muted-foreground">
    <div><strong>To:</strong> All Staff</div>
    <div><strong>From:</strong> Human Resources</div>
    <div><strong>Subject:</strong> Annual Compliance Workshop</div>
  </div>
  <p>Dear Team,</p>
  <p><span data-ev="ev-1">Our annual workplace compliance workshop will take place on Friday, May 16, from 9:00 A.M. to 11:30 A.M. in Conference Room B.</span> <span data-ev="ev-2">All full-time employees are <strong>(131) ______</strong> to attend this session.</span></p>
  <p>During the workshop, <span data-ev="ev-3">Mr. Lin will review updated data-privacy rules <strong>(132) ______</strong> affect our daily client communications.</span> <strong>(133) ______</strong>. Please bring your laptop so you can complete the short online quiz at the end.</p>
  <p><span data-ev="ev-4">If you have any scheduling conflicts, please notify your supervisor <strong>(134) ______</strong> Wednesday, May 14.</span></p>
</div>`,
        htmlContentVi: `<div class="space-y-3 text-sm leading-relaxed">
  <div class="border-b pb-2 text-xs text-muted-foreground">
    <div><strong>Gửi:</strong> Toàn thể nhân viên</div>
    <div><strong>Từ:</strong> Phòng Nhân sự</div>
    <div><strong>Chủ đề:</strong> Hội thảo Tuân thủ Thường niên</div>
  </div>
  <p>Thân gửi cả nhóm,</p>
  <p>Hội thảo tuân thủ quy định nơi làm việc thường niên sẽ diễn ra vào Thứ Sáu, ngày 16/5, từ 9:00 sáng đến 11:30 trưa tại Phòng họp B. Tất cả nhân viên toàn thời gian đều <strong>(131) ______</strong> tham dự buổi này.</p>
  <p>Trong hội thảo, ông Lin sẽ rà soát các quy tắc bảo mật dữ liệu mới <strong>(132) ______</strong> ảnh hưởng đến trao đổi hằng ngày với khách hàng. <strong>(133) ______</strong>. Vui lòng mang theo laptop để làm bài kiểm tra trực tuyến ngắn ở cuối buổi.</p>
  <p>Nếu bạn có lịch trùng, vui lòng báo cho quản lý trực tiếp <strong>(134) ______</strong> Thứ Tư, ngày 14/5.</p>
</div>`,
        imageUrl: null,
        imageAlt: null,
        evidenceRegions: [],
        bilingualSentences: [],
      },
    ],
    targetVocabularies: [
      {
        id: "v-p6-1",
        word: "compliance",
        phonetic: "/kəmˈplaɪ.əns/",
        partOfSpeech: PartOfSpeech.Noun,
        cefrLevel: CefrLevel.C1,
        vietnameseMeaning: "sự tuân thủ (quy định, luật lệ)",
        exampleEn: "All departments must ensure compliance with safety standards.",
        exampleVi: "Mọi phòng ban phải đảm bảo tuân thủ các tiêu chuẩn an toàn.",
      },
    ],
    questions: [
      {
        questionNumber: 131,
        promptEn: "Select the best option for blank (131).",
        promptVi: "Chọn phương án đúng cho chỗ trống (131).",
        correctChoice: ToeicOptionChoice.B,
        evidenceSentenceIds: ["ev-2"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "requiring", textVi: "đang yêu cầu" },
          { choice: ToeicOptionChoice.B, textEn: "required", textVi: "được yêu cầu" },
          { choice: ToeicOptionChoice.C, textEn: "requirement", textVi: "yêu cầu (danh từ)" },
          { choice: ToeicOptionChoice.D, textEn: "requires", textVi: "yêu cầu (động từ chia ngôi 3)" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (B) `required`.** Cấu trúc bị động `be required to + V` (được yêu cầu làm gì).",
        },
      },
      {
        questionNumber: 132,
        promptEn: "Select the best option for blank (132).",
        promptVi: "Chọn phương án đúng cho chỗ trống (132).",
        correctChoice: ToeicOptionChoice.C,
        evidenceSentenceIds: ["ev-3"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "who", textVi: "người mà" },
          { choice: ToeicOptionChoice.B, textEn: "whose", textVi: "của người mà" },
          { choice: ToeicOptionChoice.C, textEn: "that", textVi: "cái mà (đại từ quan hệ cho vật)" },
          { choice: ToeicOptionChoice.D, textEn: "what", textVi: "cái gì" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (C) `that`.** Thay thế cho danh từ chỉ vật `rules` đứng trước và làm chủ ngữ cho động từ `affect`.",
        },
      },
      {
        questionNumber: 133,
        promptEn: "Select the best sentence for blank (133).",
        promptVi: "Chọn câu phù hợp nhất cho chỗ trống (133).",
        correctChoice: ToeicOptionChoice.A,
        evidenceSentenceIds: ["ev-3"],
        options: [
          {
            choice: ToeicOptionChoice.A,
            textEn: "Printed reference guides will also be provided at the door.",
            textVi: "Tài liệu hướng dẫn bản in cũng sẽ được phát tại cửa.",
          },
          {
            choice: ToeicOptionChoice.B,
            textEn: "The cafeteria will close early for renovations.",
            textVi: "Căn-tin sẽ đóng cửa sớm để sửa chữa.",
          },
          {
            choice: ToeicOptionChoice.C,
            textEn: "She decided to retire after twenty years.",
            textVi: "Cô ấy quyết định nghỉ hưu sau hai mươi năm.",
          },
          {
            choice: ToeicOptionChoice.D,
            textEn: "Flights to Chicago were delayed due to snow.",
            textVi: "Các chuyến bay tới Chicago bị hoãn do tuyết.",
          },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (A).** Liên kết mạch lạc với nội dung buổi hội thảo và câu sau nhắc tới việc chuẩn bị laptop.",
        },
      },
      {
        questionNumber: 134,
        promptEn: "Select the best option for blank (134).",
        promptVi: "Chọn phương án đúng cho chỗ trống (134).",
        correctChoice: ToeicOptionChoice.D,
        evidenceSentenceIds: ["ev-4"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "among", textVi: "giữa (nhiều đối tượng)" },
          { choice: ToeicOptionChoice.B, textEn: "during", textVi: "trong suốt" },
          { choice: ToeicOptionChoice.C, textEn: "into", textVi: "vào trong" },
          { choice: ToeicOptionChoice.D, textEn: "by", textVi: "trước / chậm nhất là" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (D) `by`.** `by + mốc thời gian` mang nghĩa hạn chót (*chậm nhất là Thứ Tư, ngày 14/5*).",
        },
      },
    ],
  },

  7: {
    title: "Part 7 • Double Passage (Email & Workshop Schedule)",
    instructions: "Read the email and schedule, then answer the questions.",
    passages: [
      {
        id: "p-p7-sample-1",
        passageIndex: 1,
        title: "Document 1",
        content: "",
        htmlContent: `<div class="space-y-3 text-sm leading-relaxed">
  <div class="border-b pb-2 text-xs text-muted-foreground">
    <div><strong>From:</strong> Elena Rostova &lt;erostova@apexdesign.com&gt;</div>
    <div><strong>To:</strong> Design Team</div>
    <div><strong>Subject:</strong> UI/UX Summit Registration</div>
  </div>
  <p>Hi everyone,</p>
  <p><span data-ev="ev-1">Our department has reserved six passes for the City UI/UX Summit on Thursday, June 12.</span> <span data-ev="ev-2">Because our team is currently redesigning our mobile checkout flow, I strongly encourage everyone to attend the afternoon session led by David Kim.</span></p>
  <p>Please reply to this message by Friday if you would like a pass.</p>
</div>`,
        htmlContentVi: `<div class="space-y-3 text-sm leading-relaxed">
  <div class="border-b pb-2 text-xs text-muted-foreground">
    <div><strong>Từ:</strong> Elena Rostova</div>
    <div><strong>Đến:</strong> Nhóm Thiết kế</div>
    <div><strong>Chủ đề:</strong> Đăng ký Hội nghị UI/UX</div>
  </div>
  <p>Chào mọi người,</p>
  <p>Phòng ban của chúng ta đã đặt trước 6 vé tham dự Hội nghị UI/UX Thành phố vào Thứ Năm, ngày 12/6. Vì nhóm đang thiết kế lại luồng thanh toán trên di động, tôi khuyến khích mọi người tham dự phiên buổi chiều do David Kim dẫn dắt.</p>
  <p>Vui lòng phản hồi email này trước Thứ Sáu nếu bạn muốn nhận vé.</p>
</div>`,
        imageUrl: null,
        imageAlt: null,
        evidenceRegions: [],
        bilingualSentences: [],
      },
      {
        id: "p-p7-sample-2",
        passageIndex: 2,
        title: "Document 2",
        content: "",
        htmlContent: `<div class="space-y-2 text-sm">
  <p class="font-semibold">City UI/UX Summit — June 12 Schedule</p>
  <table>
    <thead>
      <tr>
        <th>Time</th>
        <th>Session</th>
        <th>Speaker</th>
        <th>Room</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>9:30 - 11:00 A.M.</td>
        <td>Accessible Typography</td>
        <td>Maria Lopez</td>
        <td>Hall A</td>
      </tr>
      <tr>
        <td>1:30 - 3:00 P.M.</td>
        <td><span data-ev="ev-3">Mobile Checkout Optimization</span></td>
        <td>David Kim</td>
        <td>Room 204</td>
      </tr>
    </tbody>
  </table>
</div>`,
        htmlContentVi: `<div class="space-y-2 text-sm">
  <p class="font-semibold">Lịch trình Hội nghị UI/UX Thành phố — 12/6</p>
  <table>
    <thead>
      <tr>
        <th>Thời gian</th>
        <th>Chuyên đề</th>
        <th>Diễn giả</th>
        <th>Phòng</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>9:30 - 11:00 sáng</td>
        <td>Typography dễ tiếp cận</td>
        <td>Maria Lopez</td>
        <td>Hội trường A</td>
      </tr>
      <tr>
        <td>1:30 - 3:00 chiều</td>
        <td>Tối ưu hóa thanh toán trên di động</td>
        <td>David Kim</td>
        <td>Phòng 204</td>
      </tr>
    </tbody>
  </table>
</div>`,
        imageUrl: null,
        imageAlt: null,
        evidenceRegions: [],
        bilingualSentences: [],
      },
    ],
    targetVocabularies: [
      {
        id: "v-p7-1",
        word: "optimization",
        phonetic: "/ˌɒp.tɪ.maɪˈzeɪ.ʃən/",
        partOfSpeech: PartOfSpeech.Noun,
        cefrLevel: CefrLevel.C1,
        vietnameseMeaning: "sự tối ưu hóa",
        exampleEn: "Checkout optimization helped raise conversion rates.",
        exampleVi: "Việc tối ưu hóa thanh toán giúp tăng tỷ lệ chuyển đổi.",
      },
    ],
    questions: [
      {
        questionNumber: 176,
        promptEn: "What is the main purpose of Elena Rostova's email?",
        promptVi: "Mục đích chính của email Elena Rostova là gì?",
        correctChoice: ToeicOptionChoice.A,
        evidenceSentenceIds: ["ev-1"],
        options: [
          {
            choice: ToeicOptionChoice.A,
            textEn: "To offer team members passes to an upcoming summit",
            textVi: "Cung cấp vé tham dự hội nghị sắp tới cho thành viên nhóm",
          },
          {
            choice: ToeicOptionChoice.B,
            textEn: "To announce a new mobile app launch date",
            textVi: "Thông báo ngày ra mắt ứng dụng di động mới",
          },
          {
            choice: ToeicOptionChoice.C,
            textEn: "To request feedback on a client presentation",
            textVi: "Xin góp ý cho bài thuyết trình khách hàng",
          },
          {
            choice: ToeicOptionChoice.D,
            textEn: "To postpone a weekly design meeting",
            textVi: "Hoãn buổi họp thiết kế hàng tuần",
          },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (A).** Elena thông báo phòng đã đặt 6 vé tham dự `City UI/UX Summit` và mời nhân viên đăng ký.",
        },
      },
      {
        questionNumber: 177,
        promptEn: "Where will the session recommended by Elena take place?",
        promptVi: "Phiên hội thảo mà Elena khuyên tham dự sẽ diễn ra ở đâu?",
        correctChoice: ToeicOptionChoice.C,
        evidenceSentenceIds: ["ev-2", "ev-3"],
        options: [
          { choice: ToeicOptionChoice.A, textEn: "Hall A", textVi: "Hội trường A" },
          { choice: ToeicOptionChoice.B, textEn: "Conference Room B", textVi: "Phòng họp B" },
          { choice: ToeicOptionChoice.C, textEn: "Room 204", textVi: "Phòng 204" },
          { choice: ToeicOptionChoice.D, textEn: "Main Lobby", textVi: "Sảnh chính" },
        ],
        explanation: {
          generalRationale:
            "**Đáp án đúng là (C) Room 204.**\n- Trong Email (`ev-2`), Elena khuyên tham dự phiên buổi chiều do **David Kim** dẫn dắt.\n- Đối chiếu bảng Lịch trình (`ev-3`), phiên của David Kim (*Mobile Checkout Optimization*, 1:30-3:00 P.M.) diễn ra tại **Room 204**.",
        },
      },
    ],
  },
};

export function getSampleGroupJson(partNumber: ToeicPartNumber): string {
  return JSON.stringify(SAMPLE_BY_PART[partNumber], null, 2);
}

