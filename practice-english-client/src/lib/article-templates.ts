import { ArticleType } from "@/types/article";

/**
 * 1. MẪU BÀI ĐỌC NGỮ CẢNH (READING TEMPLATE)
 */
export const SAMPLE_READING_JSON_TEMPLATE = `{
  "type": "Reading",
  "level": "Intermediate",
  "titleEn": "The Art of Vietnamese Coffee: Slow Sips in a Fast World",
  "titleVi": "Nghệ thuật Cà phê Việt: Nhấp từng ngụm chậm giữa thế giới vội vã",
  "slug": "the-art-of-vietnamese-coffee",
  "promptHtml": "<p>Khám phá nét văn hóa độc đáo của cà phê phin truyền thống Việt Nam giữa nhịp sống hiện đại.</p>",
  "summary": "Khám phá nét văn hóa thưởng thức cà phê phin độc đáo của người Việt, nơi mỗi giọt cà phê tí tách là một khoảnh khắc lắng đọng.",
  "readTimeMinutes": 3,
  "isPublished": true,
  "paragraphs": [
    {
      "paragraphIndex": 1,
      "englishText": "In the bustling streets of Hanoi, coffee is more than just a drink; it is a ritual of patience and contemplation. While modern cafes rush to serve espresso in paper cups, traditional sidewalk stalls still brew coffee drop by drop.",
      "vietnameseText": "Trên những con phố nhộn nhịp của Hà Nội, cà phê không chỉ là một thức uống; đó là một nghi thức của sự kiên nhẫn và chiêm nghiệm. Trong khi các quán cà phê hiện đại vội vã phục vụ espresso trong cốc giấy, những quán cóc vỉa hè truyền thống vẫn chầm chậm pha từng giọt cà phê tí tách.",
      "sentences": [
        {
          "orderIndex": 0,
          "englishText": "In the bustling streets of Hanoi, coffee is more than just a drink; it is a ritual of patience and contemplation.",
          "vietnameseText": "Trên những con phố nhộn nhịp của Hà Nội, cà phê không chỉ là một thức uống; đó là một nghi thức của sự kiên nhẫn và chiêm nghiệm.",
          "vocabularies": [
            {
              "word": "bustling",
              "phonetic": "/ˈbʌs.lɪŋ/",
              "partOfSpeech": "Adjective",
              "cefrLevel": "B2",
              "vietnameseMeaning": "nhộn nhịp, hối hả, tấp nập",
              "englishDefinition": "full of busy activity, crowded and lively",
              "collocations": ["bustling streets", "bustling city", "bustling with life"],
              "mnemonic": "Gợi nhớ từ 'bustle' nghe như tiếng bước chân rộn rã, tấp nập trên phố."
            },
            {
              "word": "contemplation",
              "phonetic": "/ˌkɒn.təmˈpleɪ.ʃən/",
              "partOfSpeech": "Noun",
              "cefrLevel": "C1",
              "vietnameseMeaning": "sự chiêm nghiệm, trầm ngâm sâu sắc",
              "englishDefinition": "deep reflective thought or quiet observation",
              "collocations": ["deep contemplation", "quiet contemplation", "lost in contemplation"],
              "mnemonic": "Gợi nhớ chữ 'contemplate' là ngắm nghía, chiêm nghiệm kỹ lưỡng từng khoảnh khắc."
            }
          ],
          "grammarHints": [
            {
              "pattern": "more than just + Noun",
              "usage": "Nhấn mạnh đối tượng vượt lên trên định nghĩa thông thường"
            }
          ]
        },
        {
          "orderIndex": 1,
          "englishText": "While modern cafes rush to serve espresso in paper cups, traditional sidewalk stalls still brew coffee drop by drop.",
          "vietnameseText": "Trong khi các quán cà phê hiện đại vội vã phục vụ espresso trong cốc giấy, những quán cóc vỉa hè truyền thống vẫn chầm chậm pha từng giọt cà phê tí tách.",
          "vocabularies": [
            {
              "word": "brew",
              "phonetic": "/bruː/",
              "partOfSpeech": "Verb",
              "cefrLevel": "B1",
              "vietnameseMeaning": "pha (trà, cà phê), ủ bia",
              "englishDefinition": "to make a hot drink like tea or coffee by soaking ingredients in hot water",
              "collocations": ["brew coffee", "brew tea", "freshly brewed"],
              "mnemonic": "Âm 'brew' tựa như tiếng nước sôi sùng sục pha cà phê."
            }
          ],
          "grammarHints": [
            {
              "pattern": "While + Clause 1, Clause 2",
              "usage": "Diễn tả sự tương phản, đối lập giữa 2 mệnh đề"
            }
          ]
        }
      ]
    }
  ]
}`;

