import Link from "next/link";
import Image from "next/image";
import {
  Clock,
  Layers,
  Volume2,
  ExternalLink,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { cn, countWords } from "@/lib/utils";

interface AdminSpeakingPracticeCardProps {
  set: SpeakingPracticeDetailDto;
  onDelete: (set: SpeakingPracticeDetailDto) => void;
  className?: string;
}

export function AdminSpeakingPracticeCard({
  set,
  onDelete,
  className,
}: AdminSpeakingPracticeCardProps) {
  const sentenceCount = set.modelAnswer?.sections?.length || 0;
  const wordCount = countWords(
    set.modelAnswer?.sections?.map((s) => s.english).join(" ")
  );

  return (
    <Card
      className={cn(
        "group rounded-2xl border border-border/70 bg-card overflow-hidden shadow-2xs hover:shadow-md hover:border-border transition-all flex flex-col justify-between pt-0",
        className
      )}
    >
      <div>
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted border-b border-border/50">
          <Image
            src={set.imageUrl || "/images/speaking-demo.jpg"}
            alt={set.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-102"
            unoptimized
          />

          <div className="absolute top-2.5 left-2.5">
            <Badge
              variant="secondary"
              className="bg-background/90 backdrop-blur-xs text-foreground text-xs font-semibold px-2.5 py-0.5 rounded-lg border border-border/50 shadow-2xs"
            >
              {set.topicName || "TOEIC Speaking"}
            </Badge>
          </div>

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-xs text-white text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-lg border border-white/10 shadow-2xs">
            <Clock className="size-3 text-rose-400" />
            <span>
              {set.prepTimeTotal}s / {set.speakTimeTotal}s
            </span>
          </div>
        </div>

        <CardContent className="p-4 space-y-2">
          <Link
            href={`/admin/speaking-practice/${set.id}`}
            className="group/title block"
          >
            <h3 className="font-bold text-sm text-foreground group-hover/title:text-primary transition-colors line-clamp-2 leading-snug">
              {set.title}
            </h3>
          </Link>

          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-0.5">
            <span className="inline-flex items-center gap-1 font-medium">
              <Layers className="size-3.5 text-primary" />
              <span>{sentenceCount} câu</span>
            </span>
            <span className="text-border">•</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Volume2 className="size-3.5 text-emerald-500" />
              <span>~{wordCount} từ</span>
            </span>
          </div>
        </CardContent>
      </div>

      <div className="px-4 py-2.5 bg-muted/20 border-t border-border/50 flex items-center justify-between">
        <Link
          href={`/speaking-practice?id=${set.id}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
        >
          <ExternalLink className="size-3.5" />
          <span>Luyện tập</span>
        </Link>

        <div className="flex items-center gap-0.5">
          <Link
            href={`/admin/speaking-practice/${set.id}`}
            className="inline-flex items-center justify-center size-7 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
            title="Xem chi tiết"
          >
            <Eye className="size-3.5" />
          </Link>
          <Link
            href={`/admin/speaking-practice/${set.id}/edit`}
            className="inline-flex items-center justify-center size-7 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
            title="Chỉnh sửa đề thi"
          >
            <Pencil className="size-3.5" />
          </Link>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => onDelete(set)}
            className="size-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md cursor-pointer transition-colors"
            title="Xóa đề thi"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
