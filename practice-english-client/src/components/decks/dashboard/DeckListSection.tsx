"use client";

import { useState, useMemo } from "react";
import { Plus, FolderPlus, Search, Layers, FileJson, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeckSummaryDto } from "@/types/deck";
import { DeckCard } from "./DeckCard";
import { TablePaginationBar } from "@/components/ui/TablePaginationBar";

interface DeckListSectionProps {
  decks: DeckSummaryDto[];
  isLoading?: boolean;
  canCreate?: boolean;
  onOpenCreateVocab: () => void;
  onOpenCreateDeck: () => void;
  onOpenImportJson?: () => void;
}

export function DeckListSection({
  decks,
  isLoading = false,
  canCreate = true,
  onOpenCreateVocab,
  onOpenCreateDeck,
  onOpenImportJson,
}: DeckListSectionProps) {
  const [filterType, setFilterType] = useState<"all" | "system" | "custom">("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  const categories = useMemo(() => {
    return Array.from(new Set(decks.map((d) => d.category?.trim()).filter(Boolean))) as string[];
  }, [decks]);

  const filteredDecks = useMemo(() => {
    return decks.filter((deck) => {
      const matchType =
        filterType === "all" ||
        (filterType === "system" && deck.isSystem) ||
        (filterType === "custom" && !deck.isSystem);

      const matchCategory = selectedCategory === "all" || deck.category === selectedCategory;

      const matchSearch =
        !search.trim() ||
        deck.title.toLowerCase().includes(search.toLowerCase()) ||
        deck.description.toLowerCase().includes(search.toLowerCase()) ||
        (deck.category && deck.category.toLowerCase().includes(search.toLowerCase()));

      return matchType && matchCategory && matchSearch;
    });
  }, [decks, filterType, selectedCategory, search]);

  const totalPages = Math.max(1, Math.ceil(filteredDecks.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const startIndex = (currentPage - 1) * pageSize;
  const currentDecks = useMemo(() => {
    return filteredDecks.slice(startIndex, startIndex + pageSize);
  }, [filteredDecks, startIndex, pageSize]);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const handleFilterTypeChange = (val: "all" | "system" | "custom") => {
    setFilterType(val);
    setPage(1);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleSearchChange = (term: string) => {
    setSearch(term);
    setPage(1);
  };

  const systemCount = useMemo(() => decks.filter((d) => d.isSystem).length, [decks]);
  const customCount = useMemo(() => decks.filter((d) => !d.isSystem).length, [decks]);
  const isFiltering = filterType !== "all" || selectedCategory !== "all" || Boolean(search.trim());

  const resetAllFilters = () => {
    setFilterType("all");
    setSelectedCategory("all");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground font-heading">
            Bộ thẻ & Danh mục học tập
          </h3>
          <p className="hidden sm:block text-xs text-muted-foreground mt-0.5">
            Lựa chọn học theo chuyên đề hệ thống hoặc tạo các bộ flashcard cá nhân
          </p>
        </div>

        {canCreate && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {onOpenImportJson && (
              <Button size="sm" variant="outline" onClick={onOpenImportJson} className="gap-1.5 text-xs h-9 px-2.5 sm:px-3 rounded-xl border-border/80">
                <FileJson className="size-3.5 text-primary" />
                <span>Nhập JSON</span>
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={onOpenCreateDeck} className="gap-1.5 text-xs h-9 px-2.5 sm:px-3 rounded-xl border-border/80">
              <FolderPlus className="size-3.5" />
              <span>Tạo Deck</span>
            </Button>
            <Button size="sm" onClick={onOpenCreateVocab} className="gap-1.5 text-xs h-9 px-3 font-semibold rounded-xl shadow-xs ml-auto sm:ml-0">
              <Plus className="size-3.5" />
              <span>Thêm từ mới</span>
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div className="w-full sm:w-auto overflow-x-auto [scrollbar-width:none] min-w-0">
          <Tabs value={filterType} onValueChange={(val) => handleFilterTypeChange(val as "all" | "system" | "custom")}>
            <TabsList variant="line" className="w-max gap-1 flex-nowrap">
              <TabsTrigger value="all" className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-medium py-1.5 px-3">
                <span>Tất cả</span>
                <span className="ml-1.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold bg-muted text-muted-foreground">{decks.length}</span>
              </TabsTrigger>
              <TabsTrigger value="system" className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-medium py-1.5 px-3">
                <span>Hệ thống</span>
                <span className="ml-1.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold bg-muted text-muted-foreground">{systemCount}</span>
              </TabsTrigger>
              <TabsTrigger value="custom" className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-medium py-1.5 px-3">
                <span>Cá nhân</span>
                <span className="ml-1.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold bg-muted text-muted-foreground">{customCount}</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex items-center gap-2">
          {isFiltering && (
            <Button type="button" variant="ghost" size="sm" onClick={resetAllFilters} className="h-8.5 px-2 text-xs text-muted-foreground hover:text-foreground gap-1 rounded-xl shrink-0">
              <RotateCcw className="size-3" />
              <span>Đặt lại</span>
            </Button>
          )}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => handleSearchChange(e.target.value)} placeholder="Tìm kiếm bộ thẻ..." className="pl-9 h-9 text-xs rounded-xl bg-card/60" />
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={cn("px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer", selectedCategory === "all" ? "bg-primary text-primary-foreground shadow-2xs" : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/70")}
          >
            Tất cả chuyên đề
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={cn("px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer", selectedCategory === cat ? "bg-primary text-primary-foreground shadow-2xs" : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/70")}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div key={idx} className="rounded-3xl border border-border/80 bg-card overflow-hidden shadow-2xs flex flex-col justify-between">
              <div>
                <div className="h-20 w-full px-5 py-4 bg-muted/50 flex items-center justify-between">
                  <Skeleton className="h-6 w-24 rounded-xl" />
                </div>
                <div className="p-5 space-y-3">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-3/4 rounded-md" />
                    <Skeleton className="h-3.5 w-full rounded-md" />
                    <Skeleton className="h-3.5 w-4/5 rounded-md" />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Skeleton className="h-6 w-20 rounded-lg" />
                    <Skeleton className="h-6 w-24 rounded-lg" />
                  </div>
                </div>
              </div>
              <div className="px-5 py-3.5 flex items-center justify-between border-t border-border/60 bg-muted/15">
                <Skeleton className="h-8.5 w-32 rounded-xl" />
                <Skeleton className="h-8.5 w-20 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredDecks.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentDecks.map((deck) => (
              <DeckCard key={deck.id} deck={deck} />
            ))}
          </div>

          <TablePaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            pageSizeOptions={[6, 9, 18, 27]}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl border border-dashed border-border/80 bg-muted/20 space-y-2.5">
          <Layers className="size-8 text-muted-foreground mx-auto opacity-50" />
          <p className="text-sm font-semibold text-foreground">Không tìm thấy bộ thẻ nào phù hợp</p>
          <p className="text-xs text-muted-foreground">Thử chọn chuyên đề khác hoặc xóa bộ lọc.</p>
          {isFiltering && (
            <Button type="button" variant="outline" size="sm" onClick={resetAllFilters} className="rounded-xl text-xs h-8.5 gap-1.5 cursor-pointer mt-1">
              <RotateCcw className="size-3" />
              <span>Xóa bộ lọc để xem tất cả</span>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
