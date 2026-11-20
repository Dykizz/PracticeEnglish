import { QueryClient, useQuery } from "@tanstack/react-query";
import { creditService } from "@/services/credit-service";
import { CreditTransactionQueryParams } from "@/types/credit";
import { useAuthStore } from "@/store/use-auth-store";

export const MY_CREDIT_WALLET_QUERY_KEY = ["credits", "me"] as const;

export function useMyCreditWallet() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: MY_CREDIT_WALLET_QUERY_KEY,
    queryFn: () => creditService.getMyWallet(),
    enabled: !isAuthLoading && isAuthenticated,
    staleTime: 1000 * 30,
  });
}

export function useMyCreditTransactions(params?: CreditTransactionQueryParams) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  return useQuery({
    queryKey: ["credits", "me", "transactions", params],
    queryFn: () => creditService.getMyTransactions(params),
    enabled: !isAuthLoading && isAuthenticated,
    staleTime: 1000 * 20,
  });
}

export function invalidateMyCreditWallet(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: ["credits", "me"] });
}
