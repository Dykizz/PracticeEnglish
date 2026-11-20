"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminUserWalletDto } from "@/types/credit";
import { useAdjustUserCredit } from "../hooks/useAdminCredits";

interface AdjustCreditModalProps {
  wallet: AdminUserWalletDto | null;
  onClose: () => void;
}

export function AdjustCreditModal({ wallet, onClose }: AdjustCreditModalProps) {
  const [mode, setMode] = useState<"add" | "deduct">("add");
  const [amountInput, setAmountInput] = useState("");
  const [description, setDescription] = useState("");
  const { mutateAsync, isPending } = useAdjustUserCredit();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet) return;

    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    if (!description.trim()) return;

    const finalAmount = mode === "add" ? parsed : -parsed;
    await mutateAsync({
      userId: wallet.userId,
      amount: finalAmount,
      description: description.trim(),
    });

    setAmountInput("");
    setDescription("");
    onClose();
  };

  return (
    <Dialog open={Boolean(wallet)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Điều chỉnh AI Credit</DialogTitle>
        </DialogHeader>

        {wallet && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
              <div className="font-semibold">{wallet.fullName || wallet.email}</div>
              <div className="text-xs text-muted-foreground">{wallet.email}</div>
              <div className="text-xs text-muted-foreground pt-1">
                Số dư khả dụng hiện tại:{" "}
                <span className="font-semibold text-foreground">
                  {wallet.availableBalance.toLocaleString("vi-VN", {
                    maximumFractionDigits: 4,
                  })}{" "}
                  credits
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={mode === "add" ? "default" : "outline"}
                onClick={() => setMode("add")}
              >
                Cộng Credit (+)
              </Button>
              <Button
                type="button"
                variant={mode === "deduct" ? "destructive" : "outline"}
                onClick={() => setMode("deduct")}
              >
                Trừ Credit (-)
              </Button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adjust-amount" className="text-sm font-medium">
                Số lượng Credit
              </label>
              <Input
                id="adjust-amount"
                type="number"
                step="0.0001"
                min="0.0001"
                required
                placeholder="Ví dụ: 50"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adjust-reason" className="text-sm font-medium">
                Lý do điều chỉnh
              </label>
              <Input
                id="adjust-reason"
                required
                placeholder="Ví dụ: Nạp thêm credit tháng 11"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Hủy
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Đang lưu..." : "Xác nhận"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
