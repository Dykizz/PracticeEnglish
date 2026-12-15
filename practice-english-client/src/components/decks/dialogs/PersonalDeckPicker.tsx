"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, FolderPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GoogleLoginButton } from "@/components/common/GoogleLoginButton";
import { useAuth } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/use-auth-store";
import { deckService } from "@/services/deck-service";
import { deckKeys } from "@/app/(main)/decks/hooks/useDecksDashboard";

export const LAST_USED_PERSONAL_DECK_KEY = "last_used_personal_deck_id";

export interface PersonalDeckSelectionState {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  isDecksLoading: boolean;
  personalDecks: Array<{ id: string; title: string; counts?: { total?: number } }>;
  activeDeckId: string;
  isCreateMode: boolean;
  newDeckTitle: string;
  canSubmitDeck: boolean;
  setSelectedDeckId: (id: string) => void;
  setIsCreatingNew: (creating: boolean) => void;
  setNewDeckTitle: (title: string) => void;
  resolveTargetDeckId: (newDeckDescription: string) => Promise<{
    targetDeckId: string;
    createdDeckId: string | null;
  }>;
}

export function rememberLastUsedPersonalDeck(deckId: string) {
  if (typeof window !== "undefined" && deckId) {
    localStorage.setItem(LAST_USED_PERSONAL_DECK_KEY, deckId);
  }
}

export function usePersonalDeckSelection(
  enabled: boolean,
  defaultNewDeckTitle: string
): PersonalDeckSelectionState {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthLoading = useAuthStore((state) => state.isLoading);

  const [selectedDeckId, setSelectedDeckId] = useState<string>("");
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [newDeckTitle, setNewDeckTitle] = useState<string>(defaultNewDeckTitle);

  const { data: decksRes, isLoading: isDecksLoading } = useQuery({
    queryKey: deckKeys.list({ isSystem: false, pageSize: 100 }),
    queryFn: () => deckService.getDecks({ isSystem: false, pageSize: 100 }),
    enabled: Boolean(enabled && isAuthenticated && !isAuthLoading),
    staleTime: 60 * 1000,
  });

  const personalDecks = useMemo(
    () => decksRes?.items.filter((d) => !d.isSystem) ?? [],
    [decksRes]
  );

  const defaultDeckId = useMemo(() => {
    if (personalDecks.length === 0) return "";
    const saved =
      typeof window !== "undefined"
        ? localStorage.getItem(LAST_USED_PERSONAL_DECK_KEY)
        : null;
    if (saved && personalDecks.some((d) => d.id === saved)) return saved;
    return personalDecks[0]?.id ?? "";
  }, [personalDecks]);

  const activeDeckId =
    selectedDeckId && personalDecks.some((d) => d.id === selectedDeckId)
      ? selectedDeckId
      : defaultDeckId;
  const isCreateMode =
    !isDecksLoading && (isCreatingNew || personalDecks.length === 0);

  const canSubmitDeck =
    isAuthenticated &&
    !isDecksLoading &&
    (isCreateMode ? newDeckTitle.trim().length >= 2 : Boolean(activeDeckId));

  const resolveTargetDeckId = async (newDeckDescription: string) => {
    if (isCreateMode) {
      if (newDeckTitle.trim().length < 2) {
        throw new Error("Tên bộ thẻ mới phải có ít nhất 2 ký tự.");
      }
      const newDeck = await deckService.createDeck({
        title: newDeckTitle.trim(),
        description: newDeckDescription,
        isSystem: false,
      });
      return { targetDeckId: newDeck.id, createdDeckId: newDeck.id };
    }

    if (!activeDeckId) {
      throw new Error("Vui lòng chọn hoặc tạo một bộ thẻ cá nhân.");
    }
    return { targetDeckId: activeDeckId, createdDeckId: null };
  };

  return {
    isAuthenticated,
    isAuthLoading,
    isDecksLoading,
    personalDecks,
    activeDeckId,
    isCreateMode,
    newDeckTitle,
    canSubmitDeck,
    setSelectedDeckId,
    setIsCreatingNew,
    setNewDeckTitle,
    resolveTargetDeckId,
  };
}

