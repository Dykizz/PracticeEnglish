"use client";

import { useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Coins, Clock, ShieldCheck, AlertTriangle } from "lucide-react";
import {
  useMyCreditTransactions,
  useMyCreditWallet,
} from "@/hooks/useCredits";
import { useAuthStore } from "@/store/use-auth-store";
import { CreditTransactionType } from "@/types/credit";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaginationControl } from "@/components/common/PaginationControl";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<CreditTransactionType, string> = {
  [CreditTransactionType.SignupBonus]: "Thưởng đăng ký",
  [CreditTransactionType.AdminAdjustment]: "Admin điều chỉnh",
  [CreditTransactionType.AiUsage]: "Sử dụng AI",
};

const TYPE_BADGE_CLASS: Record<CreditTransactionType, string> = {
  [CreditTransactionType.SignupBonus]:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  [CreditTransactionType.AdminAdjustment]:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  [CreditTransactionType.AiUsage]:
    "border-border bg-muted/60 text-foreground",
};

const FILTER_OPTIONS: ReadonlyArray<{
  value: CreditTransactionType | "ALL";
  label: string;
}> = [
  { value: "ALL", label: "Tất cả" },
  { value: CreditTransactionType.AiUsage, label: "Sử dụng AI" },
  { value: CreditTransactionType.AdminAdjustment, label: "Admin điều chỉnh" },
  { value: CreditTransactionType.SignupBonus, label: "Thưởng đăng ký" },
];

