import { Inbox, FileText, Layers } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EmailPromptCardProps {
  sender?: string;
  recipient?: string;
  subject?: string;
  incomingEmail?: string;
  directions?: string[];
}

export function EmailPromptCard({
  sender,
  recipient,
  subject,
  incomingEmail,
  directions = [],
}: EmailPromptCardProps) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-2xs overflow-hidden">
      <CardHeader className="px-5 border-b border-border/50 bg-muted/20">
        <CardTitle className="text-sm md:text-base font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Layers className="size-4.5 text-primary" />
          <span>Yêu cầu đề bài</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm md:text-base leading-relaxed">
        <div className="space-y-2 p-4 rounded-xl bg-card border border-border/50">
          <span className="font-bold text-foreground text-sm md:text-base flex items-center gap-1.5">
            <Inbox className="size-4 text-blue-500" />
            <span>Thư đến (Incoming Email)</span>
          </span>

          <div className="bg-muted/30 rounded-lg p-3 text-sm md:text-base space-y-1.5 border border-border/40">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground w-12 shrink-0 font-medium">
                Từ:
              </span>
              <span className="font-semibold text-foreground">
                {sender || "—"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground w-12 shrink-0 font-medium">
                Tới:
              </span>
              <span className="font-semibold text-foreground">
                {recipient || "—"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground w-12 shrink-0 font-medium">
                Tiêu đề:
              </span>
              <span className="font-medium text-foreground">
                {subject || "—"}
              </span>
            </div>
          </div>

          <p className="whitespace-pre-line text-sm md:text-base leading-relaxed text-foreground/90 font-serif">
            {incomingEmail || "Chưa có nội dung thư đến."}
          </p>
        </div>

        <div className="space-y-2 p-4 rounded-xl bg-card border border-border/50">
          <span className="font-bold text-foreground text-sm md:text-base flex items-center gap-1.5">
            <FileText className="size-4 text-amber-500" />
            <span>Chỉ dẫn phản hồi (Directions)</span>
          </span>

          {directions && directions.length > 0 ? (
            <ul className="space-y-2 pt-1">
              {directions.map((dir, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm md:text-base text-foreground/90"
                >
                  <span className="size-5.5 rounded-full bg-primary/10 text-primary font-bold text-xs md:text-sm flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{dir}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm md:text-base text-muted-foreground italic pt-1">
              Phản hồi thông tin và giải quyết yêu cầu của bức thư.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
