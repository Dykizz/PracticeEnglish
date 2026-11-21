"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface SpeakingPracticeQuickNotesCardProps {
  userSubjects: string;
  setUserSubjects: (val: string) => void;
  userObjects: string;
  setUserObjects: (val: string) => void;
  userPlaces: string;
  setUserPlaces: (val: string) => void;
}

export function SpeakingPracticeQuickNotesCard({
  userSubjects,
  setUserSubjects,
  userObjects,
  setUserObjects,
  userPlaces,
  setUserPlaces,
}: SpeakingPracticeQuickNotesCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const countFilled =
    (userSubjects.trim() ? 1 : 0) +
    (userObjects.trim() ? 1 : 0) +
    (userPlaces.trim() ? 1 : 0);

  return (
    <Card className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 space-y-3 sm:space-y-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-border/60 pb-2.5 sm:pb-3">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
            Sổ tay Brainstorm 45s
            {countFilled > 0 && (
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                {countFilled}/3
              </span>
            )}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Nhìn tranh &amp; ghi nhanh từ khóa cốt lõi
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="size-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          title={isExpanded ? "Thu gọn sổ tay" : "Mở rộng sổ tay"}
        >
          {isExpanded ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </button>
      </div>

      {isExpanded ? (
        <div className="space-y-3.5 text-sm animate-in fade-in-50 duration-200">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground text-sm sm:text-base block">
              1. Người (hành động, trang phục):
            </label>
            <Textarea
              placeholder="VD: woman talking, business suit, smiling..."
              value={userSubjects}
              onChange={(e) => setUserSubjects(e.target.value)}
              rows={2}
              className="rounded-xl text-base bg-muted/20 p-3 sm:p-3.5 resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-foreground text-sm sm:text-base block">
              2. Đồ vật nổi bật:
            </label>
            <Textarea
              placeholder="VD: whiteboard, laptop, colorful folders..."
              value={userObjects}
              onChange={(e) => setUserObjects(e.target.value)}
              rows={2}
              className="rounded-xl text-base bg-muted/20 p-3 sm:p-3.5 resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-foreground text-sm sm:text-base block">
              3. Bối cảnh &amp; vị trí:
            </label>
            <Textarea
              placeholder="VD: meeting room, modern office, glass wall..."
              value={userPlaces}
              onChange={(e) => setUserPlaces(e.target.value)}
              rows={2}
              className="rounded-xl text-base bg-muted/20 p-3 sm:p-3.5 resize-none leading-relaxed"
            />
          </div>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground flex items-center justify-between py-1">
          <span>{countFilled > 0 ? "Đã ghi chú ý tưởng" : "Chưa có ghi chú"}</span>
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="text-primary font-semibold text-sm hover:underline cursor-pointer"
          >
            Mở sổ tay
          </button>
        </div>
      )}
    </Card>
  );
}
