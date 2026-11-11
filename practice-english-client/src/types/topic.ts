export interface TopicDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  totalArticles: number;
  totalPicturePracticeSets?: number;
  totalSpeakingPractices?: number;
}

export interface CreateTopicDto {
  name: string;
  slug?: string;
  description?: string;
}

export type UpdateTopicDto = CreateTopicDto;
