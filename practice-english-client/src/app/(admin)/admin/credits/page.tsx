"use client";

import { useMemo, useState } from "react";
import {
  endOfDay,
  format,
  startOfDay,
  startOfMonth,
  subDays,
} from "date-fns";
import { vi } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Coins,
  Search,
  Settings2,
  Users,
  X,
} from "lucide-react";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { StatCard } from "@/components/admin/StatCard";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TablePaginationBar } from "@/components/ui/TablePaginationBar";
import { useDebounce } from "@/hooks/use-debounce";
import { usePermissions } from "@/hooks/use-permissions";
import { AppPermissions } from "@/types/auth";
import {
  AdminUserWalletDto,
  AiCreditSettingDto,
  CreditTransactionType,
} from "@/types/credit";
import {
  useAdminCreditSettings,
  useAdminCreditStats,
  useAdminCreditTransactions,
  useAdminWallets,
  useUpdateAdminCreditSettings,
} from "./hooks/useAdminCredits";
import { AdjustCreditModal } from "./components/AdjustCreditModal";
import { cn } from "@/lib/utils";

type TabKey = "wallets" | "transactions" | "settings";
type StatsPresetKey = "today" | "7d" | "30d" | "this_month" | "all" | "custom";

const STATS_PRESET_ITEMS: Record<StatsPresetKey, string> = {
  today: "Hôm nay",
  "7d": "7 ngày qua",
  "30d": "30 ngày qua",
  this_month: "Tháng này",
  all: "Toàn thời gian",
  custom: "Tùy chọn khoảng ngày",
};

const TYPE_LABEL: Record<CreditTransactionType, string> = {
  [CreditTransactionType.SignupBonus]: "Thưởng đăng ký",
  [CreditTransactionType.AdminAdjustment]: "Admin điều chỉnh",
  [CreditTransactionType.AiUsage]: "Sử dụng AI",
};

const TYPE_BADGE_CLASS: Record<CreditTransactionType, string> = {
  [CreditTransactionType.SignupBonus]:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  [CreditTransactionType.AdminAdjustment]:
    "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  [CreditTransactionType.AiUsage]:
    "border-border bg-muted/60 text-foreground",
};

const TX_FILTER_ITEMS: Record<string, string> = {
  ALL: "Tất cả loại giao dịch",
  [CreditTransactionType.AiUsage]: "Sử dụng AI",
  [CreditTransactionType.AdminAdjustment]: "Admin điều chỉnh",
  [CreditTransactionType.SignupBonus]: "Thưởng đăng ký",
};

function formatCredit(val: number) {
  return val.toLocaleString("vi-VN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  });
}

function WalletUserAvatar({
  fullName,
  email,
  avatarUrl,
}: {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
}) {
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={fullName || email}
        referrerPolicy="no-referrer"
        className="size-9 rounded-full object-cover border border-border/60 shrink-0"
      />
    );
  }
  const initial = (fullName || email || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="size-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
      {initial}
    </div>
  );
}

