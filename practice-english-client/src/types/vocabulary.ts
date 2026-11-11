import { PaginationParams } from "./api";

export enum CefrLevel {
  A1 = "A1",
  A2 = "A2",
  B1 = "B1",
  B2 = "B2",
  C1 = "C1",
  C2 = "C2",
}

export enum PartOfSpeech {
  Noun = "Noun",
  Verb = "Verb",
  Adjective = "Adjective",
  Adverb = "Adverb",
  Phrase = "Phrase",
  PhrasalVerb = "PhrasalVerb",
  Idiom = "Idiom",
  Preposition = "Preposition",
  Conjunction = "Conjunction",
}

export interface VocabularyDto {
  id: string;
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  example?: string | null;
  exampleVi?: string | null;
  collocations: string[];
  mnemonic?: string | null;
  exampleAudioUrl?: string | null;
  audioUrl?: string | null;
  createdAt?: string;
}

export interface VocabularySuggestionDto {
  id: string;
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
}

export interface CreateVocabularyPayload {
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  example?: string | null;
  exampleVi?: string | null;
  collocations?: string[];
  mnemonic?: string | null;
  exampleAudioUrl?: string | null;
  audioUrl?: string | null;
}

export type UpdateVocabularyPayload = CreateVocabularyPayload;
export type CreateVocabularyDto = CreateVocabularyPayload;
export type UpdateVocabularyDto = UpdateVocabularyPayload;

export interface VocabularyParams extends PaginationParams {
  searchTerm?: string;
  cefrLevel?: CefrLevel;
  partOfSpeech?: PartOfSpeech;
  sortBy?: string;
  isDescending?: boolean;
}

export type VocabularyItem = VocabularyDto;
