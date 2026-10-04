"use client";

import { useMemo } from "react";
import { Mail, ListOrdered, Send, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmailPracticeSummaryDto } from "@/types/email-practice";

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
        <Card key={item.title} className="rounded-2xl border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {item.title}
            </CardTitle>
            <div className={`size-9 rounded-xl flex items-center justify-center ${item.color}`}>
              <item.icon className="size-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-16" /> : item.value}
            </div>
            <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