export default function AdminCreditsPage() {
  const { hasPermission } = usePermissions();
  const canAdjust = hasPermission(AppPermissions.AiCredits.Adjust);
  const canUpdateSettings = hasPermission(
    AppPermissions.AiCredits.UpdateSettings
  );

  const [activeTab, setActiveTab] = useState<TabKey>("wallets");
  const [statsPreset, setStatsPreset] = useState<StatsPresetKey>("30d");
  const [customRange, setCustomRange] = useState<DateRange | undefined>(() => ({
    from: subDays(new Date(), 29),
    to: new Date(),
  }));

  const statsQueryParams = useMemo(() => {
    const now = new Date();
    switch (statsPreset) {
      case "today":
        return {
          fromUtc: startOfDay(now).toISOString(),
          toUtc: endOfDay(now).toISOString(),
        };
      case "7d":
        return {
          fromUtc: startOfDay(subDays(now, 6)).toISOString(),
          toUtc: endOfDay(now).toISOString(),
        };
      case "30d":
        return {
          fromUtc: startOfDay(subDays(now, 29)).toISOString(),
          toUtc: endOfDay(now).toISOString(),
        };
      case "this_month":
        return {
          fromUtc: startOfMonth(now).toISOString(),
          toUtc: endOfDay(now).toISOString(),
        };
      case "custom":
        return {
          fromUtc: customRange?.from
            ? startOfDay(customRange.from).toISOString()
            : undefined,
          toUtc: customRange?.to
            ? endOfDay(customRange.to).toISOString()
            : customRange?.from
              ? endOfDay(customRange.from).toISOString()
              : undefined,
        };
      case "all":
      default:
        return {};
    }
  }, [statsPreset, customRange]);

  const [walletSearch, setWalletSearch] = useState("");
  const debouncedWalletSearch = useDebounce(walletSearch.trim(), 300);
  const [onlyLowBalance, setOnlyLowBalance] = useState(false);
  const [walletPage, setWalletPage] = useState(1);
  const [walletPageSize, setWalletPageSize] = useState(15);
  const [selectedWallet, setSelectedWallet] =
    useState<AdminUserWalletDto | null>(null);

  const [txSearch, setTxSearch] = useState("");
  const debouncedTxSearch = useDebounce(txSearch.trim(), 300);
  const [txType, setTxType] = useState<CreditTransactionType | "ALL">("ALL");
  const [txPage, setTxPage] = useState(1);
  const [txPageSize, setTxPageSize] = useState(15);

  const { data: settings, isLoading: isSettingsLoading } =
    useAdminCreditSettings(true);

  const { data: stats, isLoading: isStatsLoading } =
    useAdminCreditStats(statsQueryParams, true);

  const {
    data: wallets,
    isLoading: isWalletsLoading,
    isError: isWalletsError,
  } = useAdminWallets(
    {
      pageNumber: walletPage,
      pageSize: walletPageSize,
      search: debouncedWalletSearch || undefined,
      onlyLowBalance,
    },
    activeTab === "wallets"
  );

  const {
    data: transactions,
    isLoading: isTxLoading,
    isError: isTxError,
  } = useAdminCreditTransactions(
    {
      pageNumber: txPage,
      pageSize: txPageSize,
      search: debouncedTxSearch || undefined,
      type: txType === "ALL" ? undefined : txType,
    },
    activeTab === "transactions"
  );

  const minThreshold = settings?.minRequiredBalance ?? 1;
  const hasWalletFilter = Boolean(walletSearch.trim()) || onlyLowBalance;
  const hasTxFilter = Boolean(txSearch.trim()) || txType !== "ALL";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header đồng bộ với AdminUsers & AdminRoles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Coins className="size-7 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Quản lý AI Credit</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Theo dõi ví người dùng, điều chỉnh số dư và cấu hình tỷ giá quy đổi token theo thời gian thực.
          </p>
        </div>

        {/* Segmented Tabs */}
        <div className="flex items-center gap-1 rounded-xl border border-border/70 bg-card p-1 shadow-2xs overflow-x-auto [scrollbar-width:none] w-full sm:w-auto">
          {(
            [
              { key: "wallets", label: "Ví người dùng" },
              { key: "transactions", label: "Nhật ký giao dịch" },
              { key: "settings", label: "Cấu hình Rate" },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "default" : "ghost"}
              size="sm"
              className="rounded-lg h-8 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 flex-1 sm:flex-initial"
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Time Range Bar + Stat Cards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Thống kê theo khoảng thời gian
          </span>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Select<string>
              items={STATS_PRESET_ITEMS}
              value={statsPreset}
              onValueChange={(val) => {
                if (val) setStatsPreset(val as StatsPresetKey);
              }}
            >
              <SelectTrigger className="w-full sm:w-48 h-9 rounded-xl bg-card text-xs font-medium">
                <SelectValue placeholder="Chọn khoảng thời gian" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATS_PRESET_ITEMS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-xs">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {statsPreset === "custom" && (
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-xl bg-card text-xs font-medium gap-2 cursor-pointer"
                    >
                      <CalendarIcon className="size-3.5 text-muted-foreground" />
                      <span className="tabular-nums">
                        {customRange?.from
                          ? customRange.to
                            ? `${format(customRange.from, "dd/MM/yyyy")} - ${format(customRange.to, "dd/MM/yyyy")}`
                            : format(customRange.from, "dd/MM/yyyy")
                          : "Chọn từ ngày - đến ngày"}
                      </span>
                    </Button>
                  }
                />
                <PopoverContent align="end" className="w-auto p-0">
                  <Calendar
                    mode="range"
                    selected={customRange}
                    onSelect={setCustomRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <StatCard
            title="Credit đã tiêu thụ"
            value={stats ? formatCredit(stats.totalConsumed) : "—"}
            desc={`${stats?.aiUsageCount ?? 0} lượt gọi AI trong kỳ`}
            icon={ArrowDownRight}
            color="bg-rose-500/10 text-rose-600 dark:text-rose-400"
            isLoading={isStatsLoading}
          />

          <StatCard
            title="Credit đã cấp / tặng"
            value={stats ? formatCredit(stats.totalGranted) : "—"}
            desc={`Thu hồi: ${formatCredit(stats?.totalRevoked ?? 0)}`}
            icon={ArrowUpRight}
            color="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            isLoading={isStatsLoading}
          />

          <StatCard
            title="Tỷ giá (1K Tokens)"
            value={
              settings
                ? `${formatCredit(settings.inputTokenRate * 1000)} / ${formatCredit(settings.outputTokenRate * 1000)}`
                : "—"
            }
            desc="Input / Output trên 1.000 tokens"
            icon={Settings2}
            color="bg-amber-500/10 text-amber-600 dark:text-amber-400"
            isLoading={isSettingsLoading}
          />

          <StatCard
            title="Trạng thái & Hạn mức"
            value={
              settings?.isCreditSystemEnabled ? "Đang kích hoạt" : "Tạm tắt"
            }
            desc={
              settings
                ? `Tối thiểu ${formatCredit(settings.minRequiredBalance)} • Tặng ${formatCredit(settings.signupBonusCredits)}`
                : "Cấu hình hệ thống"
            }
            icon={Coins}
            color={
              settings?.isCreditSystemEnabled
                ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                : "bg-muted text-muted-foreground"
            }
            isLoading={isSettingsLoading}
          />
        </div>
      </div>

      {/* Tab 1: Wallets */}
      {activeTab === "wallets" && (
        <>
          <div className="bg-card border border-border/70 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                value={walletSearch}
                onChange={(e) => {
                  setWalletSearch(e.target.value);
                  setWalletPage(1);
                }}
                placeholder="Tìm theo email hoặc họ tên..."
                className="pl-9 pr-9 h-10 rounded-xl bg-background/60"
              />
              {walletSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setWalletSearch("");
                    setWalletPage(1);
                  }}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 size-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
                <Switch
                  checked={onlyLowBalance}
                  onCheckedChange={(checked) => {
                    setOnlyLowBalance(checked);
                    setWalletPage(1);
                  }}
                />
                <span>
                  Chỉ hiện ví sắp hết (&lt; {formatCredit(minThreshold)})
                </span>
              </label>

              {hasWalletFilter && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setWalletSearch("");
                    setOnlyLowBalance(false);
                    setWalletPage(1);
                  }}
                  className="h-10 px-3 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Đặt lại
                </Button>
              )}
            </div>
          </div>

          <div className="bg-card border border-border/70 rounded-2xl shadow-2xs overflow-hidden">
            {isWalletsLoading ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ) : isWalletsError || !wallets ? (
              <div className="p-12 text-center text-sm text-destructive">
                Không thể tải danh sách ví người dùng. Vui lòng thử lại sau.
              </div>
            ) : wallets.items.length === 0 ? (
              <AdminEmptyState
                icon={Users}
                title="Không tìm thấy ví nào"
                description="Thử thay đổi từ khóa tìm kiếm hoặc tắt bộ lọc ví sắp hết credit."
                className="border-0 rounded-none bg-transparent"
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="pl-5">Tài khoản</TableHead>
                        <TableHead className="text-right">Tổng số dư</TableHead>
                        <TableHead className="text-right">Đang giữ</TableHead>
                        <TableHead className="text-right">Khả dụng</TableHead>
                        <TableHead>Cập nhật gần nhất</TableHead>
                        {canAdjust && (
                          <TableHead className="text-right pr-5">
                            Thao tác
                          </TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {wallets.items.map((w) => {
                        const isLow = w.availableBalance < minThreshold;
                        return (
                          <TableRow
                            key={w.userId}
                            className="hover:bg-muted/30 transition-colors"
                          >
                            <TableCell className="pl-5 py-3.5">
                              <div className="flex items-center gap-3 min-w-0">
                                <WalletUserAvatar
                                  fullName={w.fullName}
                                  email={w.email}
                                  avatarUrl={w.avatarUrl}
                                />
                                <div className="min-w-0">
                                  <div className="font-semibold text-sm text-foreground truncate">
                                    {w.fullName || "(Chưa đặt tên)"}
                                  </div>
                                  <div className="text-xs text-muted-foreground truncate">
                                    {w.email}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-medium tabular-nums">
                              {formatCredit(w.balance)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground tabular-nums">
                              {formatCredit(w.reservedBalance)}
                            </TableCell>
                            <TableCell
                              className={cn(
                                "text-right font-semibold tabular-nums",
                                isLow
                                  ? "text-rose-600 dark:text-rose-400"
                                  : "text-foreground"
                              )}
                            >
                              {formatCredit(w.availableBalance)}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                              {format(
                                new Date(w.updatedAt),
                                "dd/MM/yyyy HH:mm",
                                { locale: vi }
                              )}
                            </TableCell>
                            {canAdjust && (
                              <TableCell className="text-right pr-5">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="rounded-xl h-8 cursor-pointer"
                                  onClick={() => setSelectedWallet(w)}
                                >
                                  Điều chỉnh
                                </Button>
                              </TableCell>
                            )}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="border-t border-border/60 px-4 py-2.5">
                  <TablePaginationBar
                    currentPage={wallets.pageNumber}
                    totalPages={Math.max(1, wallets.totalPages)}
                    pageSize={walletPageSize}
                    pageSizeOptions={[10, 15, 30, 50]}
                    onPageChange={setWalletPage}
                    onPageSizeChange={(size) => {
                      setWalletPageSize(size);
                      setWalletPage(1);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* Tab 2: Transactions */}
      {activeTab === "transactions" && (
        <>
          <div className="bg-card border border-border/70 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                value={txSearch}
                onChange={(e) => {
                  setTxSearch(e.target.value);
                  setTxPage(1);
                }}
                placeholder="Tìm theo email, tên hoặc mô tả..."
                className="pl-9 pr-9 h-10 rounded-xl bg-background/60"
              />
              {txSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setTxSearch("");
                    setTxPage(1);
                  }}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 size-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Select<string>
                items={TX_FILTER_ITEMS}
                value={txType}
                onValueChange={(val) => {
                  setTxType((val as CreditTransactionType | "ALL") ?? "ALL");
                  setTxPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-52 h-10 rounded-xl bg-background/60">
                  <SelectValue placeholder="Tất cả loại giao dịch" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TX_FILTER_ITEMS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasTxFilter && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setTxSearch("");
                    setTxType("ALL");
                    setTxPage(1);
                  }}
                  className="h-10 px-3 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Đặt lại
                </Button>
              )}
            </div>
          </div>

          <div className="bg-card border border-border/70 rounded-2xl shadow-2xs overflow-hidden">
            {isTxLoading ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ) : isTxError || !transactions ? (
              <div className="p-12 text-center text-sm text-destructive">
                Không thể tải nhật ký giao dịch. Vui lòng thử lại sau.
              </div>
            ) : transactions.items.length === 0 ? (
              <AdminEmptyState
                icon={Coins}
                title="Chưa có giao dịch nào"
                description="Không có lịch sử giao dịch AI Credit khớp với bộ lọc hiện tại."
                className="border-0 rounded-none bg-transparent"
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="pl-5 w-[155px]">
                          Thời gian
                        </TableHead>
                        <TableHead>Người dùng</TableHead>
                        <TableHead className="w-[145px]">Loại</TableHead>
                        <TableHead>Mô tả</TableHead>
                        <TableHead className="text-right">Biến động</TableHead>
                        <TableHead className="text-right pr-5">
                          Số dư sau
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.items.map((tx) => (
                        <TableRow
                          key={tx.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <TableCell className="pl-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                            {format(
                              new Date(tx.createdAt),
                              "dd/MM/yyyy HH:mm",
                              { locale: vi }
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-semibold text-sm text-foreground">
                              {tx.userFullName || "(Chưa đặt tên)"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {tx.userEmail}
                            </div>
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
                            <div className="font-medium text-sm">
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
                          <TableCell className="text-right pr-5 font-medium whitespace-nowrap tabular-nums">
                            {formatCredit(tx.balanceAfter)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="border-t border-border/60 px-4 py-2.5">
                  <TablePaginationBar
                    currentPage={transactions.pageNumber}
                    totalPages={Math.max(1, transactions.totalPages)}
                    pageSize={txPageSize}
                    pageSizeOptions={[10, 15, 30, 50]}
                    onPageChange={setTxPage}
                    onPageSizeChange={(size) => {
                      setTxPageSize(size);
                      setTxPage(1);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* Tab 3: Dynamic Rate Settings */}
      {activeTab === "settings" && (
        <div className="bg-card border border-border/70 rounded-2xl p-5 sm:p-6 shadow-2xs max-w-3xl">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-foreground">
              Cấu hình tỷ giá & hạn mức AI Credit
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Thay đổi có hiệu lực ngay lập tức trên toàn hệ thống mà không cần
              khởi động lại máy chủ.
            </p>
          </div>

          {isSettingsLoading || !settings ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-20 rounded-xl" />
                <Skeleton className="h-20 rounded-xl" />
                <Skeleton className="h-20 rounded-xl" />
                <Skeleton className="h-20 rounded-xl" />
              </div>
            </div>
          ) : (
            <CreditSettingsForm
              key={settings.updatedAt}
              initialSettings={settings}
              canUpdate={canUpdateSettings}
            />
          )}
        </div>
      )}

      <AdjustCreditModal
        wallet={selectedWallet}
        onClose={() => setSelectedWallet(null)}
      />
    </div>
  );
}

function CreditSettingsForm({
  initialSettings,
  canUpdate,
}: {
  initialSettings: AiCreditSettingDto;
  canUpdate: boolean;
}) {
  const [isEnabled, setIsEnabled] = useState(
    initialSettings.isCreditSystemEnabled
  );
  const [inputPer1k, setInputPer1k] = useState(
    String(initialSettings.inputTokenRate * 1000)
  );
  const [outputPer1k, setOutputPer1k] = useState(
    String(initialSettings.outputTokenRate * 1000)
  );
  const [minRequired, setMinRequired] = useState(
    String(initialSettings.minRequiredBalance)
  );
  const [signupBonus, setSignupBonus] = useState(
    String(initialSettings.signupBonusCredits)
  );

  const { mutateAsync, isPending } = useUpdateAdminCreditSettings();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateAsync({
      isCreditSystemEnabled: isEnabled,
      inputTokenRate: Number(inputPer1k) / 1000,
      outputTokenRate: Number(outputPer1k) / 1000,
      minRequiredBalance: Number(minRequired),
      signupBonusCredits: Number(signupBonus),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/60 p-4">
        <div>
          <div className="text-sm font-semibold">
            Kích hoạt kiểm tra & trừ AI Credit
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Tắt công tắc này nếu muốn tạm miễn phí AI cho toàn bộ người dùng.
          </div>
        </div>
        <Switch
          checked={isEnabled}
          onCheckedChange={setIsEnabled}
          disabled={!canUpdate}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="rate-input" className="text-sm font-medium">
            Input Rate (Credit / 1.000 tokens)
          </label>
          <Input
            id="rate-input"
            type="number"
            step="0.0001"
            min="0"
            required
            disabled={!canUpdate}
            className="h-10 rounded-xl bg-background/60 tabular-nums"
            value={inputPer1k}
            onChange={(e) => setInputPer1k(e.target.value)}
          />
          <p className="text-xs text-muted-foreground tabular-nums">
            Quy đổi: {(Number(inputPer1k || 0) / 1000).toFixed(6)} credit/token
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="rate-output" className="text-sm font-medium">
            Output Rate (Credit / 1.000 tokens)
          </label>
          <Input
            id="rate-output"
            type="number"
            step="0.0001"
            min="0"
            required
            disabled={!canUpdate}
            className="h-10 rounded-xl bg-background/60 tabular-nums"
            value={outputPer1k}
            onChange={(e) => setOutputPer1k(e.target.value)}
          />
          <p className="text-xs text-muted-foreground tabular-nums">
            Quy đổi: {(Number(outputPer1k || 0) / 1000).toFixed(6)} credit/token
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="min-required" className="text-sm font-medium">
            Ngưỡng tối thiểu gọi AI (Credit)
          </label>
          <Input
            id="min-required"
            type="number"
            step="0.01"
            min="0"
            required
            disabled={!canUpdate}
            className="h-10 rounded-xl bg-background/60 tabular-nums"
            value={minRequired}
            onChange={(e) => setMinRequired(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Số dư khả dụng tối thiểu và mức tạm giữ khi request đang chạy.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="signup-bonus" className="text-sm font-medium">
            Credit tặng tài khoản mới
          </label>
          <Input
            id="signup-bonus"
            type="number"
            step="1"
            min="0"
            required
            disabled={!canUpdate}
            className="h-10 rounded-xl bg-background/60 tabular-nums"
            value={signupBonus}
            onChange={(e) => setSignupBonus(e.target.value)}
          />
        </div>
      </div>

      {canUpdate && (
        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            disabled={isPending}
            className="rounded-xl h-10 px-5 font-semibold cursor-pointer"
          >
            {isPending ? "Đang lưu cấu hình..." : "Lưu cấu hình"}
          </Button>
        </div>
      )}
    </form>
  );
}