function formatCredit(val: number) {
  return val.toLocaleString("vi-VN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  });
}

export default function MyCreditsPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authLoading = useAuthStore((s) => s.isLoading);

  const [pageNumber, setPageNumber] = useState(1);
  const [typeFilter, setTypeFilter] = useState<CreditTransactionType | "ALL">(
    "ALL"
  );

  const {
    data: wallet,
    isLoading: isWalletLoading,
    isError: isWalletError,
    refetch: refetchWallet,
  } = useMyCreditWallet();

  const {
    data: transactions,
    isLoading: isTxLoading,
    isError: isTxError,
    refetch: refetchTx,
  } = useMyCreditTransactions({
    pageNumber,
    pageSize: 15,
    type: typeFilter === "ALL" ? undefined : typeFilter,
  });

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-3">
        <h1 className="text-xl font-bold">Bạn chưa đăng nhập</h1>
        <p className="text-sm text-muted-foreground">
          Vui lòng đăng nhập bằng Google ở thanh tiêu đề để xem ví AI Credit và
          lịch sử sử dụng.
        </p>
      </div>
    );
  }

  const isLowBalance =
    wallet &&
    !wallet.isBypassed &&
    wallet.isCreditSystemEnabled &&
    wallet.availableBalance < wallet.minRequiredBalance;

  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-6 space-y-6 pb-12">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ví AI Credit
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Theo dõi số dư khả dụng và lịch sử quy đổi token khi sử dụng các tính
            năng AI.
          </p>
        </div>
        {wallet && !wallet.isCreditSystemEnabled && (
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Hệ thống đang tạm miễn phí AI Credit
          </p>
        )}
      </div>

      {/* Hero Wallet Card */}
      <Card className="rounded-3xl border-border/70 bg-card shadow-xs overflow-hidden">
        <CardContent className="p-6 sm:p-7">
          {isWalletLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 space-y-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
              <div className="md:col-span-6 grid grid-cols-2 gap-3">
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
              </div>
            </div>
          ) : isWalletError || !wallet ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
              <p className="text-sm text-destructive">
                Không thể tải thông tin ví AI Credit.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchWallet()}
                className="rounded-xl cursor-pointer"
              >
                Thử lại
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Primary Balance */}
              <div className="md:col-span-6 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Coins className="size-4 text-amber-500" />
                  <span>Số dư khả dụng</span>
                </div>

                {wallet.isBypassed ? (
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary">
                      Unlimited
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <ShieldCheck className="size-3.5 text-primary" />
                      Miễn trừ credit
                    </span>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span
                      className={cn(
                        "text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums",
                        isLowBalance ? "text-rose-600 dark:text-rose-400" : "text-foreground"
                      )}
                    >
                      {formatCredit(wallet.availableBalance)}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      credits
                    </span>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  Cập nhật lần cuối:{" "}
                  {format(new Date(wallet.updatedAt), "dd/MM/yyyy HH:mm", {
                    locale: vi,
                  })}
                </p>
              </div>

              {/* Secondary Metrics */}
              <div className="md:col-span-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border/60 bg-muted/35 p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    <span>Đang tạm giữ</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold tabular-nums">
                    {formatCredit(wallet.reservedBalance)}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Cho các lượt AI đang xử lý
                  </p>
                </div>

                <div className="rounded-2xl border border-border/60 bg-muted/35 p-4 space-y-1">
                  <div className="text-xs text-muted-foreground">
                    Ngưỡng gọi AI tối thiểu
                  </div>
                  <div className="text-lg sm:text-xl font-bold tabular-nums">
                    {formatCredit(wallet.minRequiredBalance)}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Tổng số dư ví: {formatCredit(wallet.balance)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {isLowBalance && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <span>
                Số dư khả dụng đang thấp hơn ngưỡng tối thiểu (
                {formatCredit(wallet.minRequiredBalance)} credit). Vui lòng liên
                hệ quản trị viên nếu bạn cần nạp thêm credit để tiếp tục chấm
                bài AI.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transactions Ledger */}
      <Card className="rounded-3xl border-border/70 bg-card shadow-xs">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4">
          <div>
            <CardTitle className="text-base font-semibold">
              Lịch sử biến động số dư
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Ghi nhận các lần trừ credit theo token và điều chỉnh từ hệ thống.
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] pb-0.5 sm:flex-wrap">
            {FILTER_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                size="sm"
                variant={typeFilter === opt.value ? "default" : "outline"}
                className="rounded-full h-8 text-xs cursor-pointer whitespace-nowrap shrink-0"
                onClick={() => {
                  setTypeFilter(opt.value);
                  setPageNumber(1);
                }}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {isTxLoading ? (
            <div className="space-y-2.5 py-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : isTxError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">
                Không thể tải lịch sử giao dịch.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => refetchTx()}
                className="rounded-xl cursor-pointer"
              >
                Thử lại
              </Button>
            </div>
          ) : !transactions || transactions.items.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Chưa có giao dịch AI Credit nào phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="rounded-2xl border border-border/60 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="w-[155px]">Thời gian</TableHead>
                    <TableHead className="w-[150px]">Loại</TableHead>
                    <TableHead>Mô tả</TableHead>
                    <TableHead className="text-right">Biến động</TableHead>
                    <TableHead className="text-right">Số dư sau</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.items.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                        {format(new Date(tx.createdAt), "dd/MM/yyyy HH:mm", {
                          locale: vi,
                        })}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={TYPE_BADGE_CLASS[tx.type]}
                        >
                          {TYPE_LABEL[tx.type]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {tx.description}
                        </div>
                        {tx.createdByName && (
                          <div className="text-xs text-muted-foreground">
                            Thực hiện bởi: {tx.createdByName}
                          </div>
                        )}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-semibold whitespace-nowrap tabular-nums",
                          tx.amount >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        )}
                      >
                        {tx.amount >= 0 ? "+" : ""}
                        {formatCredit(tx.amount)}
                      </TableCell>
                      <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                        {formatCredit(tx.balanceAfter)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {transactions && transactions.totalPages > 1 && (
            <div className="mt-4">
              <PaginationControl
                pageNumber={transactions.pageNumber}
                totalPages={transactions.totalPages}
                totalItems={transactions.totalItems}
                itemName="giao dịch"
                onPageChange={setPageNumber}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
