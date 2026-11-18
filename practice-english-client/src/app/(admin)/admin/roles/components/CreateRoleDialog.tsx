"use client";

import { useState } from "react";
import { AdminRoleListItemDto, CreateRoleDto } from "@/types/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CreateRoleDialog({
  open,
  onOpenChange,
  roles,
  actorEffectiveLevel,
  isCreating,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: AdminRoleListItemDto[];
  actorEffectiveLevel: number;
  isCreating: boolean;
  onCreate: (payload: CreateRoleDto) => Promise<void>;
}) {
  const maxAllowedLevel = Math.max(1, actorEffectiveLevel - 1);
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [hierarchyLevel, setHierarchyLevel] = useState(
    String(Math.min(30, maxAllowedLevel))
  );
  const [cloneFromRoleId, setCloneFromRoleId] = useState<string>("none");

  const cloneRoleItems: Record<string, string> = {
    none: "Trống (tự chọn sau)",
    ...Object.fromEntries(roles.map((r) => [r.id, r.displayName])),
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreate({
      name: name.trim(),
      displayName: displayName.trim(),
      description: description.trim() || undefined,
      hierarchyLevel: Math.min(
        maxAllowedLevel,
        Math.max(1, Number(hierarchyLevel) || 10)
      ),
      permissionCodes: [],
      cloneFromRoleId: cloneFromRoleId !== "none" ? cloneFromRoleId : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tạo vai trò tùy chỉnh</DialogTitle>
          <DialogDescription>
            Vai trò mới phải có cấp bậc thấp hơn cấp bậc của bạn (tối đa {maxAllowedLevel}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Mã vai trò (Code)</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: ToeicReviewer"
              required
              maxLength={64}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Tên hiển thị</label>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ví dụ: Cộng tác viên TOEIC"
              required
              maxLength={100}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Cấp bậc (1 - {maxAllowedLevel})
              </label>
              <Input
                type="number"
                min={1}
                max={maxAllowedLevel}
                value={hierarchyLevel}
                onChange={(e) => setHierarchyLevel(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Nhân bản quyền từ</label>
              <Select
                items={cloneRoleItems}
                value={cloneFromRoleId}
                onValueChange={(val) => setCloneFromRoleId(val ?? "none")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Không nhân bản" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Trống (tự chọn sau)</SelectItem>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Mô tả</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={500}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isCreating || !name.trim() || !displayName.trim()}
            >
              {isCreating ? "Đang tạo..." : "Tạo vai trò"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
