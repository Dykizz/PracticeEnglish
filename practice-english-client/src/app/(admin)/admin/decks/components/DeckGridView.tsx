"use client";

import { useState, useMemo } from "react";
import { DeckSummaryDto } from "@/types/deck";
import { DeckCard } from "./DeckCard";
import { TablePaginationBar } from "@/components/ui/TablePaginationBar";

export interface DeckGridViewProps {
  decks: DeckSummaryDto[];
  onEditDeck: (deck: DeckSummaryDto) => void;
  onDeleteDeck: (deck: DeckSummaryDto) => void;
  activeJobDeckIds?: Set<string>;
}

const PAGE_SIZE_OPTIONS = [6, 9, 18, 27];

export function DeckGridView({
  decks,
  onEditDeck,
  onDeleteDeck,
  activeJobDeckIds,
}: DeckGridViewProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  const totalPages = Math.max(1, Math.ceil(decks.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const startIndex = (currentPage - 1) * pageSize;
  const currentDecks = useMemo(() => {
    return decks.slice(startIndex, startIndex + pageSize);
  }, [decks, startIndex, pageSize]);

  const shouldShowPagination = decks.length > 0;

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {currentDecks.map((deck) => (
          <DeckCard
            key={deck.id}
            deck={deck}
            onEditDeck={onEditDeck}
            onDeleteDeck={onDeleteDeck}
            isGeneratingAudio={activeJobDeckIds?.has(deck.id)}
          />
        ))}
      </div>

      {shouldShowPagination && (
        <TablePaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
}