/**
 * 2. MẪU BÀI LUẬN HỌC THUẬT (ESSAY / TASK 2 TEMPLATE)
 */
export const SAMPLE_ESSAY_JSON_TEMPLATE = `{
  "type": "Essay",
  "level": "Advanced",
  "titleEn": "The Impact of Artificial Intelligence on the Modern Workforce",
  "titleVi": "Tác động của Trí tuệ Nhân tạo đối với Lực lượng Lao động Hiện đại",
  "slug": "impact-of-ai-on-modern-workforce",
  "promptHtml": "<p><strong>Writing Task 2:</strong> Some people believe that artificial intelligence will replace human workers and cause widespread unemployment, while others argue that it will generate unprecedented job opportunities. Discuss both views and give your opinion.</p>",
  "summary": "Bài luận học thuật phân tích tác động hai chiều của trí tuệ nhân tạo đối với thị trường lao động, thảo luận nguy cơ thay thế việc làm và triển vọng hình thành các ngành nghề mới.",
  "readTimeMinutes": 4,
  "isPublished": true,
  "paragraphs": [
    {
      "paragraphIndex": 1,
      "englishText": "The rapid advancement of artificial intelligence has sparked intense debate regarding the future of human employment. While skeptics fear widespread job obsolescence, proponents contend that automation will serve as a catalyst for new industries.",
      "vietnameseText": "Sự phát triển nhanh chóng của trí tuệ nhân tạo đã làm dấy lên cuộc tranh luận gay gắt về tương lai việc làm của con người. Trong khi những người hoài nghi lo sợ sự lỗi thời việc làm trên diện rộng, những người ủng hộ lại cho rằng tự động hóa sẽ đóng vai trò như một chất xúc tác cho các ngành công nghiệp mới.",
      "sentences": [
        {
          "orderIndex": 0,
          "englishText": "The rapid advancement of artificial intelligence has sparked intense debate regarding the future of human employment.",
          "vietnameseText": "Sự phát triển nhanh chóng của trí tuệ nhân tạo đã làm dấy lên cuộc tranh luận gay gắt về tương lai việc làm của con người.",
          "vocabularies": [
            {
              "word": "spark",
              "phonetic": "/spɑːrk/",
              "partOfSpeech": "Verb",
              "cefrLevel": "B2",
              "vietnameseMeaning": "làm dấy lên, khơi mào",
              "englishDefinition": "to cause the start of something, especially an argument or fight",
              "collocations": ["spark debate", "spark controversy", "spark interest"],
              "mnemonic": "Gợi nhớ 'tia lửa' (spark) châm ngòi bùng lên ngọn lửa tranh cãi."
            }
          ],
          "grammarHints": [
            {
              "pattern": "The + rapid / steady + advancement of + Noun + has sparked + Noun",
              "usage": "Cấu trúc mở bài luận kinh điển để nêu vấn đề thời sự đang gây tranh luận."
            }
          ]
        },
        {
          "orderIndex": 1,
          "englishText": "While skeptics fear widespread job obsolescence, proponents contend that automation will serve as a catalyst for new industries.",
          "vietnameseText": "Trong khi những người hoài nghi lo sợ sự lỗi thời việc làm trên diện rộng, những người ủng hộ lại cho rằng tự động hóa sẽ đóng vai trò như một chất xúc tác cho các ngành công nghiệp mới.",
          "vocabularies": [
            {
              "word": "obsolescence",
              "phonetic": "/ˌɑːb.səˈles.əns/",
              "partOfSpeech": "Noun",
              "cefrLevel": "C1",
              "vietnameseMeaning": "sự lỗi thời, sự không còn được sử dụng",
              "englishDefinition": "the state of being which occurs when an object or service is no longer needed",
              "collocations": ["job obsolescence", "technological obsolescence", "built-in obsolescence"],
              "mnemonic": "Bắt nguồn từ tính từ 'obsolete' (lỗi thời, cổ lỗ)."
            },
            {
              "word": "catalyst",
              "phonetic": "/ˈkæt̬.əl.ɪst/",
              "partOfSpeech": "Noun",
              "cefrLevel": "B2",
              "vietnameseMeaning": "chất xúc tác, tác nhân thúc đẩy",
              "englishDefinition": "an event or person that causes great change",
              "collocations": ["serve as a catalyst", "catalyst for change", "powerful catalyst"],
              "mnemonic": "Thuật ngữ hóa học chỉ chất làm tăng tốc độ phản ứng."
            }
          ],
          "grammarHints": [
            {
              "pattern": "While + Clause 1 (Skeptics fear...), Clause 2 (Proponents contend...)",
              "usage": "Cấu trúc đối chiếu hai luồng quan điểm trái chiều trong câu luận điểm."
            }
          ]
        }
      ]
    }
  ]
}`;

