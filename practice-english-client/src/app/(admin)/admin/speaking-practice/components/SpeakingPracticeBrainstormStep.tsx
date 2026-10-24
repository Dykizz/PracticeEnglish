"use client";

import { useState } from "react";
import { Sparkles, User, Plus, Trash2, Package, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpeakingBrainstormGuide } from "@/types/speaking-practice";

export interface SpeakingPracticeBrainstormStepProps {
  data: SpeakingBrainstormGuide;
  onChange: (data: SpeakingBrainstormGuide) => void;
}

export function SpeakingPracticeBrainstormStep({
  data,
  onChange,
}: SpeakingPracticeBrainstormStepProps) {
  const { subjects, objects, places } = data;
  const [newObjectInput, setNewObjectInput] = useState("");
  const [newPlaceInput, setNewPlaceInput] = useState("");

  const handleAddSubject = () => {
    const nextIdx = subjects.length + 1;
    onChange({
      ...data,
      subjects: [
        ...subjects,
        { id: `s_${Date.now()}`, label: `#${nextIdx}: `, desc: "" },
      ],
    });
  };

  const handleUpdateSubject = (
    index: number,
    field: "label" | "desc",
    val: string
  ) => {
    onChange({
      ...data,
      subjects: subjects.map((sub, i) =>
        i === index ? { ...sub, [field]: val } : sub
      ),
    });
  };

  const handleDeleteSubject = (index: number) => {
    onChange({
      ...data,
      subjects: subjects.filter((_, i) => i !== index),
    });
  };

  const handleAddObject = () => {
    if (!newObjectInput.trim()) return;
    onChange({
      ...data,
      objects: [...objects, newObjectInput.trim()],
    });
    setNewObjectInput("");
  };

  const handleDeleteObject = (index: number) => {
    onChange({
      ...data,
      objects: objects.filter((_, i) => i !== index),
    });
  };

  const handleAddPlace = () => {
    if (!newPlaceInput.trim()) return;
    onChange({
      ...data,
      places: [...places, newPlaceInput.trim()],
    });
    setNewPlaceInput("");
  };

  const handleDeletePlace = (index: number) => {
    onChange({
      ...data,
      places: places.filter((_, i) => i !== index),
    });
  };

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base sm:text-lg font-bold flex items-center gap-2 text-foreground">
              <Sparkles className="size-5 text-primary" />
              Từ khóa Brainstorm trong 45 giây chuẩn bị
            </CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Giúp thí sinh định hình nhanh đối tượng người, đồ vật và bối cảnh
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-2">
              <User className="size-4 text-primary" /> 1. Đối tượng người
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddSubject}
              className="rounded-xl text-sm md:text-base font-semibold gap-1.5 cursor-pointer h-10 px-4"
            >
              <Plus className="size-4" /> Thêm người
            </Button>
          </div>

          <div className="space-y-2.5">
            {subjects.map((sub, idx) => (
              <div
                key={sub.id || idx}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/30 border border-border/60"
              >
                <Input
                  value={sub.label}
                  onChange={(e) => handleUpdateSubject(idx, "label", e.target.value)}
                  placeholder="VD: #1: man"
                  className="w-44 px-3.5 shrink-0 rounded-xl text-base md:text-base font-semibold h-11"
                />
                <Input
                  value={sub.desc}
                  onChange={(e) => handleUpdateSubject(idx, "desc", e.target.value)}
                  placeholder="VD: T-shirt, jeans - sitting on the steps"
                  className="flex-1 px-3.5 rounded-xl text-base md:text-base h-11"
                />
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => handleDeleteSubject(idx)}
                  className="size-9 p-0 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-border/50">
          <span className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-2">
            <Package className="size-4 text-primary" /> 2. Đồ vật trọng tâm
          </span>

          <div className="flex flex-wrap gap-2.5 items-center">
            {objects.map((obj, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="h-10 text-sm sm:text-base font-medium px-3.5 rounded-xl flex items-center gap-2 border border-border/60 shadow-2xs"
              >
                <span>{obj}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteObject(i)}
                  className="hover:text-destructive text-muted-foreground hover:bg-muted/80 p-0.5 rounded-md cursor-pointer text-xs transition-colors"
                >
                  ✕
                </button>
              </Badge>
            ))}

            <div className="flex items-center gap-2">
              <Input
                value={newObjectInput}
                onChange={(e) => setNewObjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddObject();
                  }
                }}
                placeholder="+ Thêm đồ vật (Enter)..."
                className="w-64 h-10 px-3.5 rounded-xl text-sm sm:text-base bg-background/50"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddObject}
                className="h-10 px-4 rounded-xl cursor-pointer text-sm font-semibold shadow-xs"
              >
                Thêm
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-border/50">
          <span className="text-sm sm:text-base font-semibold text-foreground/90 flex items-center gap-2">
            <MapPin className="size-4 text-primary" /> 3. Bối cảnh & vị trí
          </span>

          <div className="flex flex-wrap gap-2.5 items-center">
            {places.map((place, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="h-10 text-sm sm:text-base font-medium px-3.5 rounded-xl flex items-center gap-2 border border-border/60 shadow-2xs"
              >
                <span>{place}</span>
                <button
                  type="button"
                  onClick={() => handleDeletePlace(i)}
                  className="hover:text-destructive text-muted-foreground hover:bg-muted/80 p-0.5 rounded-md cursor-pointer text-xs transition-colors"
                >
                  ✕
                </button>
              </Badge>
            ))}

            <div className="flex items-center gap-2">
              <Input
                value={newPlaceInput}
                onChange={(e) => setNewPlaceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddPlace();
                  }
                }}
                placeholder="+ Thêm địa điểm (Enter)..."
                className="w-64 h-10 px-3.5 rounded-xl text-sm sm:text-base bg-background/50"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddPlace}
                className="h-10 px-4 rounded-xl cursor-pointer text-sm font-semibold shadow-xs"
              >
                Thêm
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
