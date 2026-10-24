"use client";

import { useState } from "react";
import { Sparkles, User, Package, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SpeakingBrainstormGuide } from "@/types/speaking-practice";

interface SpeakingBrainstormCardProps {
  guide: SpeakingBrainstormGuide;
}

export function SpeakingBrainstormCard({ guide }: SpeakingBrainstormCardProps) {
  const [showBrainstormDetails, setShowBrainstormDetails] = useState(true);

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-4 sm:p-5 bg-card space-y-3">
      <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <h3 className="font-bold text-sm sm:text-base text-foreground">
            1. Ý tưởng chuẩn bị 45 giây
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowBrainstormDetails(!showBrainstormDetails)}
          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          {showBrainstormDetails ? "Thu gọn" : "Xem chi tiết"}
        </button>
      </div>

      {showBrainstormDetails ? (
        <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed animate-in fade-in duration-150">
          {guide.subjects && guide.subjects.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3 p-2.5 rounded-xl bg-muted/30 border border-border/50">
              <span className="font-bold uppercase tracking-wider text-primary w-24 shrink-0 flex items-center gap-1 text-xs">
                <User className="size-3.5" />
                Đối tượng
              </span>
              <div className="space-y-1 text-foreground">
                {guide.subjects.map((sub) => (
                  <div key={sub.id}>
                    <span className="font-semibold text-primary mr-1.5">
                      {sub.label}:
                    </span>
                    <span>{sub.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {guide.objects && guide.objects.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3 p-2.5 rounded-xl bg-muted/30 border border-border/50">
              <span className="font-bold uppercase tracking-wider text-primary w-24 shrink-0 flex items-center gap-1 text-xs">
                <Package className="size-3.5" />
                Đồ vật
              </span>
              <div className="flex flex-wrap gap-1.5">
                {guide.objects.map((obj, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-background border border-border/80 font-medium text-foreground text-xs"
                  >
                    {obj}
                  </span>
                ))}
              </div>
            </div>
          )}

          {guide.places && guide.places.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3 p-2.5 rounded-xl bg-muted/30 border border-border/50">
              <span className="font-bold uppercase tracking-wider text-primary w-24 shrink-0 flex items-center gap-1 text-xs">
                <MapPin className="size-3.5" />
                Bối cảnh
              </span>
              <div className="flex flex-wrap gap-1.5">
                {guide.places.map((pl, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-background border border-border/80 font-medium text-foreground text-xs"
                  >
                    {pl}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-0.5">
          <span className="font-medium text-foreground">
            {guide.subjects?.length || 0} đối tượng người
          </span>
          <span>•</span>
          <span className="font-medium text-foreground">
            {guide.objects?.length || 0} đồ vật
          </span>
          <span>•</span>
          <span className="font-medium text-foreground">
            {guide.places?.length || 0} địa điểm
          </span>
        </div>
      )}
    </Card>
  );
}