interface PersonalDeckPickerProps {
  selection: PersonalDeckSelectionState;
  disabled?: boolean;
  newDeckPlaceholder?: string;
  emptyPrompt?: string;
}

export function PersonalDeckPicker({
  selection,
  disabled = false,
  newDeckPlaceholder = "Ví dụ: Từ vựng TOEIC, Bài đọc hàng ngày...",
  emptyPrompt,
}: PersonalDeckPickerProps) {
  const { handleGoogleSuccess, handleGoogleError, loading: isSigningIn } =
    useAuth();
  const {
    isAuthenticated,
    isAuthLoading,
    isDecksLoading,
    personalDecks,
    activeDeckId,
    isCreateMode,
    newDeckTitle,
    setSelectedDeckId,
    setIsCreatingNew,
    setNewDeckTitle,
  } = selection;

  const selectedDeck = useMemo(
    () => personalDecks.find((d) => d.id === activeDeckId),
    [personalDecks, activeDeckId]
  );

  if (!isAuthenticated && !isAuthLoading) {
    return (
      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col items-center text-center gap-2.5 text-xs text-amber-800 dark:text-amber-200">
        <span>
          Đăng nhập Google để lưu từ vựng vào bộ thẻ cá nhân (giữ nguyên dữ liệu bạn đang nhập):
        </span>
        {isSigningIn ? (
          <div className="h-9 flex items-center gap-2 text-xs font-medium">
            <Loader2 className="size-3.5 animate-spin" />
            <span>Đang xác thực tài khoản Google...</span>
          </div>
        ) : (
          <GoogleLoginButton
            onSuccess={(res) => void handleGoogleSuccess(res, false)}
            onError={handleGoogleError}
            useOneTap={false}
            shape="pill"
            size="medium"
          />
        )}
      </div>
    );
  }

  if (isDecksLoading) {
    return (
      <div className="flex items-center gap-2 py-2 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" />
        <span>Đang tải danh sách bộ thẻ cá nhân...</span>
      </div>
    );
  }

  if (!isCreateMode) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-foreground">
            Lưu vào bộ thẻ cá nhân <span className="text-rose-500">*</span>
          </label>
          <button
            type="button"
            onClick={() => setIsCreatingNew(true)}
            className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer font-medium"
          >
            <FolderPlus className="size-3" />
            Tạo bộ thẻ mới
          </button>
        </div>
        <Select
          value={activeDeckId}
          onValueChange={(val) => val && setSelectedDeckId(val)}
          disabled={disabled}
        >
          <SelectTrigger className="w-full rounded-xl text-xs h-9">
            <SelectValue placeholder="Chọn bộ thẻ...">
              {() =>
                selectedDeck
                  ? `${selectedDeck.title} (${selectedDeck.counts?.total ?? 0} từ)`
                  : "Chọn bộ thẻ..."
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {personalDecks.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.title} ({d.counts?.total ?? 0} từ)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {personalDecks.length === 0 && emptyPrompt && (
        <p className="text-[11px] text-muted-foreground">{emptyPrompt}</p>
      )}
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-foreground">
          Tên bộ thẻ mới <span className="text-rose-500">*</span>
        </label>
        {personalDecks.length > 0 && (
          <button
            type="button"
            onClick={() => setIsCreatingNew(false)}
            className="text-[11px] text-primary hover:underline cursor-pointer font-medium"
          >
            Chọn bộ thẻ có sẵn
          </button>
        )}
      </div>
      <Input
        value={newDeckTitle}
        onChange={(e) => setNewDeckTitle(e.target.value)}
        maxLength={200}
        placeholder={newDeckPlaceholder}
        className="rounded-xl text-xs h-9"
        disabled={disabled}
      />
    </div>
  );
}
