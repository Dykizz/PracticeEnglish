import { useMemo } from "react";
import { Mail, ListOrdered, Send, Sparkles } from "lucide-react";
import { EmailPracticeSummaryDto } from "@/types/email-practice";
import { StatCard } from "@/components/admin/StatCard";

interface EmailStatsProps {
  emails: EmailPracticeSummaryDto[];
  isLoading: boolean;
}

export function EmailStats({ emails, isLoading }: EmailStatsProps) {
  const stats = useMemo(() => {
    const totalEmails = emails.length;
    const totalSentences = emails.reduce((acc, e) => acc + (e.totalSentences || 0), 0);
    const totalSubmissions = emails.reduce((acc, e) => acc + (e.totalSubmissions || 0), 0);
    const uniqueRecipientsCount = new Set(emails.map((e) => e.recipient).filter(Boolean)).size;

    return [
      {
        title: "Tổng bài viết email",
        value: totalEmails,
        desc: "Bài luyện email trong kho",
        icon: Mail,
        color: "bg-blue-500/10 text-blue-500",
      },
      {
        title: "Tổng câu luyện tập",
        value: totalSentences,
        desc: "Câu dịch thư tín Anh - Việt",
        icon: ListOrdered,
        color: "bg-emerald-500/10 text-emerald-500",
      },
      {
        title: "Lượt nộp bài",
        value: totalSubmissions,
        desc: "Bài nộp từ toàn bộ học viên",
        icon: Sparkles,
        color: "bg-amber-500/10 text-amber-500",
      },
      {
        title: "Đối tượng người nhận",
        value: uniqueRecipientsCount,
        desc: "Đối tượng giao tiếp thương mại",
        icon: Send,
        color: "bg-purple-500/10 text-purple-500",
      },
    ];
  }, [emails]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item) => (
        <StatCard key={item.title} {...item} isLoading={isLoading} />
      ))}
    </div>
  );
}