/**
 * 3. MẪU THƯ THƯƠNG MẠI / EMAIL CÔNG SỞ (BUSINESS EMAIL TEMPLATE)
 */
export const SAMPLE_EMAIL_JSON_TEMPLATE = `{
  "type": "Email",
  "level": "Intermediate",
  "titleEn": "Inquiry Regarding Delayed Delivery of Order #PO-8821",
  "titleVi": "Thư trao đổi về việc giao hàng chậm trễ cho đơn hàng #PO-8821",
  "slug": "inquiry-delayed-delivery-po-8821",
  "promptHtml": "<p><strong>Tình huống:</strong> Bạn là Trưởng phòng Mua hàng tại một công ty thiết bị. Đơn hàng linh kiện số <strong>#PO-8821</strong> đặt từ đối tác Apex Logistics đã quá hạn giao 5 ngày làm việc mà chưa có thông báo cập nhật.</p><p><strong>Yêu cầu:</strong> Viết email chuyên nghiệp gửi Quản lý Tài khoản (Account Manager) để hỏi thăm tình trạng đơn hàng, giải thích việc dây chuyền sản xuất bị gián đoạn và yêu cầu xác nhận thời điểm giao hàng chính xác.</p>",
  "summary": "Email thương mại chuyên nghiệp nhằm hối thúc tiến độ giao hàng đối tác, nêu rõ tác động gián đoạn sản xuất và đề nghị phương án hỗ trợ vận chuyển hỏa tốc.",
  "readTimeMinutes": 3,
  "isPublished": true,
  "paragraphs": [
    {
      "paragraphIndex": 1,
      "englishText": "Dear Mr. Harrison, I am writing to inquire about the current status of purchase order #PO-8821, which was scheduled for delivery on November 3rd. According to our warehouse records, the shipment has not yet arrived, and we have not received any prior notification regarding an unexpected delay.",
      "vietnameseText": "Kính gửi ông Harrison, Tôi viết thư này để hỏi thăm về tình trạng hiện tại của đơn đặt hàng số #PO-8821, vốn được lên lịch giao vào ngày 3 tháng 11. Theo ghi nhận tại kho hàng của chúng tôi, lô hàng vẫn chưa đến nơi và chúng tôi cũng chưa nhận được bất kỳ thông báo trước nào về sự chậm trễ ngoài dự kiến này.",
      "sentences": [
        {
          "orderIndex": 0,
          "englishText": "Dear Mr. Harrison, I am writing to inquire about the current status of purchase order #PO-8821, which was scheduled for delivery on November 3rd.",
          "vietnameseText": "Kính gửi ông Harrison, Tôi viết thư này để hỏi thăm về tình trạng hiện tại của đơn đặt hàng số #PO-8821, vốn được lên lịch giao vào ngày 3 tháng 11.",
          "vocabularies": [
            {
              "word": "inquire",
              "phonetic": "/ɪnˈkwaɪər/",
              "partOfSpeech": "Verb",
              "cefrLevel": "B2",
              "vietnameseMeaning": "hỏi thăm, điều tra thông tin một cách trang trọng",
              "englishDefinition": "to ask for information from someone in a formal way",
              "collocations": ["inquire about", "inquire whether", "write to inquire"],
              "mnemonic": "Gần giống 'query' (câu hỏi tra cứu dữ liệu), mang nghĩa hỏi thăm chính thức."
            }
          ],
          "grammarHints": [
            {
              "pattern": "I am writing to + Verb (inquire / inform / request)",
              "usage": "Cấu trúc mở đầu thư thương mại chuẩn mực để nêu mục đích viết thư."
            }
          ]
        },
        {
          "orderIndex": 1,
          "englishText": "According to our warehouse records, the shipment has not yet arrived, and we have not received any prior notification regarding an unexpected delay.",
          "vietnameseText": "Theo ghi nhận tại kho hàng của chúng tôi, lô hàng vẫn chưa đến nơi và chúng tôi cũng chưa nhận được bất kỳ thông báo trước nào về sự chậm trễ ngoài dự kiến này.",
          "vocabularies": [
            {
              "word": "shipment",
              "phonetic": "/ˈʃɪp.mənt/",
              "partOfSpeech": "Noun",
              "cefrLevel": "B1",
              "vietnameseMeaning": "lô hàng, chuyến hàng vận chuyển",
              "englishDefinition": "an amount of goods sent together to a place",
              "collocations": ["track a shipment", "shipment delay", "receive a shipment"],
              "mnemonic": "Bắt nguồn từ 'ship' (tàu thuyền vận chuyển) + đuôi danh từ '-ment'."
            },
            {
              "word": "notification",
              "phonetic": "/ˌnoʊ.t̬ə.fəˈkeɪ.ʃən/",
              "partOfSpeech": "Noun",
              "cefrLevel": "B2",
              "vietnameseMeaning": "thông báo chính thức",
              "englishDefinition": "the act of telling someone officially about something",
              "collocations": ["prior notification", "official notification", "written notification"],
              "mnemonic": "Bắt nguồn từ động từ 'notify' (thông báo)."
            }
          ],
          "grammarHints": [
            {
              "pattern": "According to + Noun phrase",
              "usage": "Trích dẫn căn cứ xác thực, tạo tính thuyết phục và chuyên nghiệp."
            }
          ]
        }
      ]
    },
    {
      "paragraphIndex": 2,
      "englishText": "This delay is causing significant disruption to our upcoming manufacturing schedule. Could you please provide an updated tracking number and confirm the revised estimated time of arrival by 3:00 PM today? We would appreciate your prompt response so that we can adjust our operational planning accordingly.",
      "vietnameseText": "Sự chậm trễ này đang gây ra sự gián đoạn nghiêm trọng đối với tiến độ sản xuất sắp tới của chúng tôi. Ông vui lòng cung cấp mã vận đơn mới cập nhật và xác nhận thời gian giao hàng dự kiến điều chỉnh trước 3:00 chiều hôm nay được không? Chúng tôi rất cảm kích phản hồi nhanh chóng của ông để chúng tôi có thể điều chỉnh kế hoạch vận hành tương ứng.",
      "sentences": [
        {
          "orderIndex": 2,
          "englishText": "This delay is causing significant disruption to our upcoming manufacturing schedule.",
          "vietnameseText": "Sự chậm trễ này đang gây ra sự gián đoạn nghiêm trọng đối với tiến độ sản xuất sắp tới của chúng tôi.",
          "vocabularies": [
            {
              "word": "disruption",
              "phonetic": "/dɪsˈrʌp.ʃən/",
              "partOfSpeech": "Noun",
              "cefrLevel": "B2",
              "vietnameseMeaning": "sự gián đoạn, sự đình trệ",
              "englishDefinition": "an interruption in the normal progress or flow of something",
              "collocations": ["cause disruption", "major disruption", "minimize disruption"],
              "mnemonic": "Tiền tố 'dis-' (lệch đi) + 'rupt' (bị vỡ/đứt quãng) -> gián đoạn."
            }
          ],
          "grammarHints": [
            {
              "pattern": "cause + Adjective + disruption to + Noun",
              "usage": "Diễn đạt mức độ ảnh hưởng tiêu cực của một sự cố đến tiến độ/hoạt động."
            }
          ]
        },
        {
          "orderIndex": 3,
          "englishText": "Could you please provide an updated tracking number and confirm the revised estimated time of arrival by 3:00 PM today?",
          "vietnameseText": "Ông vui lòng cung cấp mã vận đơn mới cập nhật và xác nhận thời gian giao hàng dự kiến điều chỉnh trước 3:00 chiều hôm nay được không?",
          "vocabularies": [
            {
              "word": "revised",
              "phonetic": "/rɪˈvaɪzd/",
              "partOfSpeech": "Adjective",
              "cefrLevel": "B2",
              "vietnameseMeaning": "đã được sửa đổi, đã được điều chỉnh lại",
              "englishDefinition": "altered or amended to reflect recent changes or corrections",
              "collocations": ["revised schedule", "revised estimate", "revised edition"],
              "mnemonic": "Động từ 'revise' (xem lại, chỉnh lại) chuyển thành tính từ bằng đuôi '-ed'."
            }
          ],
          "grammarHints": [
            {
              "pattern": "Could you please + Verb (bare infinitive)",
              "usage": "Đưa ra lời đề nghị hoặc yêu cầu lịch sự, tôn trọng đối tác."
            }
          ]
        },
        {
          "orderIndex": 4,
          "englishText": "We would appreciate your prompt response so that we can adjust our operational planning accordingly.",
          "vietnameseText": "Chúng tôi rất cảm kích phản hồi nhanh chóng của ông để chúng tôi có thể điều chỉnh kế hoạch vận hành tương ứng.",
          "vocabularies": [
            {
              "word": "prompt",
              "phonetic": "/prɑːmpt/",
              "partOfSpeech": "Adjective",
              "cefrLevel": "B2",
              "vietnameseMeaning": "nhanh chóng, ngay lập tức không chậm trễ",
              "englishDefinition": "done quickly, without delay, on time",
              "collocations": ["prompt response", "prompt action", "prompt delivery"],
              "mnemonic": "Âm 'prompt' nghe nhanh gọn, tượng trưng cho sự dứt khoát kịp thời."
            },
            {
              "word": "accordingly",
              "phonetic": "/əˈkɔːr.dɪŋ.li/",
              "partOfSpeech": "Adverb",
              "cefrLevel": "C1",
              "vietnameseMeaning": "tương ứng, phù hợp với hoàn cảnh",
              "englishDefinition": "in a way that is suitable or right for the situation",
              "collocations": ["act accordingly", "adjust accordingly", "respond accordingly"],
              "mnemonic": "Bắt nguồn từ 'accord' (phù hợp, nhất trí)."
            }
          ],
          "grammarHints": [
            {
              "pattern": "We would appreciate your prompt response + so that + Clause",
              "usage": "Câu kết thúc thư vừa nhã nhặn vừa tạo động lực để đối phương ưu tiên phản hồi."
            }
          ]
        }
      ]
    }
  ]
}`;

/**
 * Danh sách toàn bộ các template mẫu JSON
 */
export const ARTICLE_JSON_TEMPLATES = [
  {
    type: ArticleType.Reading,
    shortLabel: "Mẫu Reading",
    label: "Mẫu Bài đọc (Reading)",
    template: SAMPLE_READING_JSON_TEMPLATE,
  },
  {
    type: ArticleType.Essay,
    shortLabel: "Mẫu Essay",
    label: "Mẫu Bài luận (Essay)",
    template: SAMPLE_ESSAY_JSON_TEMPLATE,
  },
  {
    type: ArticleType.Email,
    shortLabel: "Mẫu Email",
    label: "Mẫu Email công sở",
    template: SAMPLE_EMAIL_JSON_TEMPLATE,
  },
];

