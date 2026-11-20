import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { creditService } from "@/services/credit-service";
import {
  AdjustUserCreditRequestDto,
  AdminCreditStatsQueryParams,
  AdminWalletQueryParams,
  CreditTransactionQueryParams,
  UpdateAiCreditSettingRequestDto,
} from "@/types/credit";
import { toast } from "sonner";

export function useAdminCreditSettings(enabled = true) {
  return useQuery({
    queryKey: ["admin", "credits", "settings"],
    queryFn: () => creditService.getAdminSettings(),
    enabled,
  });
}

export function useUpdateAdminCreditSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAiCreditSettingRequestDto) =>
      creditService.updateAdminSettings(payload),
    onSuccess: () => {
      toast.success("Cập nhật cấu hình AI Credit thành công.");
      queryClient.invalidateQueries({ queryKey: ["admin", "credits"] });
      queryClient.invalidateQueries({ queryKey: ["credits", "me"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể cập nhật cấu hình.");
    },
  });
}

export function useAdminWallets(params: AdminWalletQueryParams, enabled = true) {
  return useQuery({
    queryKey: ["admin", "credits", "wallets", params],
    queryFn: () => creditService.getAdminWallets(params),
    enabled,
  });
}

export function useAdjustUserCredit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdjustUserCreditRequestDto) =>
      creditService.adjustUserCredit(payload),
    onSuccess: () => {
      toast.success("Điều chỉnh AI Credit thành công.");
      queryClient.invalidateQueries({ queryKey: ["admin", "credits"] });
      queryClient.invalidateQueries({ queryKey: ["credits", "me"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể điều chỉnh AI Credit.");
    },
  });
}

export function useAdminCreditTransactions(
  params: CreditTransactionQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: ["admin", "credits", "transactions", params],
    queryFn: () => creditService.getAdminTransactions(params),
    enabled,
  });
}

export function useAdminCreditStats(
  params: AdminCreditStatsQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: ["admin", "credits", "stats", params],
    queryFn: () => creditService.getAdminStats(params),
    enabled,
  });
}
